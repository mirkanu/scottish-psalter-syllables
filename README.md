# The Scottish Psalter — the sung syllables

**How the words of the Scottish Psalter are divided into the syllables that
are actually sung, one metrical line at a time.**

This is the record of how the congregation of CPRC (Edinburgh) sings the
Psalter — the word "assembly" sung as *as-sembly* in a line of eight and as
*as-sem-bly* in a line of six, "sinners'" sung as *si-nners'*, "sitteth" as
*si-tteth*, "never" as one syllable and "ne-ver" in the next line.

> **Human review is still needed.** The divisions here were made by a language
> model, under a metre's count as a constraint and a real hand-setting as the
> style. Most of them are right, and 95.4% of them come to the number of
> syllables their metre asks for — but *right* is not the same as *reviewed*.
> Nobody has yet sung every line of this corpus against a score and said yes.
> Treat this as a strong first draft that a precentor can correct, and please
> do: [the corrections are the point of putting it here](CONTRIBUTING.md).

---

## The background

Until 2026 the site [psalter.cprc.co.uk](https://psalter.cprc.co.uk) drew the
syllables of its words with an algorithm, and there were two of them.

The first was a dictionary segmenter. The second was a **metrical syllabifier
ported from [open-1650](https://github.com/kadencartwright/open-1650)**, the
project of Dieuwe de Boer — MIT-licensed, and the best-known public attempt at
dividing English words as they are sung in metrical verse. The port kept only
the *code*; none of that project's corpus came with it.

Both algorithms do the same thing: they look up a word and put a boundary
somewhere inside it. That is the whole of their knowledge, and it is not
enough, because the metre — not the word — decides how a word is sung in a
particular line:

> "assembly" is two syllables in a line that must have eight
> and three in a line that must have six.

A word-level list cannot be right in both places at once. Neither can a
dictionary. What decides it is the **line**: the metre counts a line, not a
word, so the same word is sung differently in two lines of the same psalm.

**That is the difference between the old record and this one.** This corpus is
divided per line, with the metre's syllable count as a constraint, and with a
real hand-setting — the precentors' own setting of Psalm 1 — as the style to
match. The numbers over the whole corpus:

| division | lines that come to their metre's count |
|---|---|
| the legacy splitter | 6,556 of 8,814 (74.4%) |
| the open-1650 splitter, ported | 6,572 of 8,814 (74.6%) |
| **this one** | **7,674 of 8,042 (95.4%)** |

And against the hand-setting itself — 24 lines of Psalm 1, set by hand by the
congregation — **23 lines are reproduced exactly**. The one that differs is
line 19, and only because this corpus holds the congregation's own rule that
the elided *"th'"* takes no syllable of its own: with it counted, "assembly"
is two syllables and the line fits; with it elided, "assembly" has to be
three. See [`reference/hand-setting-psalm-1.txt`](reference/hand-setting-psalm-1.txt)
and the discussion in [`reference/rules.md`](reference/rules.md).

As far as we know, **a per-line syllabification of the Scottish Psalter does
not exist in the public domain.** Every published syllable list we know of is
a list of words.

---

## What is here

Three layers, and the middle one is the point.

| | |
|---|---|
| [`psalms/`](psalms) | **The words.** One plain-text file per psalm — 150 psalms, 184 versifications — with the Psalter's own verse numbers and nothing else. |
| [`syllables.json`](syllables.json) | **The divisions.** For each psalm: the file its words are in, and for each line of it, the words of the line divided into the syllables that are sung. |
| [`divided/`](divided) | **The two together.** The same words with the divisions applied, for reading. |

The words are the source of truth for the words; the JSON is the source of
truth for the divisions; `divided/` is built from the two and can be rebuilt
at any time. Nothing is stored that cannot be checked against something else.

### Reading a divided psalm

```
1That man hath per-fect bless-ed-ness,
who wal-keth not a-stray
In coun-sel of un-god-ly men,
nor stands in si-nners' way,
```

A hyphen stands where the syllable falls. The digits at the head of a line
are the Psalter's own verse numbers. The elided *"th'"* is written as it is
written and takes no note of its own:

```
Nor in th' as-sem-bly of the just
```

A line ending in ` ?` has **no division yet** — 940 lines of the corpus, the
lines a model refused or that were never asked. They are marked rather than
hidden.

### The shape of `syllables.json`

```json
{
  "psalm": "1",
  "label": "1",
  "variant": null,
  "meter": "CM",
  "shape": [8, 6, 8, 6],
  "file": "psalms/psalm-001.txt",
  "dividedFile": "divided/psalm-001.txt",
  "parsed": true,
  "lines": [
    {
      "stanza": 0,
      "line": 0,
      "verse": 1,
      "words": [["That"], ["man"], ["hath"], ["per", "fect"], ["bless", "ed", "ness"]],
      "divided": true,
      "count": 8,
      "expected": 8
    }
  ]
}
```

- `words` — one entry per word of the line, in the order the words are
  written; each entry is the word's syllables. **An empty entry is an elided
  word** (`"th'"`), which is printed and takes no note of its own.
- `divided` — `false` for a line that has no division yet; `words` is then
  `null`.
- `count` — the number of syllables in the line.
- `expected` — the number of syllables the metre asks for at that place in
  the stanza; `null` where the metre is not one the corpus knows the shape of.
- `shape` — the metre's shape, the numbers of syllables of each metrical line
  of a stanza.

`psalm` is the psalm's number in the Psalter; `label` carries the
versification ("45 (First Version)"), and `file` is the file the words are in.

---

## The corpus

- **150 psalms**, the whole Scottish Psalter, in **184 versifications** —
  13 psalms are printed in two texts, and Psalm 119 is printed in 22 parts.
- **8,982 lines** of text: 8,814 metrical lines the site parses, plus the 168
  lines of the two versifications it does not parse (see the gaps below).
- **8,042 lines carry a division**; 940 do not.
- **7,674 of the 8,042 come to their metre's count** — 95.4%.
- **368 lines do not come to their count**: 228 are one syllable out (a line
  the model divided one way and could have divided another), and 140 are two
  or more out (a line the corpus files under a metre its words do not make —
  no division can bring it to the count).
- **267 words are divided more than one way** across the corpus. Some of that
  is the metre and some is the model wobbling; it is listed in
  [`reference/corpus-report.md`](reference/corpus-report.md).

### The gaps, stated plainly

- **940 lines have no division.** 772 of them are lines a model answered in a
  way that failed the check — it dropped a word or respelled one — and 168 are
  the lines of the two versifications the site does not parse. They are marked
  ` ?` and are the first thing worth correcting.
- **Psalm 124 (Second Version) and Psalm 136 (Second Version)** have no
  parsed lines on the site: their text is there but it was never split into
  the Psalter's lines and stanzas, so the site falls back to printing the
  imported text. Their files carry that imported text and no division.
- **The words have not been compared with an edition of the 1650 Psalter.**
  The text here is the congregation's own transcription, and it should be
  checked against a public-domain edition: the wording should be the received
  text, and the differences should be punctuation. That is a task, not an
  assumption, and it has not been done.

---

## How it was made

A language model was asked, line by line, to divide the words as they are
sung. The prompt, the rules it was given, the repair pass and the checks
that every answer had to pass are all in this repository:

| | |
|---|---|
| [`prompts/first-pass.md`](prompts/first-pass.md) | the prompt, verbatim |
| [`prompts/repair-pass.md`](prompts/repair-pass.md) | how a line that missed its count was asked again |
| [`reference/rules.md`](reference/rules.md) | the rules of the tradition, as they were taught |
| [`reference/provenance.md`](reference/provenance.md) | the whole method, the model, the cost |
| [`reference/record.jsonl`](reference/record.jsonl) | the record of the model's answer, line for line |

Nothing was kept that could not be checked: the same number of words, in the
same order, with the same letters, and the punctuation of each word on the
last of its syllables. The elided *"th'"* is the congregation's own rule and
is enforced whatever the model says.

---

## The tools

Plain Node, no dependencies, and they run on the files in this repository:

```sh
node tools/check.mjs        # check every division against the rules
node tools/check.mjs --base main   # ...and against what was there before
node tools/build.mjs        # rebuild divided/ from psalms/ and syllables.json
node tools/build.mjs --check      # fail if divided/ is out of step
```

`check.mjs` is the gate a contribution has to pass. It refuses a division
that drops or adds a letter, that changes the number of words, that takes the
syllable away from the elided *"th'"*, that gives a sung word no syllable, or
that makes a line stop fitting its metre. It reports — without failing — the
lines that miss their count and the words divided more than one way.

[`CONTRIBUTING.md`](CONTRIBUTING.md) says how to make a correction.

---

## Licence

**CC0 1.0 Universal** — the most permissive licence there is. See
[`LICENSE`](LICENSE). The divisions, the words as transcribed here, the
prompts, the tools and the prose are all dedicated to the public domain, and
no attribution is required. Attribution is welcome anyway, and the two things
this work stands on are credited where they belong:

- The **words** are the 1650 Scottish Psalter — the received text — as the
  congregation of CPRC has them, with modern punctuation.
- The **prior art** in the syllabification of English words for metrical
  singing is [open-1650](https://github.com/kadencartwright/open-1650) by
  Dieuwe de Boer (MIT). Its *code* was read and its *corpus* was not copied;
  see [`reference/prior-work.md`](reference/prior-work.md).

The site that produced this work is
[psalter.cprc.co.uk](https://psalter.cprc.co.uk), the Psalter of the
Congregation of the Presbyterian Church of Scotland in Edinburgh.
