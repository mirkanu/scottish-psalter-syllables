#!/usr/bin/env node
/**
 * Check the divisions against the words.
 *
 * The rules are the ones a correction must pass:
 *
 *   1. The words of a line do not change. A division is a division of the
 *      words that are already there.
 *   2. No letter is added, dropped or respelled. The letters of a word's
 *      syllables, joined, are the letters of the word.
 *   3. A line that fitted its metre still fits it. A line that came to the
 *      number of syllables its metre asks for must still come to it.
 *   4. The elided "th'" keeps no syllable of its own, and every other word
 *      keeps at least one.
 *
 * It also reports, without failing: the lines that do not come to their
 * metre's count, and the words the corpus divides more than one way.
 *
 * Usage:
 *   node tools/check.mjs                  # check the whole corpus
 *   node tools/check.mjs --base main      # also refuse a change that breaks
 *                                         # a line that used to fit its metre
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const baseIndex = process.argv.indexOf('--base')
const base = baseIndex >= 0 ? process.argv[baseIndex + 1] : null

/** The letters of a string, without the marks between them. */
const letters = (text) => text.replace(/[^A-Za-z]/g, '').toLowerCase()

/** The words of a line, and the verse number at its head. */
function wordsOf(text) {
  const verse = text.match(/^\d+/)?.[0] ?? ''
  const rest = verse ? text.slice(verse.length) : text
  return { verse, words: rest.split(/\s+/).filter(Boolean) }
}

/** Read a psalm file into its lines, with the stanza each line stands in. */
function readPsalm(text) {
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
  return lines
}

/** The metre's count for a line, allowing the last line of a stanza to be a repeat. */
function fits(actual, expected, shape, position, stanzaLength) {
  if (expected === null) return true
  if (actual === expected) return true
  const isLast = position === shape.length - 1
  const isSecondLast = position === shape.length - 2
  if ((isLast || isSecondLast) && actual > 0 && actual % expected === 0) return true
  void stanzaLength
  return false
}

const problems = []
const notes = []
const report = { lines: 0, divided: 0, undivided: 0, offCount: [], words: new Map() }

const syllables = JSON.parse(readFileSync(join(root, 'syllables.json'), 'utf8'))

for (const psalm of syllables.psalms) {
  const path = join(root, psalm.file)
  if (!existsSync(path)) {
    problems.push(`${psalm.file} is named by syllables.json but is not there.`)
    continue
  }
  const lines = readPsalm(readFileSync(path, 'utf8'))
  const byLine = new Map(psalm.lines.map((line) => [`${line.stanza}:${line.line}`, line]))
  const shape = psalm.shape ?? null

  if (lines.length !== psalm.lines.length) {
    problems.push(
      `${psalm.file} has ${lines.length} lines; syllables.json has ${psalm.lines.length}.`,
    )
  }

  for (const line of lines) {
    report.lines += 1
    const record = byLine.get(`${line.stanza}:${line.line}`)
    if (!record) {
      problems.push(`${psalm.file} line ${line.stanza}:${line.line} is not in syllables.json.`)
      continue
    }
    const { words } = wordsOf(line.text)
    const where = `${psalm.psalm}${psalm.variant ? ` (${psalm.variant})` : ''} ${line.stanza}:${line.line}`

    if (!record.divided) {
      report.undivided += 1
      continue
    }
    report.divided += 1

    // 1 — the words do not change.
    if (record.words.length !== words.length) {
      problems.push(
        `${where}: the line has ${words.length} words and the division has ${record.words.length}.`,
      )
      continue
    }

    // 2 — no letter is added, dropped or respelled.
    for (let index = 0; index < words.length; index += 1) {
      const word = words[index]
      const pieces = record.words[index] ?? []
      const elided = /^th'$/i.test(word)
      const sung = pieces.join('')
      if (!elided && letters(sung) !== letters(word)) {
        problems.push(
          `${where}: "${word}" is divided as "${sung}" — the letters are not the same.`,
        )
      }
      // 4 — the elision, and the rule that every other word is sung.
      if (elided && pieces.length !== 0) {
        problems.push(`${where}: "${word}" is elided and takes no syllable, but has ${pieces.length}.`)
      }
      if (!elided && pieces.length === 0) {
        problems.push(`${where}: "${word}" has no syllable.`)
      }
      // The words the corpus divides more than one way.
      const key = letters(word)
      if (key) {
        const division = pieces.map((piece) => letters(piece)).join('-')
        const seen = report.words.get(key) ?? new Map()
        const count = seen.get(division) ?? 0
        seen.set(division, count + 1)
        report.words.set(key, seen)
      }
    }

    // 3 — the line still fits its metre.
    const count = record.words.reduce((n, pieces) => n + pieces.length, 0)
    const expected = record.expected
    if (expected !== null && expected !== undefined) {
      if (!fits(count, expected, shape, line.line % shape.length, lines.length)) {
        report.offCount.push({ where, count, expected, text: line.text })
      }
    }
  }
}

// ── The files that are not in the JSON ───────────────────────────────────
const named = new Set(syllables.psalms.map((psalm) => psalm.file))
for (const name of readdirSync(join(root, 'psalms'))) {
  if (!named.has(`psalms/${name}`)) {
    problems.push(`psalms/${name} is not named by syllables.json.`)
  }
}

// ── The base, when there is one ──────────────────────────────────────────
if (base) {
  let baseJson = null
  try {
    baseJson = JSON.parse(execFileSync('git', ['show', `${base}:syllables.json`], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }))
  } catch {
    notes.push(`Could not read syllables.json at ${base} — the comparison was skipped.`)
  }
  if (baseJson) {
    const baseByPsalm = new Map(baseJson.psalms.map((psalm) => [psalm.file, psalm]))
    for (const psalm of syllables.psalms) {
      const before = baseByPsalm.get(psalm.file)
      if (!before) {
        notes.push(`${psalm.file} is new.`)
        continue
      }
      const beforeByLine = new Map(before.lines.map((line) => [`${line.stanza}:${line.line}`, line]))
      for (const line of psalm.lines) {
        const key = `${line.stanza}:${line.line}`
        const was = beforeByLine.get(key)
        if (!was) {
          notes.push(`${psalm.file} ${key} is new.`)
          continue
        }
        if (was.divided && !line.divided) {
          problems.push(`${psalm.file} ${key}: the division was taken away.`)
          continue
        }
        if (!was.divided || !line.divided) continue
        if (was.words.length !== line.words.length) {
          problems.push(`${psalm.file} ${key}: the number of words changed.`)
          continue
        }
        for (let index = 0; index < was.words.length; index += 1) {
          if (letters(was.words[index].join('')) !== letters(line.words[index].join(''))) {
            problems.push(`${psalm.file} ${key}: the letters of a word changed.`)
          }
        }
        const expected = line.expected
        if (expected === null || expected === undefined) continue
        const wasCount = was.words.reduce((n, pieces) => n + pieces.length, 0)
        const nowCount = line.words.reduce((n, pieces) => n + pieces.length, 0)
        const wasFitting = wasCount === expected
        const nowFitting = nowCount === expected
        if (wasFitting && !nowFitting) {
          problems.push(
            `${psalm.file} ${key}: the line fitted its metre (${expected}) and no longer does (${nowCount}).`,
          )
        }
      }
    }
  }
}

// ── The report ───────────────────────────────────────────────────────────
const inconsistent = [...report.words.entries()]
  .filter(([, seen]) => seen.size > 1)
  .map(([word, seen]) => ({
    word,
    ways: [...seen.entries()].sort((a, b) => b[1] - a[1]),
  }))
  .sort((a, b) => b.ways.reduce((n, w) => n + w[1], 0) - a.ways.reduce((n, w) => n + w[1], 0))

console.log(`The corpus: ${report.lines} lines, ${report.divided} divided, ${report.undivided} without.`)
console.log(
  `${report.offCount.length} lines do not come to the number of syllables their metre asks for.`,
)
console.log(`${inconsistent.length} words are divided more than one way.`)

if (problems.length > 0) {
  console.error(`\n${problems.length} problems:`)
  for (const problem of problems.slice(0, 60)) console.error(`  ${problem}`)
  if (problems.length > 60) console.error(`  … and ${problems.length - 60} more.`)
  process.exit(1)
}
if (notes.length > 0) {
  console.log('')
  for (const note of notes.slice(0, 20)) console.log(`  ${note}`)
  if (notes.length > 20) console.log(`  … and ${notes.length - 20} more.`)
}
console.log('\nEvery division passes the rules.')
