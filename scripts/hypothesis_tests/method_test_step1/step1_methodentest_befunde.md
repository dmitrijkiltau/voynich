# Step 1 – Method test: does the reading pipeline also "read" text without Hebrew?

**Setup:**
- Six texts of 2,000 tokens each.
- The same pipeline on all of them:
  - **CUT Phase 1**: `cut_core.py`, the library part of `cut.py`, a port of the app's CUT (`/api/cut`); lexicon v9.13.0, readings collapsed.
  - **Live app**: `/api/translate` v9.13.0, i.e. lexicon lookup plus grammar verdict. An earlier run against v9.12.0 gave identical app figures.
- 95 % confidence intervals by bootstrap over tokens.

| Text | What it is | Ø length | Share of attested Voynich types |
|---|---|---|---|
| **V** Voynich | random sample of the 39,144 consensus tokens | 5.01 | 100 % |
| **N** Naibbe | Greshko ciphertext of Pliny (Latin plaintext) | 5.21 | 75.0 % |
| **M** Markov-2 | glyph-level order-2 chain trained on Voynich; meaningless | 4.96 | 84.8 % |
| **G** Generator | `/api/gibberish/run`, 4 seeds × 500 | 6.51 | 7.9 % |
| **S** Glyph shuffle | the V tokens with glyphs shuffled inside each word | 5.01 | 22.6 % |
| **U** Unigram random | Voynich length and glyph distributions, no order | 4.99 | 15.2 % |

## 1. Results

| Metric (% of tokens) | V Voynich | N Naibbe | M Markov | G Generator | S Shuffle | U Random |
|---|---|---|---|---|---|---|
| CUT ≥ 1 reading | **61.1** (59.2–63.3) | 54.1 (51.9–56.4) | 58.9 (56.8–60.9) | 8.8 | 11.4 | 4.0 |
| CUT confident (TopGap > 20) | **53.4** (51.3–55.7) | 47.8 (45.8–49.9) | 52.5 (50.4–54.5) | 8.0 | 9.6 | 3.6 |
| App: lexicon hit | **59.0** (57.0–61.3) | 50.7 (48.5–52.9) | 57.7 (55.5–59.7) | 4.2 | 12.3 | 5.0 |
| App: R41 valid | 79.8 | 81.8 | 80.2 | 38.1 | 59.8 | 53.7 |
| CUT exclusivity (of readable) | 83.1 | 83.5 | 83.5 | 84.0 | 80.3 | 86.1 |

**Strings not from the manuscript** (tokens that are not attested Voynich types), compared with **rare real Voynich words** (types occurring ≤ 2 times):

| | n | CUT ≥ 1 reading | confident |
|---|---|---|---|
| Rare Voynich types (all, ≤ 2×) | 6,218 | 13.6 % | 11.3 % |
| Naibbe, non-attested | 499 | 11.2 % | 10.6 % |
| Markov, non-attested | 304 | 5.9 % | 5.3 % |
| Generator, non-attested | 1,842 | 6.0 % | 5.4 % |

**Example: Naibbe ciphertext (Latin Pliny), first tokens with their CUT top reading**
- shedy → "das/welches von"
- qokchey → "und wie das Leben"
- ol → "auf / über / betreffend"
- chaiin → "Leben"
- sheol → "Scheol / Tod"
- okchdy → "wie Freude / wie die Brust"
- chckhy → "Blässe-Hitze-Zeichen"
- chedy → "damit / um zu"

## 2. Unambiguous findings

**B1 – The pipeline does not tell Voynich apart from a meaningless Voynich imitation.**
- Order-2 Markov text, which by construction contains no message, gets as many confident readings as the manuscript: 52.5 % vs. 53.4 %, with overlapping CIs.
- On app lexicon hits the two are also nearly equal: 57.7 % vs. 59.0 %.

**B2 – A Latin text in a verbose cipher is read almost as well as the manuscript.**
- Naibbe ciphertext gets 47.8 % confident readings (CI 45.8–49.9), against 53.4 % for Voynich (CI 51.3–55.7). The gap of 5.6 points is real, but Naibbe still reaches about 90 % of the manuscript's level.
- For strings that never occur in the manuscript, the decomposition rules read Naibbe about as well as rare real Voynich words: 10.6 % vs. 11.3 % confident.

**B3 – What the pipeline separates is surface form, not meaning.**
- Coverage falls only when the Voynich surface is destroyed: generator 9 %, glyph shuffle 11 %, random 4 %.
- It thus measures how similar a string is to the Voynich word inventory the lexicon was built from. It is nearly as high for Latin ciphertext (54 %) and meaningless Markov text (59 %) as for the manuscript itself (61 %).
- Consequence: word-level readings, coverage and TopGap values are **not evidence** for the Hebrew reading hypothesis.

**B4 – The gibberish false-positive protocol uses the weakest control.**
- `/api/gibberish/run` produces words with Ø length 6.51; only 7.9 % of them are attested Voynich types. The generator's text is clearly unlike the manuscript.
- Against a Voynich-like control (Markov, Naibbe), the false-positive rate is 6.0 to 6.6 times as high as against the generator: confident readings 47.8 % and 52.5 % vs. 8.0 %.

**B5 – The generator's reference values come from the lexicon, not the corpus.**
- `/api/gibberish/stats` reports `wordCount: 549`, which is exactly the number of lexicon entries, with meanLength 5.457 and conditionalEntropy 2.601.
- The token corpus has 5.00 and 2.116.
- `genValidation.corpusMeanLength` and `corpusEntropy` in `/api/gibberish/protocol` are therefore mislabeled ("corpus" = lexicon types).

**B6 – The project copy of `cut.py` and `/api/cut` did not agree (resolved).**
- On the same 1,000 tokens (`/api/cut?sampleSize=1000&seed=42`) the earlier copy (project state of 2026-10-10) differed from the API:
  - coverage was 71 % locally vs. 62 % in the API;
  - exclusivity was 70 % vs. 83 %;
  - the top candidate plus candidate count matched for only 596 of 1,000 tokens.
- It also stripped suffixes in more places (e.g. `daiin` → d + aiin, `shedy` → she + d + y).
- Resolved on 2026-11-01: `cut.py` is now a port of the app's CUT. It gives identical candidate lists and identical `phase1` figures on these 1,000 tokens and on all 7,863 distinct corpus types. All CUT figures in this document were recomputed with the aligned code.

## 3. Corrections

| # | Where | Change |
|---|---|---|
| K1 | Lexicon, CUT, folio audits | Readings are no longer reported as findings until they beat the controls (B1–B3). Pause the folio audits after f45v. |
| K2 | `/api/cut` and the validation page | Run every CUT metric also on Naibbe and Markov-2 and show them side by side ("Kontroll-Abdeckung"). A metric counts only if Voynich clearly exceeds both controls. |
| K3 | `/api/gibberish/protocol` | Add Markov-2 (trained on corpus tokens) and Naibbe ciphertext as further false-positive controls. Report `fpRate` per control. |
| K4 | `/api/gibberish/stats` and `genValidation` | Rename `corpus*` to `lexicon*`, or compute the values from the 39,144 corpus tokens. |
| K5 | `cut.py` vs. `/api/cut` | Done: the app's CUT is canonical, `cut.py` is aligned with it. `cut_parity.py` compares both per token (candidates and `phase1` figures) and fails on any drift. |

## 4. Limits and open loophole

- **Single realizations:** one Markov realization and one Naibbe plaintext (Pliny). The bootstrap CIs cover sampling, but not other plaintexts.
- **Word level only:** the test does not check whether *sequences* of readings are more coherent in the manuscript than in the controls. That is the remaining loophole for the hypothesis.
  - Proposed test: a blind rating of 10 passages each (Voynich / Markov / Naibbe) through `/api/translate`, shuffled and unlabeled, rated for coherence by someone who does not know the source.

Scripts: `scripts/hypothesis_tests/method_test_step1/`. They use `cut_core.py` (the library part of `scripts/audit_tools/cut.py`, a port of the app's CUT) plus `/api/translate`.
