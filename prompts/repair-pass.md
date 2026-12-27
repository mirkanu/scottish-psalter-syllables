# The repair pass — how a line that missed its count was asked again

A line whose syllables came out one syllable away from its metre's count was
asked for again. The prompt was **the same prompt**, with two changes: the
count was put to the model plainly, and the model was allowed to think.

## What it was given

Five lines to a call, each with the count written out:

```
Set these lines:

1. (exactly 8 syllables) That man hath perfect blessedness,
2. (exactly 6 syllables) who walketh not astray
```

## The settings

| | |
|---|---|
| model | MiniMax-M3 |
| lines per call | 5 |
| temperature | 0.2 |
| max tokens | 8,000 |
| thinking | enabled (adaptive) |

## What was kept

The repair was kept **only when both of these held**:

1. The line came to its metre's count.
2. **Exactly one word** had been divided differently.

The second rule is the important one. A repair that re-divides a whole line
is a different answer, not a repair, and it was not kept — the first answer
stood. That is the way a singer changes a line: by singing one word with a
different number of syllables, not by re-dividing the line.

Where the model thought at length and ran out of room, or left a line out, the
lines it left were asked for **one at a time**, which is less for it to think
about.

## Why a line two syllables out was not repaired

A line that is two or more syllables out is a line the corpus files under a
metre its words do not make — Psalm 2's "I have him to be my King appointed;"
is eight syllables filed as six. Forcing such a line to the count would
divide a word that is not divided in the singing, and the point of the whole
exercise is the way the psalms are actually sung. Those lines were left
alone and are reported instead: 140 of them in the corpus.

## What it cost

The repair pass was 3.24M of the run's 3.56M output tokens — most of the
$4.42. It was asked for the 793 lines that came out one syllable off their
metre, and it kept a repair only where the line came to the count and exactly
one word had changed. The first pass was far cheaper and did the bulk of the
work; the repair pass is where the money went. See
[`../reference/provenance.md`](../reference/provenance.md).
