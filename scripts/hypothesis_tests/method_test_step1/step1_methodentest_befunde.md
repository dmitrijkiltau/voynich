# Step 1 – Method test: does the reading pipeline also "read" text without Hebrew?

**Setup:**
- Six texts of 2,000 tokens each.
- The same pipeline on all of them:
  - **CUT Phase 1**: the project copy of `cut.py`, readings collapsed.
  - **Live app**: `/api/translate` v9.12.0, i.e. lexicon lookup plus grammar verdict.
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
| CUT ≥ 1 reading | **70.3** (68.4–72.4) | 63.6 (61.5–65.6) | 67.2 (65.0–69.0) | 19.2 | 17.1 | 8.3 |
| CUT confident (TopGap > 20) | **45.2** (43.0–47.5) | 43.3 (41.1–45.4) | 43.6 (41.5–45.8) | 15.7 | 13.1 | 7.0 |
| App: lexicon hit | **59.0** (57.0–61.3) | 50.7 (48.5–52.9) | 57.7 (55.5–59.7) | 4.2 | 12.3 | 5.0 |
| App: R41 valid | 79.8 | 81.8 | 80.2 | 38.1 | 59.8 | 53.7 |
| CUT exclusivity (of readable) | 70.7 | 75.9 | 71.3 | 71.9 | 77.1 | 84.9 |

**Strings not from the manuscript** (tokens that are not attested Voynich types), compared with **rare real Voynich words** (types occurring ≤ 2 times):

| | n | CUT ≥ 1 reading | confident |
|---|---|---|---|
| Rare Voynich types (all, ≤ 2×) | 6,218 | 26.1 % | 19.5 % |
| Naibbe, non-attested | 499 | 24.4 % | 20.6 % |
| Markov, non-attested | 304 | 15.1 % | 12.5 % |
| Generator, non-attested | 1,842 | 15.7 % | 12.9 % |

**Example: Naibbe ciphertext (Latin Pliny), first tokens with their CUT top reading**
- shedy → "von / dessen"
- qolkdair → "der Leuchtende / Licht davon"
- qokchey → "lebendig"
- ol → "auf / über"
- chaiin → "Auge / Quelle"
- okchdy → "wie Freude / wie die Brust"
- chckhy → "wie seine Blässe"
- chedy → "damit / um zu"

## 2. Unambiguous findings

**B1 – The pipeline does not tell Voynich apart from a meaningless Voynich imitation.**
- Order-2 Markov text, which by construction contains no message, gets as many confident readings as the manuscript: 43.6 % vs. 45.2 %, with overlapping CIs.
- On app lexicon hits the two are also nearly equal: 57.7 % vs. 59.0 %.

**B2 – A Latin text in a verbose cipher is read almost as well as the manuscript.**
- Naibbe ciphertext gets 43.3 % confident readings, against 45.2 % for Voynich.
- For strings that never occur in the manuscript, the decomposition rules even read Naibbe slightly better than rare real Voynich words: 20.6 % vs. 19.5 % confident.

**B3 – What the pipeline separates is surface form, not meaning.**
- Coverage falls only when the Voynich surface is destroyed: generator 19 %, glyph shuffle 17 %, random 8 %.
- It thus measures how similar a string is to the Voynich word inventory the lexicon was built from. That rises as strongly for Latin ciphertext and meaningless Markov text as for the manuscript itself.
- Consequence: word-level readings, coverage and TopGap values are **not evidence** for the Hebrew reading hypothesis.

**B4 – The gibberish false-positive protocol uses the weakest control.**
- `/api/gibberish/run` produces words with Ø length 6.51; only 7.9 % of them are attested Voynich types. The generator's text is clearly unlike the manuscript.
- Against a Voynich-like control (Markov, Naibbe), the false-positive rate is three to four times higher than against the generator: confident readings 43–44 % vs. 16 %.

**B5 – The generator's reference values come from the lexicon, not the corpus.**
- `/api/gibberish/stats` reports `wordCount: 549`, which is exactly the number of lexicon entries, with meanLength 5.457 and conditionalEntropy 2.601.
- The token corpus has 5.00 and 2.116.
- `genValidation.corpusMeanLength` and `corpusEntropy` in `/api/gibberish/protocol` are therefore mislabeled ("corpus" = lexicon types).

**B6 – The project copy of `cut.py` and `/api/cut` do not agree.**
- On the same 1,000 tokens (`/api/cut?sampleSize=1000&seed=42`):
  - coverage is 71 % locally vs. 62 % in the API;
  - exclusivity is 70 % vs. 83 %;
  - the top candidate plus candidate count match for only 596 of 1,000 tokens.
- The local copy also strips suffixes in more places (e.g. `daiin` → d + aiin, `shedy` → she + d + y).
- It is unclear which state is current; the project copy is dated 2026-10-10.

## 3. Corrections

| # | Where | Change |
|---|---|---|
| K1 | Lexicon, CUT, folio audits | Readings are no longer reported as findings until they beat the controls (B1–B3). Pause the folio audits after f45v. |
| K2 | `/api/cut` and the validation page | Run every CUT metric also on Naibbe and Markov-2 and show them side by side ("Kontroll-Abdeckung"). A metric counts only if Voynich clearly exceeds both controls. |
| K3 | `/api/gibberish/protocol` | Add Markov-2 (trained on corpus tokens) and Naibbe ciphertext as further false-positive controls. Report `fpRate` per control. |
| K4 | `/api/gibberish/stats` and `genValidation` | Rename `corpus*` to `lexicon*`, or compute the values from the 39,144 corpus tokens. |
| K5 | `cut.py` vs. `/api/cut` | Run `inventory_consistency.py` or an equivalent per-token comparison; define which implementation is canonical and align the other. |

## 4. Limits and open loophole

- **Local CUT copy:** it is more permissive than the app (B6). The comparison is still like-for-like, because all six texts go through the same code. The app layer (`/api/translate`) shows the same picture.
- **Single realizations:** one Markov realization and one Naibbe plaintext (Pliny). The bootstrap CIs cover sampling, but not other plaintexts.
- **Word level only:** the test does not check whether *sequences* of readings are more coherent in the manuscript than in the controls. That is the remaining loophole for the hypothesis.
  - Proposed test: a blind rating of 10 passages each (Voynich / Markov / Naibbe) through `/api/translate`, shuffled and unlabeled, rated for coherence by someone who does not know the source.

Scripts: `step1-method-test.zip`. It uses the project copy of `cut.py` verbatim, without the CLI, plus `/api/translate`.
