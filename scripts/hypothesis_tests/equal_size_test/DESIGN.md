# Hapax share and Zipf α at equal size: frozen test design

**Design hash (SHA-256 of `frozen/design.json`):** `5c6f3afba26cfe52032cb866f78f607f84cc02d5b4a74f970e731f49ecf978f4`

**Status:** measured once on 2026-11-15 (`result.json`); register verdict **undecided**. Result in section 8. Before the measurement the runner was smoke-tested once on tiny sizes (3,000 and 1,000 tokens, 2 seeds, output to a scratch file, nothing kept). The values at those sizes were seen; no value at the frozen sizes (30,000 and 10,000) has been computed for any text, window, shuffle or control. `run_test.py` aborts if the design, the code, the Naibbe inputs, the consensus file or any reference corpus changes, and it runs only once (`result.json` is the lock).

**Designed after** `../mechanism_test/`, which left one step of OP16 open: the comparison with the Zipf-validation control texts at equal token count and on contiguous blocks. Pre-registered, but not independent of that test.

## 1. Question

OP16 states that no model reaches the manuscript's hapax share and Zipf α together, and that unencrypted natural language comes close (Dante: α 0.995, hapax 0.624 at 38,000 tokens). The numbers behind this are not comparable: the manuscript was measured at 34,000 tokens, the references at 38,000, Language B at 23,966; the references are blocks cut from the middle of every book, the manuscript values come from the whole text or from random samples. Hapax share and the α fit depend on token count and on whether a window is contiguous.

Question: with the same token count and the same kind of window for every text, is the pair (hapax share, α) of the manuscript out of reach of natural language, of the Naibbe ciphertext and of the Markov-2 chain?

This is a test of statistics and of other models, not of the Hebrew reading model.

## 2. Texts

| Group | Texts | Window source |
|---|---|---|
| Manuscript | consensus tokens of the current export (API 9.14.0), all loci of all folios, file order, 38,476 tokens | tiles from the start |
| Natural language | 13 reference texts in `reference_corpora/` (WLC, Mishnah, Mishneh Torah, Onkelos, Arabic, Judeo-Arabic, Dante, Boccaccio, Caesar, Vergil, Gesta Romanorum, Hawaiian, Dioscorides), same sources and cleaning as the Zipf validation | tiles over the concatenated text |
| Control 1 | Naibbe v1 ciphertext of the frozen Pliny plaintext, seeds 0 to 9 | tiles over the full ciphertext of each seed |
| Control 2 | Markov-2 (glyph-level order-2 chain) trained on the whole manuscript stream, seeds 0 to 9, 30,000 tokens per seed | tiles |

The Markov-2 chain is trained on the whole stream (not on Language A as in the mechanism test), because here it serves as a control for word-form statistics at equal size, not as a prediction for a held-out half.

## 3. Windows and metrics

- **Sizes:** 30,000 tokens (primary; close to the 34,000 of earlier tests and enough types with frequency ≥ 2 for the rank-1000 fit) and 10,000 (robustness).
- **Tiles:** non-overlapping, from the start, incomplete last window dropped. The manuscript gives 1 tile at 30,000 and 3 at 10,000. A text with fewer than S tokens is left out at that size.
- **Manuscript sensitivity:** overlapping windows (stride 2,000 at 30,000; 2,500 at 10,000), reported as min to max only, never as independent samples.
- **Contiguity check:** for every text 10 shuffles (seeds 0 to 9) of the whole text, first S tokens. The gap between contiguous and shuffled windows is the effect of sampling alone.
- **Continuity check:** the sampling of the Zipf page (equal blocks from the middle of every part) at size S, one value per text.
- **Metrics:** manuscript and controls get all six (H1, H2, positional binding, α, hapax share, mean length, `naibbe_cipher_test/metrics.py`); natural texts get hapax share (types occurring once / types) and α (original `zipf_stats()`: ranks 1 to 1000, types with frequency ≥ 2) with the number of fitted ranks. The glyph-based metrics are not comparable across scripts.

## 4. Decision rules (fixed in advance)

- **Values:** manuscript at 30,000 = its first window; at 10,000 = median of its tiles. Natural text = median over its tiles. Control seed = median over its tiles.
- **R1 (range):** per metric, the manuscript value lies inside [min, max] of the natural-text values.
- **R2 (joint match):** a natural text matches the manuscript if |Δ hapax share| ≤ 0.05 (the transcription-noise bound of OP16) **and** |Δ α| ≤ 0.10 (the difference between Language A and B inside the manuscript). Number and names of matching texts are reported. For each control seed the same rule counts the natural texts that match the control value; reported as min, median, max over seeds.
- **Reading at 30,000 tokens:**
  - R2 ≥ 1: natural language reaches both values together at equal size. OP16 narrows to the cipher and generator models tested.
  - R2 = 0: no natural text of the set reaches both, and OP16 stays as stated, now with equal-size numbers.
- **Register verdict:** `undecided` in every case.
- All 13 texts are reported side by side; a statement about one text names the others.

## 5. Prediction (recorded before the frozen measurement)

- Manuscript hapax share and α lie inside the natural range at 30,000 tokens (R1 true for both); R2 ≥ 1 (candidates: Dante, Greek, Boccaccio).
- Naibbe-Latin lies below the manuscript on hapax share (about 0.4 to 0.5) and below on α, as in the earlier tests, and matches few or no natural texts. Markov-2 matches at least one.
- Shuffled windows have a higher hapax share than contiguous windows for most natural texts (the smoke run at small size pointed that way); the gap is smaller at 30,000 than at 10,000.
- The α fit uses 1,000 ranks for every text at 30,000; at 10,000 several texts use fewer.

## 6. Limits (stated in advance)

- **One manuscript window at 30,000.** The manuscript has 38,476 tokens, so the primary comparison is one value against a range. The 10,000 level and the overlapping windows show how far the value moves; they are not independent.
- **File order is not text order.** The consensus export lists loci in folio order; the manuscript is not one text and mixes subjects and Languages A and B. A contiguous manuscript window is more mixed than a contiguous window of Dante. The shuffle check shows the size of this effect for every text.
- **13 texts are a convenience set.** The range is that of this set, not of natural language.
- **Tolerances are mine.** ±0.05 and ±0.10 are fixed here without trying alternatives; the distances themselves are reported, so other tolerances can be applied afterwards, as a new reading, not as this test's verdict.
- **Not a Hebrew test.** A match shows that natural-language statistics can have this pair of values, not that the manuscript carries natural language.
- **Reference tokens are consensus tokens** of API 9.14.0, so absolute values differ slightly from the 9.12.0 list of earlier tests.

## 7. Procedure

```bash
cd scripts/hypothesis_tests/equal_size_test
python3 run_test.py --verify-only   # checks the hashes, measures nothing
python3 run_test.py                 # the only measurement, writes result.json
```

The corpora must be in `reference_corpora/` at the repository root (see `AGENTS.md`, "Reference Corpora"); the Naibbe tables in `../mechanism_test/inputs/naibbe_tables.csv` (hash pinned). Do not run `run_test.py` again after the measurement: a second run aborts.

## 8. Result (2026-11-15, one run)

Manuscript: 38,476 consensus tokens. Values are medians over tiles; natural range = min to max over the texts that reach the size.

| | Manuscript | Natural texts (range) | Naibbe-Latin | Markov-2 |
|---|---|---|---|---|
| **30,000 tokens**, hapax share | 0.677 | 0.388 (Hawaiian) to 0.645 (Greek) | 0.421 to 0.437 | 0.715 to 0.722 |
| **30,000 tokens**, α | 1.005 | 0.699 (Vergil) to 1.403 (Hawaiian) | 0.901 to 0.914 | 1.047 to 1.073 |
| 10,000 tokens, hapax share | 0.682 | 0.410 to 0.702 (Vergil) | 0.592 to 0.603 | 0.721 to 0.731 |
| 10,000 tokens, α | 0.945 | 0.674 to 1.297 | 0.861 to 0.875 | 0.962 to 0.972 |

- **R1 at 30,000:** α inside the natural range; **hapax share outside, above all 13 texts** (0.032 above the highest, Greek). At 10,000 both inside.
- **R2 at 30,000:** three natural texts match (Dante 0.635 / 0.993, Greek 0.645 / 0.921, Judeo-Arabic 0.628 / 0.907; the last two close to the tolerance edge). At 10,000: Dante and Judeo-Arabic. By the rule: natural language reaches both values together at equal size.
- **Controls:** Naibbe-Latin is far below on hapax share at 30,000 (0.43 vs 0.68), matches no natural text. Markov-2 is above the manuscript on hapax share (0.72) and α (1.06), also matches no natural text at 30,000 (its hapax share is above all of them), and lies 0.043 (hapax share) and 0.060 (α) from the manuscript, as far as Dante on hapax share (0.042) and farther than Greek (0.031).
- **Contiguity:** shuffled windows have a higher hapax share than contiguous windows in all 13 texts at both sizes (Δ 0.008 Vergil to 0.092 Hawaiian at 30,000; larger at 10,000). The manuscript hardly changes (Δ 0.001 at 30,000, 0.012 at 10,000): its contiguous windows are as mixed as shuffled ones. Overlapping manuscript windows: hapax share 0.676 to 0.681 and α 1.005 to 1.017 at 30,000; 0.672 to 0.712 and 0.912 to 1.037 at 10,000.
- **Fitted ranks:** 1,000 for every text at 30,000 except Hawaiian (632); at 10,000 several texts fit fewer (Hawaiian 312, Boccaccio 850, Dante 915, Greek 961).

**Prediction check.** Wrong: manuscript hapax share inside the natural range at 30,000 (it is above it); Markov-2 matches at least one natural text (none). Right: α inside the range; R2 ≥ 1 with Dante and Greek among the matches; Naibbe-Latin far below and no match; shuffled above contiguous for most natural texts, with a smaller gap at 30,000 than at 10,000 (true for all 13); the 1,000-rank fit at 30,000 held except for Hawaiian.

**Reading.** The Zipf page's claim that natural language comes close holds at equal size: Dante at 30,000 tokens is 0.04 (hapax share) and 0.01 (α) away. What remains is the manuscript's hapax share, above every natural text of this set by 0.03 to 0.29; it is within the transcription-noise bound of 0.05 for three of them (Greek, Dante, Judeo-Arabic). Naibbe misses both values by a wide margin, Markov-2 overshoots both. The result does not say the manuscript carries natural language: a text-free source of word forms (Markov-2) is about as far from the manuscript as the nearest natural texts.
