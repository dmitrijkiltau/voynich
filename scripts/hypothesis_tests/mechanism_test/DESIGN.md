# Plaintext-free mechanisms for one-off words: frozen test design

**Design hash (SHA-256 of `frozen/design.json`):** `396fc47d8fd9d86cae8bdcaeff33e984681d03ca46ff9a6e801add0f7b2a5bf2`

**Status:** measured once on 2026-11-14 (`result.json`). All three mechanisms are **equivalent** to Naibbe-Latin under rule A and **FAIL** rule B; M2 is worse than Markov-2. Register verdict: **undecided**. At B size (23,966 tokens) the reference is hapax 0.664, α 1.056. M1 (c = 0.05): hapax 0.676–0.687, α 1.038–1.056. M2 (K = 300): hapax 0.628–0.642, α 0.806–0.822. M3 (v = 0.5): hapax 0.656–0.679, α 0.878–0.927. Markov-2 trained on A: hapax 0.698–0.708, α 1.043–1.064. Naibbe-Latin: hapax 0.453–0.470, α 0.894–0.910. The prediction of section 6 held except that M2 was *closer* than Naibbe on positional binding (0.73 vs 0.76). The design below is unchanged. Before the measurement: calibration ran on Language A only. No mechanism text of Language-B size has been generated or measured; the reference metrics of Language B are a property of the data. The runner was smoke-tested once on a scratch copy with 800 tokens (pipeline check only, no result was kept). `run_test.py` aborts if the design, token files, `mech.py`, `metrics.py`, `naibbe_core.py`, the Naibbe tables, the Pliny plaintext or the Voynich source files change, and it runs only once (`result.json` is the lock).

**Designed after the two reversible-code tests** (`../reversible_code_test/`, `../reversible_code_test_2/`, both worse than Naibbe). The test is pre-registered but not independent of their results.

## 1. Question

OP-Hapax lists "a pre-registered comparison of other mechanisms that generate one-time words (self-citation with mutation, table-and-template methods, free spelling variants) using the same six metrics" as open. No model yet explains hapax share (0.669) and Zipf α (1.011) together. Can a plaintext-free mechanism with a single calibrated parameter predict both on text it was not calibrated on, and does it do so better than the Naibbe cipher and the plain Markov-2 chain?

This is a test of other models, not of the Hebrew reading model. It bears on the Hebrew model only in one direction (section 5).

## 2. Data split

By the `languageClass` of the folio in `workfiles/voynich_folio_meta.json`:

| | Folios | Tokens | Hapax share | Zipf α | H2 | Positional binding | Mean length |
|---|---|---|---|---|---|---|---|
| **A** (calibration) | 115 | 11,380 | 0.687 | 0.956 | 2.121 | 0.680 | 4.84 |
| **B** (measurement) | 84 | 23,966 | 0.665 | 1.056 | 1.950 | 0.758 | 5.07 |

Folios without a class (3,130 tokens) are excluded. The two halves differ in size and shape: hapax share and α depend on the number of tokens, and B has lower H2 and higher positional binding than A. That is why every generated text is measured at the size of B against the reference of B, never against the combined 34,000-token reference of earlier tests.

(In the plan I expected A to be the larger half. It is the smaller one. That suits the design: calibrate on the small half, test on the large one.)

## 3. The mechanisms

All three draw word shapes from one **shape source**: a glyph-level order-2 Markov chain (start and end markers, at most 15 units) trained on all Language-A tokens. This is also the Markov-2 control. Each mechanism has exactly one free parameter; everything else is a constant fixed here.

| | Mechanism | Parameter | Fixed constants |
|---|---|---|---|
| **M1** | **Copy-mutate (self-citation).** For each token: with probability c copy a uniformly random earlier token (then, with probability 0.25, change one glyph unit); otherwise draw a new word from the shape source. | c, grid 0.00 to 0.90 step 0.05 | mutation probability 0.25; mutation = substitute, insert or delete one glyph unit, glyph drawn from the Language-A glyph distribution |
| **M2** | **Template (table and slots).** Word = onset + middle + coda; onset is the first glyph unit, coda the last, middle the rest (possibly empty). Each slot is drawn independently from its table (values weighted by their Language-A token frequency). | K, size of each table (K most frequent non-empty values plus the empty value), grid 10 to 1000 and "all" | slot split as stated; tables built from Language-A tokens |
| **M3** | **Free spelling variants.** A vocabulary of V words drawn from the shape source is used with a Zipf law (rank frequency 1/r). Each emission is respelled by one glyph change with probability v. | v, grid 0.00 to 0.95 step 0.05 | V = 1,006 (number of Language-A types with at least two occurrences); Zipf exponent 1; glyph change as in M1 |

## 4. Calibration (done, on Language A only)

Target: the hapax share of A at A's own size (0.6874). For every grid point, 10 texts of 11,380 tokens (seeds 100 to 109, not used in the test); the point with the smallest gap wins. Calibrated if the gap is at most 0.03.

| Mechanism | θ | Mean hapax at θ | Gap | Edge of grid |
|---|---|---|---|---|
| M1 | c = 0.05 | 0.692 | 0.004 | no |
| M2 | K = 300 | 0.691 | 0.004 | no |
| M3 | v = 0.50 | 0.690 | 0.003 | no |

All three calibrated. The grids and the full calibration curves are in `frozen/design.json`.

**Note:** M1 landed at c = 0.05, which means almost no copying: the shape source alone already produces about the right hapax share. M1 is therefore close to the plain Markov-2 control. That is a finding about the shape source, and it is stated here so that it is not read as an M1 success later.

## 5. Measurement and decision rules (fixed in advance)

- **Texts:** for each mechanism and each control, 10 seeds (0 to 9), 23,966 tokens each, the six metrics of `naibbe_cipher_test/metrics.py`.
- **Reference:** the metrics of Language B (single value, section 2).
- **Controls:** (1) Markov-2, the shape source without any mechanism; (2) Naibbe-Latin, regenerated at B size: Naibbe v1, the frozen Pliny plaintext of test 1, seeds 0 to 9, first 23,966 cipher tokens. The Naibbe tables are pinned by hash (`inputs/naibbe_tables.csv`, source `github.com/greshko/naibbe-cipher`, not redistributed; the folder `inputs/` is ignored by git).
- **Out-of-sample:** only hapax share at the size of A was calibrated. Zipf α, and the hapax share at the size of B, are predictions.
- **Rule A** (as in the reversible-code tests): per metric d = |value − reference B| over the 10 seeds; CLOSER if max(d_mechanism) < min(d_control), FARTHER if min(d_mechanism) > max(d_control), else TIE. **Worse** = FARTHER on ≥ 4 of 6 and CLOSER on ≤ 1; **better** = CLOSER on ≥ 4 and FARTHER on ≤ 1; else **equivalent**. Evaluated against Naibbe-Latin and against Markov-2, for each mechanism.
- **Rule B** (absolute): a metric passes if the largest seed distance of the mechanism is at most the largest seed distance of Naibbe-Latin on that metric. **PASS** if ≥ 5 of 6, else **FAIL**.
- **Register verdict for the Hebrew reading model:** **against** only if some mechanism is *better* than Naibbe-Latin under rule A **and** passes rule B (a text-free mechanism then reproduces the statistics, so the statistics do not support a Hebrew message). Otherwise **undecided**. The test does not discriminate the Hebrew model in any other case.
- **Three mechanisms side by side.** All three are reported. A statement about the best of them must name the other two.

## 6. Prediction (recorded before measurement)

- M1, M3: **equivalent** to Naibbe-Latin under rule A, M2 possibly **worse**; rule B **FAIL** for all three; register verdict **undecided**.
- Hapax share and Zipf α: closer than Naibbe-Latin for M1 and M3 (Naibbe produces too few one-off words), within about 0.05 of B for hapax share.
- H2, positional binding and mean length: **not closer** than Naibbe-Latin for any mechanism. The shape source is trained on A, and B differs from A (H2 1.95 vs 2.12, positional binding 0.76 vs 0.68), so the A-trained chain misses B's shape, while Naibbe was never trained on either half.
- M2 (independent slots) should show a higher H2 than the chain-based mechanisms, because independent slots lose the glyph dependencies across slot boundaries.

## 7. Limits (stated in advance)

- **The mechanisms cannot be separated from the shape source.** All three inherit the heavy tail of the A-trained chain. A mechanism "works" only to the extent that it improves on the plain chain, which is why Markov-2 is a decisive control.
- **Calibration targets one number.** One free parameter is fitted to hapax share. A match of α on B is a real prediction; a match of hapax on B is a prediction only insofar as it transfers from A's size to B's size.
- **A is not representative of B.** Language A and B differ in hapax share, α, H2 and positional binding. The held-out half is the harder test by design; it also penalises everything trained on A.
- **Constants were chosen by me.** The mutation probability (0.25), the Zipf exponent (1), the vocabulary size rule, the slot split and the grids are fixed here without trying alternatives against B. Other constants would be a new test.
- **Not a Hebrew test.** Even a clear success would show that a text-free mechanism suffices, not that the manuscript was made that way.
- **Reference tokens are consensus tokens** of the current export (API 9.14.0), not the 9.12.0 list of earlier tests, so absolute values differ slightly from the 34,000-token reference.

## 8. Procedure

```bash
cd scripts/hypothesis_tests/mechanism_test
python3 run_test.py --verify-only   # checks the hashes, measures nothing
python3 run_test.py                 # the only measurement, writes result.json
```

`freeze.py` produced the token files, the calibration and the design. The Naibbe tables must be present at `inputs/naibbe_tables.csv` (hash pinned). Do not run `run_test.py` again after the measurement: a second run aborts.
