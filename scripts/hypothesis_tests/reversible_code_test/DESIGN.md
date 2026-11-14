# Complete, reversible encoding procedure: frozen test design

**Design hash (SHA-256 of `frozen/design.json`):** `7241277783520d9df039dd9f0194bb7869e5e493e0772057412a2df45f615828`

**Status:** measured once on 2026-11-14 (`result.json`). Verdict against Naibbe: **worse** (farther on H1, H2, positional binding, Zipf α and mean length; closer on hapax share), as predicted in section 6. Against Markov-2: farther on all six. Descriptive parse share: Voynich types 38.5 % readable as code words, Markov-2 36.4 %; decoded forms attested in the pool 0.2 % for both. The design below is unchanged. Before the measurement: none of the six metrics was computed on the encoded text before freezing, not even as a trial. `run_test.py` aborts if the design, codebook, plaintext, `hebcode.py`, `metrics.py`, the control runs or the consensus file change, and it runs only once (`result.json` is the lock).

**Context:** OP17 and next step 1 of `todo.md`. The encoding test of 2026-10-28 (`encoding_test/`) showed that the project table is neither complete nor reversible. OP17 asks a Hebrew model to "specify a complete, reversible encoding procedure and freeze it as its own test". This is that test.

## 1. Question

If the Hebrew model is cast as a complete, uniquely decodable procedure that encodes Hebrew words into EVA, does Hebrew text encoded with it reproduce the manuscript's six metrics better than the control texts (Naibbe cipher, Markov-2)?

## 2. The procedure

A Hebrew word is split into letter units (one consonant plus at most one vowel sign). Each unit is replaced by the codeword of its consonant followed by the codeword of its vowel. The codebook is built mechanically (`hebcode.py`) with no Voynich statistic involved:

1. Every token has a preference list taken from the project table (`/api/mapping`).
2. Tokens are visited in a fixed order: first those with a table entry (vowels first, then consonants, each by token frequency in Genesis), then the gaps of the table.
3. A token receives its first table value for which **every** word formable from the tokens assigned so far stays uniquely decodable (Sardinas-Patterson). If no table value has that property, the token receives, in a second pass, the first fitting string from a fixed enumeration of short EVA strings (vowel tokens from `a o e i`, consonant tokens from `x z y d l r s n m q k t p f h g b`; strings that are a table value of any token are excluded).

**Codebook (36 tokens, 21 of them at a table value):**

| Consonant | EVA | Consonant | EVA | Consonant | EVA | Vowel | EVA |
|---|---|---|---|---|---|---|---|
| י | y | ת | t | ס (and sin) | sz | Patach | a |
| א | x | נ | n | כּ (dagesh) | sy | Hiriq | i |
| ו | z | ע | sx | פ | f | Segol | e |
| ה | h | ש (shin) | sh | ג | g | Holam | o |
| מ | m | ד | d | פּ (dagesh) | p | Tsere | ee |
| ל | l | ח | ch | ט | sd | Qamats | aa |
| ר | r | כ | k | וּ (shuruq) | sl | Shva | ao |
| ב | b | ק | q | צ | sr | Hataf patach | ae |
| ז | ss | | | | | Hataf segol | ai |
| | | | | | | Qubbuts | oa |
| | | | | | | Hataf qamats | oo |

**What the table itself does not provide, and how it was resolved:**
- Vowels and consonants claim the same glyphs: patach/alef `a`, hiriq/yod `i`, holam/ayin `o`. Vowels go first (the model reads alef/ayin mostly as silent), so alef, ayin and yod drop out. Yod takes its second value `y`. Vav and alef lose their `y` and `a`: they receive the only two single glyphs that are not a table value (`z`, `x`); ayin receives a substitute string (`sx`).
- `s` + `h` cannot be told from `sh` as long as he is `h` and shin is `sh`. Samekh therefore loses its `s` (it becomes `sz`).
- `c` + `h` cannot be told from `ch`. Kaf with dagesh therefore loses its `c` (it becomes `sy`).
- Sin is merged with samekh (the table does the same).

**Plaintext normal form N (documented projections; outside N the procedure is not lossless):**
- Cantillation, meteg and the shin dot are removed.
- Final forms are mapped to base forms (lossless: they occur only word-finally and the decoder restores them).
- Dagesh is kept only on kaf, pe and vav (shuruq); elsewhere it is dropped.
- Holam haser is merged with holam, qamats qatan with qamats.
- Sin is merged with samekh.

In the 40,000 pool words these projections merge 9,619 word forms (without cantillation) into 9,389, i.e. 230 forms. That is the upper bound of the information lost relative to the vocalized text.

**Reversibility, shown twice:**
- Sardinas-Patterson on the set of all letter-unit strings: any EVA string has at most one decomposition into units.
- Round trip `decode(encode(w)) = N(w)` on all 40,000 pool words: no ambiguous and no wrongly decoded string.

## 3. Plaintext

- **Source:** Westminster Leningrad Codex (openscriptures/morphhb), vocalized, Genesis, Exodus and Leviticus. The SHA-256 of the three XML files is in `design.json`.
- **Pool:** the first 40,000 `<w>` elements in reading order that contain at least one Hebrew letter. One word is one token (prefixes that the WLC separates with `/` stay attached to the word).
- **Why vocalized:** the model reads vowels (segol, tsere, holam are in the table). A consonant-only text would remove half of its glyphs.
- **Why Genesis to Leviticus:** the codebook was not fitted to this text. Only the visiting order of the tokens follows frequencies in Genesis. A text with no relation to the codebook does not exist, because the frequency order has to be taken from some Hebrew.

## 4. Measurement

As in Tests 1 and 2: the same six metrics (`naibbe_cipher_test/metrics.py`: H1, H2 within words, positional binding, Zipf α, hapax share, mean word length), 34,000 tokens, seeds 0 to 9.

- **Encoded text:** for each seed `random.Random(seed).sample(pool, 34000)` of the encoded pool words. This matches the Voynich reference (34,000 of 39,144 tokens).
- **Voynich reference:** the means of the 10 subsamples from `naibbe_cipher_test/results.json`, unchanged from Tests 1 and 2.
- **Naibbe control:** the stored 10 runs `latin_pliny` from the same file, unchanged.
- **Markov-2 control:** for each seed 34,000 words from an order-2 Markov chain over glyph units (start and end markers), trained on all tokens of `workfiles/voynich_konsens.tsv` (38,476 tokens after stripping the markers). This is not the same token list as the reference (39,144, API 9.12.0), but the same text base in its current version.

## 5. Decision rule (fixed in advance)

For each metric d = |value − Voynich| over the 10 seeds. The encoding is **closer** if max(d_code) < min(d_control), **farther** if min(d_code) > max(d_control), otherwise **tied**.

| Verdict against Naibbe (decisive) | Condition |
|---|---|
| **worse** | farther on ≥ 4 of 6 and closer on ≤ 1 |
| **better** | closer on ≥ 4 of 6 and farther on ≤ 1 |
| **equivalent** | everything else |

Markov-2 is evaluated with the same rule and reported but does not decide: the chain is trained on Voynich and lies close to the manuscript on most metrics (see OP5).

**Consequences, in advance:**
- **worse:** entry in `TEST_REGISTER` (`preregistered: true`, verdict "against"). The Hebrew model does not explain the statistics even when given a complete, reversible procedure. Whether the model is archived is the user's decision.
- **equivalent:** entry with verdict "undecided". The procedure is as good as the cipher; the statistics do not separate them.
- **better:** the first real point for the model. The readability test with held-out folios follows.

## 6. Prediction (recorded before measurement)

Expected: **worse**, with "farther" on at least 5 of 6 metrics.

- **Zipf α and hapax share are invariants of any word-wise uniquely decodable code.** They are set by the plaintext, not by the codebook (only the 230 forms of the normal form change them, marginally). The encoding test measured α 0.80 to 0.82 for vocalized Genesis; Voynich is at 1.01, Naibbe at about 0.92. Both metrics are therefore practically decided before the measurement.
- **H2 and positional binding** should lie far from the manuscript (2.12 and 0.70) as in the encoding test (H2 2.9 to 3.4 bit, positional binding 0.19 to 0.41). The codebook changes little here, because words are transferred letter by letter into sequences of similar length.
- **Mean word length:** vocalized Hebrew words should be clearly above 5.0 characters.

If the result contradicts this prediction (e.g. "equivalent"), that is the finding, not a reason to change the codebook. A changed codebook is a new test that has to be frozen again.

## 7. Descriptive, no decision

Share of Voynich types and tokens that read as a valid codeword with exactly one decomposition, and of those the share whose decoded Hebrew form occurs in the pool. The same measurement for the Markov-2 words (seed 0) and for the encoded pool itself (upper bound). If Voynich words were Hebrew words in this encoding, they should be readable more often than Markov-2 words. The expectation is: not.

## 8. Limits (stated in advance)

- **One codebook among several.** The resolution of the table conflicts (vowels before consonants, frequency order, substitute strings) is one of several defensible rules. Any other rule would be a new test. The invariants in section 6 do limit how far another word-wise codebook could move the verdict.
- **Word-wise encoding.** The procedure encodes each word on its own, without context and without homophones. Procedures that dissolve word boundaries or choose randomly between codewords (like the Naibbe cipher) are not reversible in the sense defined here and are not covered.
- **Biblical, vocalized Hebrew.** The manuscript is a 15th-century text with no known source. The choice rests on the model (vowels in the table), not on an assumption about the source.
- **The Voynich reference is a random sample**, not continuous text. This holds for all models alike.
- **The lexicon entries are not part of the test.** It tests the encoding, not the glosses.

## 9. Procedure

```bash
cd scripts/hypothesis_tests/reversible_code_test
python3 run_test.py --verify-only   # checks the hashes, measures nothing
python3 run_test.py                 # the only measurement, writes result.json
```

`freeze.py` produced codebook, plaintext and design (it downloads the WLC XML files itself if needed). Do not run it again after the measurement: a second run aborts.
