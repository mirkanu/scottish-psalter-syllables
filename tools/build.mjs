#!/usr/bin/env node
/**
 * Build the divided psalms from the words and the divisions.
 *
 *   psalms/psalm-NNN.txt   the words        ──┐
 *                                             ├──►  divided/psalm-NNN.txt
 *   syllables.json          the divisions  ──┘
 *
 * The divided file is the same words with the divisions applied: a hyphen
 * between the syllables of a word, and " ?" at the end of a line that has no
 * division yet.
 *
 * Usage:
 *   node tools/build.mjs           # write the divided files
 *   node tools/build.mjs --check   # fail if a divided file is out of step
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const check = process.argv.includes('--check')

/**
 * The case of the word, put back onto the syllables.
 *
 * The pieces carry the same letters as the word, in the same order; only the
 * case may differ. The walk is in parallel over the letters.
 */
export function restoreCase(pieces, word) {
  const source = Array.from(word)
  let index = 0
  return pieces.map((piece) => {
    let out = ''
    for (const character of Array.from(piece)) {
      if (!/[a-z]/i.test(character)) {
        out += character
        continue
      }
      while (index < source.length && !/[a-z]/i.test(source[index])) index += 1
      if (index >= source.length) {
        out += character
        continue
      }
      const sourceCharacter = source[index]
      index += 1
      out += sourceCharacter === sourceCharacter.toUpperCase() ? character.toUpperCase() : character.toLowerCase()
    }
    return out
  })
}

/**
 * Read a psalm file into its comments and its lines.
 *
 * A line beginning with a hash is a comment; a blank line between two lines
 * of the psalm is the break between two stanzas. The verse number, a run of
 * digits at the head of a line, is the Psalter's own and is not part of any
 * word.
 */
export function readPsalm(text) {
  const lines = []
  let stanza = 0
  let line = 0
  let pendingBreak = false
  for (const raw of text.split('\n')) {
    if (raw.startsWith('#')) continue
    if (raw.trim() === '') {
      if (lines.length) pendingBreak = true
      continue
    }
    if (pendingBreak) {
      stanza += 1
      line = 0
      pendingBreak = false
    }
    lines.push({ stanza, line, text: raw })
    line += 1
  }
  return { lines }
}

/** The words of a line, and the verse number at its head. */
export function wordsOf(text) {
  const verse = text.match(/^\d+/)?.[0] ?? ''
  const rest = verse ? text.slice(verse.length) : text
  return { verse, words: rest.split(/\s+/).filter(Boolean) }
}

/**
 * Render one line with its division.
 *
 * The words are taken from the psalm file, so the case and the punctuation
 * are the file's; the syllables come from the JSON. A word of no syllables —
 * the elided "th'" — is written as it is written.
 */
export function renderLine(text, division) {
  const { verse, words } = wordsOf(text)
  if (!division) return `${verse}${words.join(' ')} ?`
  const rendered = words.map((word, index) => {
    const pieces = division[index] ?? []
    if (pieces.length === 0) return word
    const head = word.match(/^\d+/)?.[0] ?? ''
    const stem = head ? word.slice(head.length) : word
    return `${head}${restoreCase(pieces, stem).join('-')}`
  })
  return `${verse}${rendered.join(' ')}`
}

const syllables = JSON.parse(readFileSync(join(root, 'syllables.json'), 'utf8'))
let stale = 0
let written = 0

for (const psalm of syllables.psalms) {
  const psalmPath = join(root, psalm.file)
  if (!existsSync(psalmPath)) {
    console.error(`  missing: ${psalm.file}`)
    stale += 1
    continue
  }
  const psalmText = readFileSync(psalmPath, 'utf8')
  const { lines } = readPsalm(psalmText)
  const byLine = new Map(psalm.lines.map((line) => [`${line.stanza}:${line.line}`, line]))

  const out = []
  let index = 0
  for (const raw of psalmText.split('\n')) {
    if (raw.startsWith('#')) {
      if (raw.startsWith('# metre:')) {
        out.push('# The same words with the divisions applied, from syllables.json. A line')
        out.push('# ending in " ?" has no division yet.')
        out.push('#')
      }
      out.push(raw)
      continue
    }
    if (raw.trim() === '') {
      out.push(raw)
      continue
    }
    const line = lines[index]
    index += 1
    const record = byLine.get(`${line.stanza}:${line.line}`)
    out.push(record ? renderLine(raw, record.words) : raw)
  }

  const contents = out.join('\n')
  const target = join(root, psalm.dividedFile)
  if (check) {
    const current = existsSync(target) ? readFileSync(target, 'utf8') : ''
    if (current !== contents) {
      console.error(`  out of step: ${psalm.dividedFile}`)
      stale += 1
    }
  } else {
    writeFileSync(target, contents)
    written += 1
  }
}

if (check) {
  if (stale > 0) {
    console.error(`\n${stale} divided files are out of step. Run: node tools/build.mjs`)
    process.exit(1)
  }
  console.log('Every divided file is up to date.')
} else {
  console.log(`Wrote ${written} divided files.`)
}
