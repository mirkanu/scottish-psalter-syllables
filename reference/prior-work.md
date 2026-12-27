# The prior work, and what is different here

## What was borrowed

The syllable splitting that [psalter.cprc.co.uk](https://psalter.cprc.co.uk)
used until 2026 came, in its second version, from
**[open-1650](https://github.com/kadencartwright/open-1650)** — the project of
Dieuwe de Boer, MIT-licensed. It is the best-known public attempt at dividing
English words as they are sung in metrical verse, and it was the right thing
to use at the time.

**Only the code was taken.** The metrical syllabifier was ported into the
site's own source tree, with the MIT notice kept beside it
(`src/lib/syllables/metrical-syllables.ts` in the psalter repository).

None of open-1650's *corpus* came with it, and that was deliberate:

- Its underlay layer is **CC0-*intended* but not formally dedicated**, so it
  could not be relied on as a public-domain text.
- Its records are marked **"awaiting-verification"** — they are a draft, not
  a checked record.
- Its text is **the Free Church's received text**, which is not the text this
  congregation's psalter has.

So the words in this repository are not open-1650's, and neither are its
divisions. What was taken from it is the *idea* that the boundaries inside a
word can be placed against a syllable count rather than looked up in a
dictionary — and, in the version the site used, some code.

## What is different here

**The unit.** open-1650 divides **words**. So does every published syllable
list. But the metre counts a **line**, and the same word is sung differently
in two lines of the same psalm:

> "assembly" is two syllables in a line that must have eight
> and three in a line that must have six.

A word-level list cannot be right in both places at once. This corpus is
divided per line, with the metre's count for that line as the constraint.

**The method.** open-1650 places boundaries with a heuristic — a vowel-group
rule, a dictionary, and a merge step when the count needs fewer syllables.
This corpus was divided by a **language model** asked to do what a
precentor does: read the line, work out how the words fall in it, and check
that the line comes to its count. The prompt and the rules it was given are
in [`../prompts/`](../prompts) and the method is in
[`provenance.md`](provenance.md).

**The style.** The model was given a **real hand-setting** — the
congregation's own setting of Psalm 1, 24 lines — and told to match it. That
is the difference between a division that fits the count and a division that
is the way the psalms are actually sung. The hand-setting is in this
repository, in full, in
[`hand-setting-psalm-1.txt`](hand-setting-psalm-1.txt).

**The numbers**, over the same 8,814 metrical lines:

| division | lines that come to their metre's count |
|---|---|
| the legacy splitter | 6,556 (74.4%) |
| the open-1650 splitter, ported | 6,572 (74.6%) |
| **this one** | **7,674 of 8,042 (95.4%)** |

And against the hand-setting itself: **23 of its 24 lines are reproduced
exactly.** The one that differs is line 19, and only because this corpus
holds the congregation's own rule that the elided *"th'"* takes no syllable
of its own — with it counted, "assembly" is two syllables and the line fits;
with it elided, "assembly" has to be three. See [`rules.md`](rules.md).

## What open-1650 still does well

Two things, and both are worth saying plainly.

- **It is a better guess than a dictionary.** Its heuristic is duller than a
  good dictionary's boundaries and better than a bad one's, and for the
  ordinary words of a psalm it is usually right.
- **It is auditable.** It is code, it is small, and it does exactly what it
  says. That is worth having.

The claim made for this corpus is not that open-1650 is wrong but that it
**cannot be right about a word**, because the answer depends on the line the
word stands in — and that a hand-setting, once given to something that can
learn from it, beats a heuristic by a wide margin.

## What is claimed here, and what is not

**Claimed:** that a per-line division of the Scottish Psalter, checked against
the metre and matched to a real hand-setting, is better than a word-level
heuristic; and that no such per-line artefact was in the public domain.

**Not claimed:** that the divisions here are *right*. They are a model made
under a constraint, and nobody has sung every line against a score. **Human
review is still needed**, and that is what the issue tracker is for.
