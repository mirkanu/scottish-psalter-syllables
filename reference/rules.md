# The rules of the tradition, as they were taught

These are the rules the model was given, written out as they were given to
it, with the reasoning beside each. They are the working rules of the
Scottish Psalter's singing, as the congregation of CPRC practises them, and
they are what a correction should be judged against.

The prompt itself is in [`../prompts/first-pass.md`](../prompts/first-pass.md);
this document is the same rules with the reasoning, for a reader rather than
for a model.

---

## The rules

**1. The words are reproduced exactly.** In order, with their punctuation.
Only the division into syllables is added.

**2. The letters of a word's syllables, joined, are the letters of the
word.** No letter may be added, dropped, doubled or respelled. This is what
makes a division a division and not a spelling.

**3. A word of one syllable is one piece.**

**4. A word that appears in the hand-setting is divided exactly as it is
divided there** — "sinners'" is *si-nners'*, "sitteth" is *si-tteth*,
"appear" is *a-ppear*, "never" and "river" are one syllable each, "assembly"
is *as-sembly*. The one exception is a line whose count cannot be reached
that way.

**5. Otherwise the division is the way the word is actually sung** in the
received English of the Psalter. A word may be sung with fewer syllables
than its spelling suggests, as long as all of its letters are there —
"every" sung *ev-ry*, "heaven" sung *heav'n*.

**6. The "-eth" ending is a syllable of its own**, and the consonant before
it goes with it: *wal-keth*, *fa-deth*, *judg-ment*.

**7. A doubled consonant goes with the syllable after it**, and the syllable
before it keeps its own vowel: *si-nners*, *wi-cked*, *a-ppear*.

**8. Where the word falls into two words, divide it there**: *un-god-ly*,
*there-fore*, *o-ver-thrown*, *judg-ment*, *sea-son*, *pros-per*, *u-pon*.

**9. The elided "th'" before a vowel-initial word takes no syllable of its
own.** It is printed — "in th' assembly" — and it is sung on no note.

**10. Never divide a syllable so that either part is unpronounceable on its
own.**

**11. The number of syllables in the line is the metre's, and it comes
first.** The line is divided so that it comes to that number. Only if the
number cannot be reached without making a syllable unpronounceable is the
natural division given instead.

---

## The reasoning, and the exceptions

### The elided "th'" (rule 9)

This is the congregation's own rule, and it is the one place where this
corpus knowingly differs from the hand-setting.

The hand-setting of Psalm 1 counts the elided *"th'"* as a syllable:

```
Nor in th' as-sembly of the just
```

and that line is 6.6.8.6, so the count works if *"th'"* is counted and
"assembly" is *as-sembly*. This corpus holds that *"th'"* is elided and takes
no note of its own — so "assembly" has to be *as-sem-bly* for the line to
come to six.

The elision is a fact about the singing rather than a matter of opinion:
when a precentor sings "in th' assembly", there is no note on *"th'"*. So
this corpus follows the congregation's rule, and this is the single place
where it parts company with the hand-setting. **If you sing it the other
way, this is the line to correct** — see the note in the README about the
23 of 24 lines.

### Why rule 11 comes before the natural division

The metre is the reason a word is sung in an unusual way. "Judg-ment" is
sung *judg-ment* because that is how it is pronounced, but "judg-ment" is
also what the line needs. The hand-setting shows the singers doing this
deliberately: *there-fore* and *o-ver-thrown* are not the divisions anybody
would find in a dictionary, and they are in the hand-setting because that is
how the line is sung.

Where the two rules conflict, the metre wins — with one exception, rule 10: a
syllable that cannot be pronounced at all is worse than a line that misses
its count.

### Where the words do not make a metrical line

Some lines of this corpus are filed under a metre their words do not make.
Psalm 2's "I have him to be my King appointed;" is eight syllables filed as
six. No division brings that to the count, and the check reports it rather
than failing it — those lines are the corpus's business, not the division's.

---

## The hand-setting

The hand-setting of Psalm 1 that anchors all of this is in
[`hand-setting-psalm-1.txt`](hand-setting-psalm-1.txt). It is the
congregation's own, and it is the one piece of this corpus that is not a
model's answer.

It is also the best evidence that the whole idea works. Here it is beside
this corpus's division of the same psalm, line for line:

```
That man hath per-fect bless-ed-ness,      That man hath per-fect bless-ed-ness,
who wal-keth not a-stray                   who wal-keth not a-stray
In coun-sel of un-god-ly men,              In coun-sel of un-god-ly men,
nor stands in si-nners' way,               nor stands in si-nners' way,
```

and the only line of the twenty-four that differs is line 19, for the reason
given above.

---

## What a correction has to pass

The same four rules, mechanically:

1. The words of a line do not change.
2. No letter is added, dropped or respelled.
3. A line that fitted its metre still fits it.
4. The elided *"th'"* keeps no syllable of its own, and every other word
   keeps at least one.

[`../tools/check.mjs`](../tools/check.mjs) is what enforces them, and
[`../CONTRIBUTING.md`](../CONTRIBUTING.md) is how to make a correction.
