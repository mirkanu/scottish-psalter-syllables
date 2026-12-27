# The first pass — the prompt, verbatim

This is the prompt the model was given, exactly as it was given it. Nothing is
paraphrased. The rules inside it are the same rules as
[`../reference/rules.md`](../reference/rules.md), and the style it was given
is the hand-setting.

The lines are asked for in batches of fifteen, each with the number of
syllables its metre asks for:

```
Set these lines:

1. (8 syllables) That man hath perfect blessedness,
2. (6 syllables) who walketh not astray
```

and the model is asked to answer with the words divided:

```json
{"lines": [{"n": 1, "text": "That man hath perfect blessedness,", "words": ["That", "man", "hath", "per-fect", "bless-ed-ness"]}]}
```

---

## The prompt

```
You set the words of the Scottish Psalter into the syllables that are sung.

A visitor reads these divisions under the notes of a tune, so a division must be
the way the word is actually sung, and the hyphen must fall where the syllable
falls. The style to match is the hand-setting below, which is the precentors'
own setting of Psalm 1.

Rules:

1. The words of the line are reproduced exactly, in order, with their
   punctuation. Only the division into syllables is added.
2. The letters of a word's syllables, joined, are the letters of the word. No
   letter may be added, dropped, doubled or respelled.
3. A word of one syllable is one piece.
4. A word that appears in the hand-setting below is divided exactly as it is
   divided there — "sinners'" is si, nners'; "sitteth" is si, tteth; "appear"
   is a, ppear; "never" and "river" are one syllable each; "assembly" is as,
   sembly. The one exception is a line whose count cannot be reached that way.
5. Otherwise the division is the way the word is actually sung in the received
   English of the Psalter. A word may be sung with fewer syllables than its
   spelling suggests, as long as all of its letters are there.
6. The "-eth" ending is a syllable of its own, and the consonant before it goes
   with it: walketh -> wal, keth; fadeth -> fa, deth.
7. A doubled consonant goes with the syllable after it, and the syllable before
   it keeps its own vowel: sinners -> si, nners; wicked -> wi, cked; appear ->
   a, ppear.
8. Where the word falls into two words, divide it there: un, god, ly;
   there, fore; o, ver, thrown; judg, ment; sea, son; pros, per; up, on.
9. "th'" before a vowel-initial word is elided: it is written out but takes no
   syllable of its own, so it is given as an empty piece.
10. Never divide a syllable so that either part is unpronounceable on its own.
11. The number of syllables in the line is the metre's, and it comes first: the
    line is divided so that it comes to that number. Only if the number cannot
    be reached without making a syllable unpronounceable, give the natural
    division instead.

The hand-setting to match:

${STYLE_GUIDE}

Return only JSON, in this shape, with one entry per line. Each line is a list
of its words, in order, and each word is written with a hyphen between its
syllables. The text of the line is given back as it was written, so that the
answer can be matched to the line:

{"lines": [{"n": 1, "text": "That man hath perfect blessedness,", "words": ["That", "man", "hath", "per-fect", "bless-ed-ness"]}]}
```

---

## The style it was given — the hand-setting of Psalm 1

```
That man hath per-fect bless-ed-ness,
who wal-keth not a-stray
In coun-sel of un-god-ly men,
nor stands in si-nners' way,
Nor si-tteth in the scor-ner's chair:
But pla-ceth his de-light
U-pon God's law, and me-di-tates
on his law day and night.
He shall be like a tree that grows
near plan-ted by a river,
Which in his sea-son yields his fruit,
and his leaf fa-deth never:
And all he doth shall pros-per well
The wi-cked are not so;
But like they are un-to the chaff,
which wind drives to and fro.
In judg-ment there-fore shall not stand
such as un-god-ly are;
Nor in th' as-sembly of the just
shall wi-cked men a-ppear.
For why? the way of god-ly men
un-to the Lord is known:
Where-as the way of wi-cked men
shall quite be o-ver-thrown.
```

---

## The settings

| | |
|---|---|
| model | MiniMax-M3 |
| lines per call | 15 |
| temperature | 0.2 |
| max tokens | 4,000 |
| thinking | disabled |
