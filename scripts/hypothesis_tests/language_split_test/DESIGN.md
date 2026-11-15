# Language A versus B: is the difference a subject effect? Frozen test design

**Design hash (SHA-256 of `frozen/design.json`):** `9337bb3a2e87ba135c24cc23e279038b47f199d89e44eb4b530fceb8e5e3309a`

**Status:** measured once on 2026-11-15 (`result.json`); register verdict **undecided**. Result in section 8. `run_test.py` aborts if the design, the code or the data change, and runs only once (`result.json` is the lock).

**Disclosure about the smoke run.** The pipeline was smoke-tested once with 5 draws and 20 permutations (output to a scratch file, nothing kept). That run printed the per-stratum values, so rough numbers were seen before the frozen run: herbal stratum ΔH2 about +0.02 (p about 0.5), Δ positional binding about −0.05 (p about 0.1); in Language B herbal against biological ΔH2 about +0.28 and Δ positional binding about −0.12, both with the smallest possible p. The design was not changed afterwards. The prediction in section 5 is informed by that peek and is not blind.

**Designed after** `../equal_size_test/` and `../mechanism_test/`. OP16 leaves open why H2 and positional binding of Languages A and B differ (H2 2.12 vs 1.95 bit, positional binding 0.68 vs 0.76). Pre-registered, but not independent of them.

## 1. Question

Languages A and B are assigned per folio (`languageClass`). They also differ in subject: A is mostly herbal and pharmaceutical, B mostly biological, cosmological and text-only pages. Is the difference in H2 and positional binding still there when the subject is the same, or does it follow the subject?

## 2. Strata

| Stratum | First group | Second group | N tokens |
|---|---|---|---|
| `full` (reference) | all A folios (114, 11,380 tokens) | all B folios (84, 23,966 tokens) | 3,400 |
| `herbal` (primary) | A, subject herbal (95 folios, 7,931 tokens; hand 1 on 85) | B, subject herbal (32 folios, 3,471 tokens; hand 2 on 25, hand 5 on 6) | 3,400 |
| `A_subject` | A, herbal | A, pharmaceutical (16 folios, 2,476 tokens) | 2,400 |
| `B_subject` | B, herbal | B, biological (19 folios, 6,376 tokens; hand 2 on all) | 3,400 |

Tokens are consensus tokens (all loci). Folios without a language class are excluded. Subjects and hands come from `workfiles/voynich_folio_meta.json`.

## 3. Sampling and statistic

- **Sample:** the folios of a group in random order, concatenated, first N tokens. Both groups of a stratum use the same N, so estimator bias from size cancels.
- **Metrics:** H1, H2 (word-internal), positional binding, mean word length (definitions of `naibbe_cipher_test/metrics.py`). H2 and positional binding are primary.
- **Observed difference:** delta = metric(first) − metric(second), median of 200 single-draw deltas.
- **Null:** folio-level permutation. The pooled folios of the two groups are split at random into two disjoint samples of N tokens (4,000 permutations). Two-sided p = (1 + number of |null| ≥ |observed|) / 4,001. This keeps the folio structure (a folio is never split) and the within-subject clustering.

## 4. Decision rules (fixed in advance)

- **Primary (stratum `herbal`), per metric:** retained = delta(herbal) / delta(full).
  - **PERSISTS:** p ≤ 0.05 and retained ≥ 0.5.
  - **WEAKENED:** p ≤ 0.05 and retained < 0.5.
  - **NOT DISTINGUISHABLE:** p > 0.05.
- **Reading:** H2 and positional binding both PERSIST: the difference is not a subject effect (hand 1 versus hand 2/5 stays inseparable from the class inside herbal). Both NOT DISTINGUISHABLE: it is not shown inside one subject. Anything else: reported as mixed.
- **Subject yardstick (strata `A_subject`, `B_subject`):** per metric delta, p and share = |delta| / |delta full|. A subject effect is comparable to the A–B difference if share ≥ 0.5 and p ≤ 0.05.
- **Register verdict:** `undecided` in every case (statistics, not a reading).

## 5. Prediction (recorded after the smoke peek, see above)

- Herbal stratum: H2 NOT DISTINGUISHABLE; positional binding borderline (p between 0.05 and 0.2).
- `B_subject`: H2 and positional binding both with p ≤ 0.05 and share ≥ 0.5, i.e. the subject effect inside Language B is larger than the A–B difference.
- `A_subject`: small, p > 0.05 for H2.
- Overall: the A–B difference in H2 follows the subject mix more than the class.

## 6. Limits (stated in advance)

- **Hand is not controlled.** Inside herbal, Language A is hand 1 (and a few hand 4) and Language B is hand 2 (and 5). Class and hand cannot be separated there. A result "the difference persists inside herbal" would not distinguish a language effect from a scribe effect.
- **Subject labels are coarse.** `herbal` mixes pages with different layouts; the biological and pharmaceutical groups are single-hand or small.
- **Small groups.** B herbal has 3,471 tokens, A pharmaceutical 2,476. The permutation null is wide; NOT DISTINGUISHABLE can mean low power. The null's 95 % bound per metric is reported.
- **Subject effects are measured only where both subjects exist inside a class** (A: herbal and pharmaceutical; B: herbal and biological). Subject and class cannot be crossed further.
- **Not a Hebrew test.**

## 7. Procedure

```bash
cd scripts/hypothesis_tests/language_split_test
python3 run_test.py --verify-only   # checks the hashes, measures nothing
python3 run_test.py                 # the only measurement, writes result.json
```

## 8. Result (2026-11-15, one run, 200 draws, 4,000 permutations)

Differences are first group minus second group; p is two-sided against the folio permutation null; "95 %" is the null's 95th percentile of |difference|.

| Stratum (N tokens) | ΔH2 (bit) | p | 95 % | Δ positional binding | p | 95 % |
|---|---|---|---|---|---|---|
| `full`: A − B (3,400) | +0.173 | n/a | n/a | −0.082 | n/a | n/a |
| `herbal`: A − B (3,400) | +0.034 | 0.346 | 0.069 | −0.040 | 0.048 | 0.039 |
| `A_subject`: herbal − pharmaceutical (2,400) | +0.001 | 0.991 | 0.087 | −0.032 | 0.217 | 0.052 |
| `B_subject`: herbal − biological (3,400) | +0.307 | 0.0002 | 0.133 | −0.128 | 0.0002 | 0.055 |

- **Primary verdict (herbal):** H2 **NOT DISTINGUISHABLE** (retained 0.20, p 0.35); positional binding **WEAKENED** (retained 0.48, p 0.0477, both just on the edge of the rule). By the reading rule: mixed.
- **Subject yardstick:** inside Language B the subject effect (herbal against biological) is larger than the whole A–B difference (share 1.78 for H2, 1.56 for positional binding, p 0.0002). Inside Language A, herbal against pharmaceutical leaves H2 unchanged (share 0.01) and moves positional binding by 0.39 of the A–B difference (p 0.22).
- **Secondary:** H1 differs inside herbal in the same direction as in the full split (−0.056, p 0.002, full −0.036); mean word length does not (p 0.23).
- **Power:** a difference of the full size (0.17 bit) would have been far outside the herbal null (95 % bound 0.069), so the full H2 difference is excluded inside herbal; a difference of 0.03 to 0.07 is not.

**Prediction check.** Right: herbal H2 not distinguishable; `B_subject` both metrics p ≤ 0.05 with share ≥ 0.5; `A_subject` H2 p > 0.05; overall reading. Missed: herbal positional binding p was 0.0477, just below the predicted range of 0.05 to 0.2.

**Reading.** The H2 difference between Languages A and B follows the subject: herbal pages of both classes are close to each other, and biological pages of B are far from B's herbal pages. Positional binding follows the subject partly: about half of the difference remains inside herbal, at the edge of significance. Whether that rest belongs to the class or to the scribe cannot be decided here: inside herbal, A is hand 1 and B is hand 2 and 5.

## 9. The hand confound cannot be tested with this data

The only contrasts with class and subject fixed and the hand varied are small: Language A herbal, hand 1 against hand 4 (593 tokens), and Language B herbal, hand 2 against hand 5 (555 tokens). A null-only check (`hand_power_check.py`, N = 500, 600 permutations, no observed hand difference computed) gives a 95th percentile of |difference| of 0.217 bit (A) and 0.119 bit (B) for H2, and 0.109 and 0.080 for positional binding. The residual inside herbal is 0.034 bit and 0.040. A hand test would therefore not resolve it, and none was registered. Telling language class from scribe needs pages of one class written by different hands in the same subject with several thousand tokens each, which the folio metadata does not contain.
