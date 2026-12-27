# Provenance — how these divisions were made

Everything here was produced by one run over one corpus, on one day, and the
run is described here in full so that it can be repeated, checked or improved.

## The corpus

The words are the 1650 Scottish Psalter as the congregation of CPRC has it:
150 psalms in 184 versifications, 8,982 lines of text, of which 8,814 are the
metrical lines the site parses and 8,042 carry a division.

## The model

**MiniMax-M3**, reached over its own API. The key was read at run time from a
credential store and never printed, written to a file, or put on a command
line.

## Two passes

### The first pass

Each line is asked for on its own, in batches of fifteen, with the metre's
syllable count for that line given as a constraint and the hand-setting given
as the style. The model answers with the line's words, divided.

The first pass is made **without** the model thinking: it is the cheap pass,
and it answers most lines. Temperature 0.2; 4,000 tokens of room.

### The repair pass

A line whose syllables come out one syllable away from its metre's count is
asked for again, with the count put to the model plainly and with **thinking
enabled** — five lines to a call, 8,000 tokens of room.

The repair is kept **only when it changed exactly one word**. That is the way
a singer changes a line: by singing one word with a different number of
syllables, not by re-dividing the whole line. A repair that re-divides a line
is a different answer, not a repair, and it is not kept.

A line two or more syllables out is **not** repaired at all: such a line is a
line the corpus files under a metre its words do not make, and forcing it to
the count would divide a word that is not divided in the singing.

## What every answer had to pass

Nothing was kept that could not be checked against the line it belongs to:

1. The same **number of words**, in the same order.
2. The **letters** of a word's syllables, joined, are the letters of the word
   — nothing added, dropped, doubled or respelled.
3. The **punctuation** of the word is on the last of its syllables, and
   nowhere else.
4. The elided *"th'"* takes **no syllable of its own**, whatever the model
   said — that is the congregation's rule, not a model's opinion.

An answer that failed any of these was refused, and the line fell back to the
automatic splitter. 772 lines were refused in the corpus run.

## What it cost

**$4.42** in provider charges: 1,459 calls, 1.71M input tokens (1.37M of
them cached), 3.56M output tokens.

The estimate given before the run was **$1.68**, and it was wrong by a factor
of two and a half. The repair pass — asked for the 793 lines that came out
one syllable off their metre — burned 3.24M output tokens thinking its way
to answers, and about a third of those calls exhausted the model's token
budget mid-reasoning and had to be retried line by line. The generator now
takes a spending ceiling and stops at it, so a run cannot do this again by
accident.

## The record

[`record.jsonl`](record.jsonl) holds every division the model made: one line
of JSON per metrical line, with the psalm, the file, the stanza, the line and
the syllables of each word. The lines the model did not answer are not in it —
they are the lines marked ` ?` in `divided/`.

The divisions were made by a model, and the model is not part of the record.
This is the record, on the same argument as the permanent backup of the
previous syllabification: a record that depends on a service staying up and
being paid for is not a record.

## The tools

| | |
|---|---|
| [`../tools/check.mjs`](../tools/check.mjs) | the four rules, and the reports. Plain Node, no dependencies. |
| [`../tools/build.mjs`](../tools/build.mjs) | `psalms/` + `syllables.json` → `divided/`, and `--check` to prove `divided/` is in step. |

The generator itself — the script that asked the model — lives with the site
that uses the divisions, in `scripts/llm-syllabify.ts` of the
[psalter repository](https://github.com/mirkanu/psalter). It reads the
corpus from that site's database, which is why it is not here: a portable
version that reads this repository's own files instead is worth writing, and
has not been written yet.

## What the site does with them

The divisions are kept permanently in the site's own `psalm_line_syllables`
table, one row per metrical line, and the site reads them in place of its
automatic splitter. A line with no stored division still falls back to the
automatic splitter, so the site is never worse off than it was.

The site is at [psalter.cprc.co.uk](https://psalter.cprc.co.uk); the
divisions were first published on its preview, at
`psalter-beta.gsdlabs.dev`.

## What was left out

- **The 772 refused lines.** A second sample of the model usually answers a
  line the first sample got wrong, and the retry is a few tens of cents. Not
  done: it was the operator's decision, and it is better spent on a human
  pass.
- **The 267 words divided more than one way.** Some of that is the metre and
  some is the model wobbling between two ways of dividing a word. A pass that
  takes the dominant division for each word, and keeps it where the line's
  count allows, would make the printed lyrics more consistent. Not done.
- **A comparison of the text against an edition of the 1650 Psalter.** The
  words here are the congregation's transcription; whether they are the
  received text, and whether the only differences are punctuation, has not
  been checked.
