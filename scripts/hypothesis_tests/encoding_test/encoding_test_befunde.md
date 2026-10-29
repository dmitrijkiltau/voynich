# Encoding test: Hebrew → EVA via the project mapping – findings

**Question:** Does Hebrew/Aramaic text, written in EVA with the project's own mapping, reach the Voynich values?

**Data:**
- Voynich: `/api/mapping` and `/api/lexicon` (v9.12.0), plus the 39,144 consensus tokens from `/api/lexicon/frequencies`. These give H1 3.863 / H2 2.116; the page's H-layer gives 3.860 / 2.122.
- References: WLC, Targum Onkelos, Mishneh Torah and Naibbe, loaded with the project toolkits.
- Baseline check: all published H1/H2 values of these corpora reproduce exactly before encoding.

**Encoders:**
- **TABLE** – strict inverse of `/api/mapping`, including qo-prefix and c-bank clusters.
- **LEXICON** – learned from the 434 single-word lexicon pairs. It reproduces held-out lexicon entries at 33 % exact, 21 % character error. The table encoder manages only 11 % exact, 42 % character error.

## 1. Results

| Corpus / encoding | H1 | H2 | Ø length | I(glyph;pos) | Zipf α | Hapax share |
|---|---|---|---|---|---|---|
| **Voynich** (consensus) | 3.863 | **2.116** | 5.00 | **0.696** | 1.008 | 0.665 |
| Naibbe (Latin plaintext) | 3.868 | 2.001 | 5.23 | 0.692 | 0.922 | 0.409 |
| TABLE WLC niqqud, no qo | 3.791 | 3.217 | 6.27 | 0.248 | 0.803 | 0.655 |
| TABLE WLC niqqud + qo | 3.829 | 3.162 | 6.38 | 0.260 | 0.802 | 0.654 |
| TABLE Onkelos niqqud + qo | 3.812 | 3.068 | 6.58 | 0.257 | 0.837 | 0.562 |
| TABLE Mishneh Torah unvoc. + qo | 3.927 | 3.297 | 4.52 | 0.194 | 0.839 | 0.587 |
| LEXICON WLC niqqud | 3.984 | 3.231 | 4.75 | 0.262 | 0.817 | 0.634 |
| LEXICON WLC niqqud, sampled | 4.002 | 3.381 | 4.85 | 0.193 | 0.805 | 0.808 |
| LEXICON Onkelos niqqud | 4.010 | 3.152 | 4.93 | 0.263 | 0.852 | 0.554 |
| LEXICON Mishneh Torah unvoc. | 3.847 | 3.049 | 4.32 | 0.372 | 0.859 | 0.569 |
| LEXICON WLC unvoc. | 3.896 | 3.080 | 4.07 | 0.405 | 0.843 | 0.588 |

**Sensitivity:**
- The open table choices (shva, qubbuts/shuruq, qamats, zayin/tsade, hataf vowels, k/f/sh for unvocalized text, clusters on/off) give H2 2.99–3.46.
- The most favourable combination (shva = `e`, every kaf = `ch`, qo-prefix) gives H2 2.873.
- Sampled encoding is stable across seeds 0–3 (H2 3.380–3.382).

## 2. Unambiguous findings

**B1 – Your own mapping does not close the H2 gap.**
- Across all 22 encodings tested (9 main variants plus 13 sensitivity variants), H2 ranges from 2.87 to 3.46 bit. Voynich is at 2.12.
- Even the best case remains 0.75 bit above Voynich. The project-practice (LEXICON) variants remain 0.93–1.27 bit above.
- Naibbe, a verbose cipher applied to Latin, reaches 2.00. On this metric, the cipher model explains the manuscript; the Hebrew reading via the existing mapping does not.

**B2 – The positional binding of the glyphs is not reproduced.**
- I(glyph;position) is 0.70 for Voynich and 0.69 for Naibbe, but only 0.19–0.41 for encoded Hebrew.
- The strict word-initial/word-final binding of the Voynich glyphs (q, n, m, y, aiin) does not arise from Hebrew text plus the mapping.

**B3 – Zipf α stays at the Hebrew level.**
- Encoded Hebrew gives α 0.80–0.86. Voynich is 1.01.
- A word-by-word encoding cannot shift α, because it preserves the word-frequency structure apart from a few collisions.

**B4 – The decode direction confirms B1.**
- The lexicon covers 433 Voynich types, i.e. 14,955 of 39,144 tokens (38.2 %).
- Read as Hebrew consonants, these tokens have H2 = 2.246.
- Control: real Hebrew restricted to 433 frequent types gives H2 3.06–3.22 (WLC, Mishneh Torah, Onkelos).
- So the Hebrew readings in the lexicon are about 0.8–1.0 bit lower in conditional entropy than real Hebrew with an equally small vocabulary. They inherit the Voynich structure rather than showing Hebrew structure.

**B5 – The letter distribution of the readings is not Hebrew.**
- Token-weighted readings vs. Mishneh Torah:
  - ב 0.0 % vs. 5.3 %, ה 1.7 % vs. 8.5 %, מ 0.7 % vs. 7.8 %; ג, ז, ס and צ also never appear (together 4.0 % in Mishneh Torah).
  - Overrepresented: כ 9.6 % vs. 3.4 %, ע 9.1 % vs. 3.1 %, ד 8.6 % vs. 2.6 %.
- Jensen–Shannon divergence vs. Mishneh Torah is 0.145, against 0.004 for WLC vs. Mishneh Torah.
- Across all 549 lexicon entries (2,324 Hebrew letters), ב, ג, ז and צ never occur, and ס occurs once.
- This is structural:
  - ב → `b`: EVA `b` occurs 0 times in the 195,564 glyphs of the consensus corpus.
  - ה → `h`: only 70 of 18,099 `h` (0.39 %) stand outside `ch`/`sh`/bench clusters.
  - מ → `m` is 95.5 % word-final.
  - ז and צ have no glyph in the table at all.

**B6 – `/api/mapping` is not a complete or reversible mapping.**
- Missing letters: ז, צ.
- Missing vowels: qamats, shva, hataf vowels, qubbuts, shuruq.
- Against the lexicon, a strict table encoding matches only 47 of 434 entries.
- The lexicon follows additional rules not in the table, among them:
  - alef/ayin usually silent;
  - word-initial עַ → `o`;
  - ־ִין → `aiin`;
  - final ִי/יְ → `y`;
  - כּ mostly `ch`/`c`/`k`;
  - holam (including וֹ) → `o`.

**B7 – The entropy toolkit cannot reproduce its own data download.**
- In `entropy-validation.zip`, line 20 of `fetch_wlc.py` reads `from scripts.entropy_validation.common import …`. That repo-internal path raises `ModuleNotFoundError`.
- The identical script in `zipf-validation.zip` correctly uses `from common import …`.

## 3. Corrections

| # | Where | Change |
|---|---|---|
| K1 | `entropy-validation.zip` → `fetch_wlc.py` line 20 | Replace `from scripts.entropy_validation.common import fetch, throttled_batch` with `from common import fetch, throttled_batch`. |
| K2 | Validation page, entropy section (OP3 note) | Add the encoding test. Suggested wording: "Auch durch die projekteigene Zuordnung (Tabelle bzw. lexikonkalibriert) ins EVA übertragen erreicht hebräischer/aramäischer Text H2 2,87–3,46 bit (Manuskript 2,12; Naibbe 2,00). Der Kodierungsschritt der Lesehypothese erklärt die niedrige H2 nicht." |
| K3 | `/api/mapping` | Either add the missing letters (ז, צ) and vowels (qamats, shva, hataf, qubbuts, shuruq) plus the rules the lexicon actually uses (B6), or mark the table explicitly as "nicht umkehrbar / unvollständig". |
| K4 | Project overview (OP list) | If OP3 is recorded as "closed": the finding "Vokalisierung erklärt die Lücke nicht" is confirmed. The entropy gap itself remains open and now counts against the existing mapping (B1, B2, B4). Recommend a new open point "Kodierungsschicht erklärt H2/Positionsbindung nicht". |

## 4. Limits

- The LEXICON encoder is an approximation of project practice (33 % exact on held-out entries). The result does not depend on it: no variant comes within 0.75 bit of Voynich.
- My I(glyph;position) implementation gives 0.696 on the consensus corpus; the page reports 0.713 on the H-layer. The two are close but not identical; only the comparison within this file is like-for-like.
- Some lexicon entries are compounds (e.g. `olaiin` = עַל+עַיִן). Different word segmentation affects word-internal H2. Merging words adds cross-boundary bigrams, which would not lower H2 noticeably.
- I tested Hebrew/Aramaic with this mapping. That does not rule out a different, more verbose encoding of a Semitic text. Such an encoding would have to be specified and tested on its own.

Scripts and raw results: `encoding-test.zip`, built on the project toolkits, standard library only.
