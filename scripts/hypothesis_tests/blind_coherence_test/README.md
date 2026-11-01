# Blind test – answer key and analysis

**Do not open this folder, and do not give it to a rater, until all ratings are in.**

## What is in the test

There are 30 passages of 12 words each, glossed in German. The sheet lists them in random-ID order.

| Group | n | Source |
|---|---|---|
| Voynich | 10 | Running H-layer text: 10 different folios from 10 quires (B, C, F, I, M×2, N, Q, T×2). Each passage is 12 consecutive certain tokens. |
| Naibbe | 10 | 12 consecutive tokens of Greshko's Naibbe ciphertext (Pliny, Latin). The 10 starting points are ≥ 200 tokens apart. |
| Markov-2 | 10 | 12 independently generated words from a glyph-level order-2 chain trained on the corpus tokens (as in step 1). |

**Glossing** – the same procedure for every passage:
1. App lookup (`/api/translate`, v9.12.0) → lexicon gloss.
2. Otherwise the top reading of the project's `cut.py` (Phase 1): prefix gloss(es) + root gloss.
3. Otherwise `[–]`.

| Group | Words glossed by app | by CUT | unglossed (of 120) |
|---|---|---|---|
| Voynich | 63 | 15 | 42 |
| Naibbe | 65 | 9 | 46 |
| Markov-2 | 73 | 10 | 37 |

Mean gloss length per passage: Voynich 221, Naibbe 203, Markov-2 212 characters.

## Pre-registered decision rule

Fixed before any rating:

- **Primary measure:** the mean coherence score (1–5) per passage, averaged over all raters.
- **Test:** a one-sided permutation test (20,000 permutations), Voynich > Markov-2 and Voynich > Naibbe.
- **The loophole stays open** only if both comparisons give p < 0.05. Otherwise it is closed for this test.
- **Secondary measure:** the share of "real text = j", reported but not used for the decision.

## Notes

- **Power:** with 10 passages per group, only large differences (roughly ≥ 1 SD) are detectable. Use at least 3 raters who do not know the project. The project lead knows the lexicon glosses and is not blind in the same way.
- **Passage boundaries:** paragraph ends are taken from `=` markers in the H-layer line. Where these are missing, a Voynich window may cross a paragraph break. Passages always run across line breaks.
- **Markov passages are deliberately word-by-word independent.** A stricter follow-up control would be the same Voynich words in shuffled order.

## Evaluation

```bash
python3 analyse.py ../bewertungen_rater1.csv ../bewertungen_rater2.csv ../bewertungen_rater3.csv
```

`build_blind.py` regenerates the set (seed 4711). It needs the step 1 folder (`cut_core.py`, `lexfull.json`), `wfreq.json` and the Naibbe ciphertext.
