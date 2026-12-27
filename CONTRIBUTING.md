# How to correct a line

The point of this repository is that somebody who knows how these psalms are
sung can say so, and have it stick. A correction is a small change to
`syllables.json`, and a pull request with the reason and a reference to a
score or a recording.

Thank you for it.

## Before you start

Two things make a correction easy to accept:

- **Say why.** A note of a few words: "sung this way in the Psalter's own
  pointing", "the tune has the word on one note", "the metre of this line is
  8.6.8.6 and the word takes two". A link to a score, a recording, or the
  page in your Psalter is better still.
- **Change as little as possible.** Correct the word that is wrong. Do not
  re-divide a whole line that was right.

## How a correction is made

1. **Find the line.** The lines are in `psalms/psalm-NNN.txt`, and the same
   text with the divisions applied is in `divided/psalm-NNN.txt`. The text
   file is the words; the JSON is the divisions.

   ```sh
   grep -n "assembly" divided/psalm-001.txt
   ```

2. **Find its record in `syllables.json`.** Each psalm in the JSON has a
   `file`, and each line of that file has a `stanza` and a `line`. The words
   of the line are in `words`: one entry per word, in order, each entry the
   word's syllables.

   ```json
   { "stanza": 4, "line": 2, "verse": null,
     "words": [["Nor"], ["in"], ["th'", []], ["as", "sem", "bly"], ["of"], ["the"], ["just"]] }
   ```

   The **empty entry** is the elided *"th'"*: it is printed and takes no note
   of its own.

3. **Change the syllables.** `"as", "sem", "bly"` becomes `"as", "sembly"`.
   Nothing else in the record changes — not the words, not the punctuation,
   not the count.

4. **Rebuild and check.**

   ```sh
   node tools/build.mjs     # rebuild divided/ from psalms/ and syllables.json
   node tools/check.mjs     # check the whole corpus
   ```

5. **Open a pull request.** The CI runs the same check, and it fails if the
   change breaks any of the rules below.

## The rules a correction has to pass

`tools/check.mjs` refuses a change that breaks any of these.

1. **The words of a line do not change.** A division is a division of the
   words that are already there. If you think a *word* is wrong, that is a
   different kind of correction — say so in the issue, and it will be looked
   at separately.
2. **No letter is added, dropped or respelled.** The letters of a word's
   syllables, joined, must be the letters of the word. `as-sembly` is
   `assembly`; `as-sem-bly` is too; `as-mbly` is not.
3. **A line that fitted its metre still fits it.** If the line came to the
   number of syllables its metre asks for, it must still do so. The check
   knows this from the commit the pull request is against, so it is a
   before-and-after check rather than a global one.
4. **The elided *"th'"* keeps no syllable of its own, and every other word
   keeps at least one.**

## Things the check reports but does not refuse

- **A line that does not come to its metre's count.** 368 lines of the corpus
  are like this: 228 are one syllable out, and 140 are two or more out — a
  line the corpus files under a metre its words do not make, where no
  division can bring it to the count. If your correction is on one of these
  lines, the check will not stop you, and it should not: sometimes the metre
  in the corpus is the thing that is wrong.
- **A word divided more than one way.** 267 words are. Some of it is the
  metre — "never" is one syllable in a line of six and two in a line of
  eight — and some of it is the model wobbling between two ways of dividing
  a word. If you know which way a word is sung, a correction that makes the
  corpus consistent is welcome.

## A correction with no division yet

940 lines have no division: they are marked ` ?` at the end of the line in
`divided/`, and their record in `syllables.json` has `"divided": false` and
`"words": null`.

To give one of them a division, set `"divided": true`, fill in `"words"` — one
entry per word of the line, in order — and set `"count"` to the number of
syllables you have given it. The count should be the number the metre asks
for at that place in the stanza; `expected` in the record says what that is.

## If you are not sure

Open an issue instead of a pull request. "I think line 19 of Psalm 1 is sung
*as-sembly* rather than *as-sem-bly*, because the metre of that line leaves
room for only two" is a useful thing to say, and it does not need to be
certain to be worth saying.
