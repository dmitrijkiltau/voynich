# Syllable tokens: is one manuscript word one syllable?

Status of 2026-11-29 · one run, repeated byte-identically · design frozen (`DESIGN.md`, SHA-256 `e861fa52599e965be430723e3c12a6766324814944d7ad583f7518695e7001d8`) · consensus export 9.16.0, stream B, P loci · `result.json` (SHA-256 `102c5ed6bf1e0f19b097649b275b03f8d0cd4bbbdfbe5d0ea95c315b6bdcb011`) · verdict by the frozen rule: **fails** (register: undecided, see section 6)

## 1. Summary

- No one-to-one syllable code of the tested texts, plain (S1) or with position forms (S2), reproduces the manuscript. **No combination passes a single one of the five parts**; the best meet 4 of 6 measures.
- **Hapax share is out of reach in all five parts.** The highest sample of any syllable stream stays 0.054 to 0.116 below the manuscript.
- **Immediate repeats are out of reach in four of five parts.** The manuscript has 1.8 to 2.6 times chance there, syllable streams at most 1.28.
- Zipf α, line clustering, page vocabulary and nearness are each met by some syllable streams in every part. They do not decide here.
- The result covers every one-to-one codebook of this family, because only token identity is measured. It does **not** cover homophones, ciphers with a state held over several words, word-for-word codes spelled as syllable groups, other languages or unvocalized scripts. It says nothing about whether the manuscript carries meaning.

## 2. Hapax share and immediate repeats

"Highest" is the maximum over all samples of all S1 and S2 combinations.

| Part | Hapax, manuscript | Hapax, highest syllable | `rep`, manuscript (95 %) | `rep`, highest syllable | Syllable combinations meeting `hapax` / `rep` |
|---|---|---|---|---|---|
| herbal / A | 0.689 | 0.573 | 1.98 (1.49–2.47) | 1.21 | 0 / 0 of 72 |
| text only / B | 0.679 | 0.582 | 2.61 (1.91–3.31) | 1.27 | 0 / 0 of 74 |
| biological / B | 0.641 | 0.587 | 1.79 (1.49–2.09) | 1.22 | 0 / 0 of 74 |
| unlabelled / B | 0.679 | 0.603 | 2.63 (1.97–3.28) | 1.28 | 0 / 0 of 74 |
| herbal / B | 0.706 | 0.622 | 1.72 (1.20–2.24) | 1.22 | 0 / 2 of 74 |

- Herbal / B is the smallest part (3,456 tokens). Its `rep` counts as met only because the lower interval bound (1.198) lies just under the highest syllable value (1.216).
- The hapax result alone is enough for the verdict, and the margin of 0.02 does not decide it: the closest case (biological / B) still misses by 0.034 beyond the margin.
- Position forms raise the hapax share in every one of the paired source and arm combinations (36 or 37 per part, mean 0.023 to 0.030), far less than the gap. The highest `rep` under S2 is lower than under S1 in four of five parts.

## 3. All six measures

Number of S1 and S2 combinations meeting each measure:

| Part | `hapax` | `alpha` | `rep` | `line` | `page` | `near` | of |
|---|---|---|---|---|---|---|---|
| herbal / A | 0 | 27 | 0 | 8 | 48 | 60 | 72 |
| text only / B | 0 | 28 | 0 | 8 | 19 | 56 | 74 |
| biological / B | 0 | 33 | 0 | 15 | 49 | 51 | 74 |
| unlabelled / B | 0 | 24 | 0 | 13 | 30 | 62 | 74 |
| herbal / B | 0 | 41 | 2 | 22 | 57 | 69 | 74 |

## 4. Comparison and controls

- **Word tokens (W, not part of the verdict):** no combination passes either. Word streams come closer: 12 combination-part cases meet 5 of 6 (syllables: never more than 4), and in all 12 the missing measure is `rep`. Word streams reach the hapax share in every part (highest 0.78 to 0.81).
- **Glyph Markov-2 chain per part:** passes no part. It meets `hapax` and `alpha` everywhere, which is expected for a chain trained on the part itself, and misses `line` and `page` everywhere, `rep` in four parts.
- **Token chain control:** not run, because no combination passed a part.

## 5. Prediction against measurement

All seven held: no S1 combination passes a part; `hapax` out of reach for S1; S2 raises the hapax share but stays below the manuscript (in all five parts, predicted at least four); `rep` out of reach; no W combination passes a part; the Markov-2 control passes no part; verdict **fails**.

The failure was expected before the run. The test closes a family; it did not have much chance of surprising.

## 6. Critical review

- **Why the hapax share falls short** is not tested. Types per token overlap (sample means of syllable streams up to 0.33, manuscript parts 0.21 to 0.38), but a larger share of the manuscript's types occurs only once. A closed syllable inventory would explain that.
- **Leniency:** the band is the minimum to maximum over about 1,400 to 1,500 samples per part for the out-of-reach condition. That favours the code. The verdict holds anyway.
- **Rule change before the run:** after the synthetic check, arm A required sources of twice the part size. It removed only word-token combinations, none of the syllable ones. The check at 1.2 times the part size had missed its requirement.
- The synthetic check covers the continuous arm only. Its concern, a true source missed through a narrow band, affects single combinations more than the envelope on which the verdict rests.
- Rule-based syllables are rough, above all for Middle High German spelling and the Hebrew shva. A better syllabifier would have to raise the hapax share by at least 0.034 in the closest part and 0.096 in the farthest.
- Same manuscript data as in earlier tests. Only the listed languages.
- **Register:** the table in section 8 of the design maps "fails" to "against". The register's verdict field refers to the Hebrew reading model, and "against" is counted as a test against that model. This test does not examine it, so the entry is `undecided`. The family verdict **fails** is unchanged.

## 7. Conclusion

By the frozen rule, the manuscript's words are not the syllables of these texts under a one-to-one code. Two properties rule it out: many words occurring once, and words repeating immediately far above chance. Word streams of the same texts reach the first in every part and the second only in single cases. Immediate repeats had already stayed outside continuous natural text in earlier tests. Homophonic or stateful syllable ciphers remain open; they add free settings and need their own design.

## 8. Files

`DESIGN.md`, `design.sha256`, `syllables.py`, `run_test.py`, `synthetic_check.py`, `result.json`, `syllable_code_befunde.md`
