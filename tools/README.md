# The tools

Plain Node, no dependencies. They run on the files in this repository and
nothing else.

## `check.mjs` — the gate

```sh
node tools/check.mjs                # check every division against the rules
node tools/check.mjs --base main    # ...and against what was there before
```

It refuses a change that breaks any of these:

1. **The words of a line do not change.** A division is a division of the
   words that are already there.
2. **No letter is added, dropped or respelled.** The letters of a word's
   syllables, joined, are the letters of the word.
3. **A line that fitted its metre still fits it.** The check knows the
   previous state from the commit you are comparing against, so this is a
   before-and-after check rather than a global one.
4. **The elided *"th'"* keeps no syllable of its own**, and every other word
   keeps at least one.

It also reports, without failing:

- the lines that do not come to the number of syllables their metre asks for,
  and by how much;
- the words the corpus divides more than one way;
- any psalm file that `syllables.json` does not name, or names but that is not
  there.

`--base` takes any git ref — `main`, `origin/main`, a commit — and compares
the divisions against it. In CI it runs against the merge base.

## `build.mjs` — the divided psalms

```sh
node tools/build.mjs           # rebuild divided/ from psalms/ and syllables.json
node tools/build.mjs --check   # fail if a divided file is out of step
```

`divided/` is derived: the words from `psalms/` with the divisions from
`syllables.json` applied. It can be rebuilt at any time and it must be
rebuilt whenever either of the other two changes — which is why CI runs
`--check` and fails if it is out of step.

## The format, for anyone writing another tool

- A **psalm file** (`psalms/psalm-NNN.txt`) is plain text. Lines beginning
  with `#` are comments; a blank line between two lines of the psalm is the
  break between two stanzas. The digits at the head of a line are the
  Psalter's own verse numbers and are not part of any word.
- A **record** in `syllables.json` names the psalm file it belongs to, and
  gives the divisions of its lines by stanza and line. `words` is one entry
  per word of the line, in order; each entry is the word's syllables, and an
  **empty entry is an elided word** (`"th'"`).
- A **divided file** (`divided/psalm-NNN.txt`) is the psalm file with the
  divisions applied: a hyphen between the syllables of a word, and ` ?` at
  the end of a line that has no division yet.
