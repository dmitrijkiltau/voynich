# Syllable tokens: is one manuscript word one syllable?

Status of 2026-11-29 · **frozen (`design.sha256`), not yet measured** · consensus export 9.16.0, stream B, P loci

## 1. Question

Suppose each manuscript word is the code word of one **syllable** of a natural text, assigned one to one. Does such a token stream reach the manuscript's vocabulary and repetition statistics, all at once, in homogeneous manuscript parts?

## 2. Scope, and what is deliberately not tested

| Variant | Why it is in or out |
|---|---|
| Token = syllable | **In** (S1, S2). Open item in `TODO.md`. |
| Token = plaintext word, spelled as syllable groups | Out. Under a one-to-one word code, α, hapax share and all repetition measures are those of the plaintext, whatever the code words look like. `word_codebook_test` already covers that case. |
| Token = letter | Out. An alphabet gives a few dozen types; the manuscript has thousands. No run needed. |
| H1, H2, positional binding, mean word length | Not measured. They depend only on which glyph strings are chosen as code words. A codebook taken from manuscript word shapes would copy them from the manuscript; any other codebook is arbitrary. |
| Homophones, nulls, table state held over several words | Out. Each adds free parameters and needs its own design. |

Every measure below depends only on which tokens are equal. The result therefore holds for **every** one-to-one codebook of the tested family, and no codebook is built.

Because no glyph text exists, this model cannot enter the model comparison table (six statistics). It would be a test register entry only.

## 3. Codes

| Code | Token | Reversible to |
|---|---|---|
| **S1** | the syllable | the syllable sequence (word boundaries lost) |
| **S2** | the syllable plus its position in the plaintext word: only, first, middle, last | the words |
| **W** (comparison, no part of the verdict) | the plaintext word | the words |

## 4. Syllable rules

Fixed rules, no dictionary, no tuning. Words are the output of the existing loaders (`reference_texts.py`, `rem_lines.py` reading `joined`); a word without a vowel is one syllable.

- **Latin script and Greek:** a nucleus is a maximal run of vowel letters (hiatus is not split, which favours more syllable types and so favours the code). Between two nuclei one consonant opens the next syllable. Of two or more, the last one opens it; stop or `f` plus `l`/`r`, and `ch ph th qu`, stay together. Italian also keeps `s` plus consonant together.
  - Vowels: Latin `a e i o u y`; Italian the same with accented forms; Greek `α ε η ι ο υ ω`; Middle High German `a e i o u y` after removing combining marks, `ſ` read as `s`; Hawaiian `a e i o u`.
- **Vocalized Hebrew script:** a letter with a vowel point other than shva starts a syllable. Vav with shuruq or holam after an unpointed letter gives that letter its vowel. Letters without a vowel close the preceding syllable; at the start of a word they join the first one. Cantillation is removed, vowel points and dagesh are part of the syllable.

## 5. Sources

As continuous text (arm A), a source enters a manuscript part only if its token stream of that code is at least **twice** the part's size. The minimum was set after the check on synthetic text (section 13.3).

| Group | Sources |
|---|---|
| Latin | Caesar, Vergil, Gesta Romanorum, Macer Floridus |
| Italian | Dante, Boccaccio |
| Greek | Dioscorides |
| Hebrew and Aramaic, vocalized | WLC, Mishnah, Onkelos |
| Hawaiian | Bible |
| Middle High German | the 22 primary ReM manuscripts of `scribal_line_test` |

Excluded because the text is unvocalized and cannot be split by rule: Arabic, Judeo-Arabic, Mishneh Torah. If a vocalized file turns out to carry no vowel points, that source is dropped before freezing and the drop is recorded here.

## 6. Samples

Manuscript parts as in `page_repetition_test`:

| Part | Tokens | Pages |
|---|---|---|
| herbal / A | 7,896 | 95 |
| text only / B | 6,764 | 15 |
| biological / B | 6,262 | 19 |
| unlabelled / B | 5,045 | 11 |
| herbal / B | 3,456 | 32 |

Every sample is poured into the part's page and line layout (`pages.pour`).

- **Arm A, continuous text:** 20 windows per source and code, start positions evenly spaced over the source (they overlap where the source is short; minimum length in section 5).
- **Arm B, one chapter per page:** Dioscorides, Mishnah, Gesta, Macer; chapter boundaries and assignment as in `page_repetition_test`, in tokens of the code; 20 draws (seeds 0 to 19). A source enters a part if every page gets its own chapter.

A **combination** is one source, one code and one arm.

## 7. Measures

| Name | Definition | Taken from |
|---|---|---|
| `hapax` | types occurring once / types | `zipf_reference.zipf_stats` |
| `alpha` | Zipf α | the same function |
| `rep`, `line`, `page`, `near` | immediate repeats, line clustering, page vocabulary, nearness, each relative to chance | `page_repetition_test/pages.py` |

Descriptive only: types per token, syllables per word, distance profile.

## 8. Decision rules

**Met** (one measure, one part, one combination; band = minimum to maximum of its 20 samples):
- `rep`, `line`, `page`, `near`: the manuscript's delete-d jackknife interval over pages (20 % of pages, 200 draws, seed 7100 + part number) overlaps the band. If the jackknife is not usable by the rule of `page_repetition_test`, the point value must lie in the band.
- `hapax`, `alpha`: the manuscript point value lies in the band widened by 0.02 (`hapax`) and 0.04 (`alpha`). Both depend on sample size, so no jackknife. The margins are about twice or more the differences between the two manuscript halves in `section_generator_test` (0.004 and 0.018); they are lenient on purpose.

A combination **passes a part** if all six measures are met. It **passes** if it passes at least 4 of the 5 parts. A combination that does not enter all five parts needs 4 passes all the same.

**Out of reach** (per measure, over all S1 and S2 combinations together): in at least 4 parts the manuscript is outside the overall minimum to maximum by the same criteria.

| Verdict for the family S1 and S2 | Condition | Register |
|---|---|---|
| **fails** | at least one measure out of reach, and no S1 or S2 combination passes more than 1 part | against |
| **candidate** | at least one S1 or S2 combination passes | undecided |
| **mixed** | everything else | undecided |

**Meaningless controls, same rules:**
- Glyph Markov-2 chain per part (as null N2 of `page_repetition_test`), 100 seeds.
- For every combination that passes at least one part: a first-order chain over its own tokens, 100 seeds. If the chain passes the same parts, the pass comes from the token inventory and frequencies and says nothing about running language.

**What each outcome means, fixed in advance:**
- **fails:** one-to-one syllable tokens of these sources, with or without position forms, do not produce the manuscript's token statistics. It says nothing about homophonic or stateful syllable ciphers, other languages or unvocalized scripts.
- **candidate:** a lead, not a reading. A confirmation needs a new design on a source or measure not used here.
- No outcome shows that the manuscript carries or lacks meaning.

## 9. Prediction (before any measurement)

Informed by general knowledge that syllable inventories are far smaller than word vocabularies.

1. No S1 combination passes any part (confidence high).
2. `hapax` is out of reach for S1 (high).
3. S2 raises `hapax` over S1, but the manuscript stays above S2 in at least 4 parts (medium).
4. `rep` is out of reach (medium).
5. No W combination passes any part (medium).
6. The Markov-2 control passes no part (high).
7. Verdict: **fails** (medium to high).

The expected result is a clear failure. The value of the run is to settle an open family on record at low cost, not to find a reading.

## 10. Already seen

- Manuscript `rep`, `line`, `page`, `near` for all five parts, with word-level natural text (`page_repetition_test`).
- Word-level `hapax` and α of the manuscript and 13 natural texts (`equal_size_test`, `word_codebook_test`).
- Generator ablation of 2026-11-29 (α against hapax share on the manuscript halves).
- Raw lines of a few corpus files, to see whether they carry vowel points.
- While writing the code: word and syllable counts per source, chapter availability, dropped Hebrew words, the checks on synthetic text, and a run of the whole pipeline in which every corpus and the manuscript were replaced by made-up words.
- Not computed so far: any statistic of any real syllable stream; `hapax` and α of the five parts.

## 11. Limits

- The same manuscript data as in earlier tests; not independent.
- Rule-based syllables are rough, above all for Middle High German spelling and the Hebrew shva.
- A minimum-to-maximum band over 20 windows is lenient; requiring all six measures from one combination is strict. The out-of-reach condition guards against a failure caused by the joint rule alone.
- In the chapter arm, a source with few long chapters (Macer) gives similar draws and therefore a narrow band. The check on synthetic text does not cover this arm, so a single chapter combination may miss a true match.
- 33 sources, two codes, two arms: a single passing part can be chance. No correction for multiple comparisons.
- Only the listed languages.

## 12. Procedure

1. Review of this draft.
2. Code: `syllables.py`, `run_test.py`. Syllable rules checked on a hand-written word list per script.
3. Check of the decision rules on synthetic text only: a source must pass against its own held-out windows in at least 80 % of cases, and a source with another vocabulary size must fail. If not, the rules are changed here, before freezing.
4. Counted before freezing: tokens per source and chapter availability. No types, no measures.
5. Freeze: SHA-256 of code and inputs in a table here, `design.sha256`.
6. One run (`result.json` is the lock), then the report. Register entry and figures afterwards.

## 13. Record before freezing

Files: `syllables.py`, `run_test.py`, `synthetic_check.py`.

### 13.1 Details fixed while writing the code

- **Hebrew script:** shin and sin dots belong to the syllable; the points of a letter are put in a fixed order; meteg and rafe are removed like cantillation. A word-initial shuruq is a syllable of its own. A letter with shva does not take a following vav as its vowel. Words without any point (mostly ketiv forms) are dropped: WLC 1,092 of 284,635, Mishnah 269 of 186,870, Onkelos 40 of 80,988.
- **Latin script:** `qu ch ph th` are single consonants (not in Greek or Hawaiian). Middle High German combining marks stay part of the syllable.
- **Repetition measures:** written out in `run_test.py`, because `pages.primary` also computes the line-edge hapax enrichment, which fails on a sample without any hapax. Checked to be equal.
- **Token chain control:** trained on the whole token stream of the source (arm B: all chapters in order).

### 13.2 Counts (step 4, no types and no measures)

- All 33 continuous sources enter all five parts for S1 and S2. The shortest syllable stream is ReM M302 with 15,952 syllables, 2.02 times the largest part.
- For W, the minimum of section 5 keeps Macer and 15 ReM manuscripts out of one or more of the three largest parts: herbal / A (all 16), text only / B (M302, M329, M339, M405, M410, M506) and biological / B (M302).
- Chapter arm: Dioscorides, Mishnah and Gesta fit all parts. Macer fits all but herbal / A for S1 and S2, and only herbal / B for W.

### 13.3 Check on synthetic text (step 3)

Syllable rules: all hand-written words split as expected. Decision rules: all unit checks pass. Self-recognition over 100 replicates (vocabulary 1,500; stationary and drifting text):

| Source length / part size | Parts passed | Combinations passing 4 of 5 | Required |
|---|---|---|---|
| 1.2 (first run, before the minimum) | 0.70 to 0.71 | 0.56 to 0.57 | **missed** |
| 2 | 0.89 to 0.91 | 0.91 to 0.93 | met |
| 3 | 0.95 to 0.96 | 0.97 to 0.99 | met |
| 20 | 0.98 to 0.99 | 1.00 | met |

A source with 500 or 4,500 instead of 1,500 types passed no part.

With a short source the 20 windows overlap so much that the band is too narrow, and a true source is missed. The draft set no minimum beyond the part size. **Decided on 2026-11-29, after these synthetic results and before any measurement:** arm A requires twice the part size (section 5). No syllable combination is affected. The final run of `synthetic_check.py` checks 2, 3 and 20 and passes; the line for 1.2 comes from the first run.

## 14. Files and hashes

`DESIGN.md`, `design.sha256`, `syllables.py`, `run_test.py`, `synthetic_check.py`; after the run `result.json` and `syllable_code_befunde.md`. Reproduction: `VOYNICH_REPRO_OUT=<folder>` (see `word_order_paths.py`).

`run_test.py` checks this text against `design.sha256` and every input against the table below (SHA-256; for several files over their contents in path order). The table includes everything `page_repetition_test` pins.

| Input | SHA-256 |
|---|---|
| `pages.py` | `4685ad7f2a8507e50858040f2e3fe2a19f7e75621cc4d3ee55b680d6ed3b047f` |
| `page_repetition_test/run_test.py` | `6df0babe7774ae86187178175098e912c116d58c13a0f13ed4e7d885f7e424b5` |
| `measures.py` | `afc0c2202e8412e07789bd68e156ad7ffdf55f437bc32bf32dc097f1af3e436b` |
| `expect.py` | `1741461ebcf4dfe316714967d0cc0f596f715f589fc2c0a0e10c079b82319e63` |
| `copymodels.py` | `023ffd65d9e4732ff211f4e4e7bbc6ddc1f30fd9391b5f89152de75ed43957a0` |
| `naibbe_core.py` | `aa12a1cf5bf536d4838b4dd53b4961fb28da0c35bd1e2d16a4236d685ca3f61b` |
| `mech.py` | `48aa9b85f7de22c04b6f08ff2b512a6c08cf57807a3f7e2273a78a76ffd13ca4` |
| `metrics.py` | `294dd1ff7b9ffd24d7a04488dab1f69f0daa9a93a61841724ea9cdfff3c4927a` |
| `rem_lines.py` | `5f27ed124ddbffdd28f3dc1a4035a11885d33c1cc0b04c4b1328f8eef67f30fe` |
| `reference_texts.py` | `e2448b999e46387f4c9b9b50ee1c90284ccbebc58df3212de291db8c203e7e33` |
| `zipf_reference.py` | `644d5eaf2b29720d55295e37e4cb428921e551e0237439797f0b73a2e6404c04` |
| `word_order_paths.py` | `ebed3ec9bff70bf11f8f47a6f4902639b2a3d6aa32b2266049bbbb091072bc22` |
| `head_removal.py` | `0c5b1050bbb4f097dcf448aabaa6491f1fd94f49cf4eb50305072bb4577c04a9` |
| `stolfi.py` | `fe3aae2a9d27556e42c90f245dc4bc5d799732830f652ba2260d78ca4fb4f245` |
| `scribal_line_test/run_test.py` | `8462429af6b38596b9eb0477f9253ee0ccde50f34cba9049fd5de91dc0016b59` |
| `word_codebook_test/run_test.py` | `71ee1f03a97ba388a1e1c1c74bbdad1afe9e35a00c059ed7677847d2b3682fff` |
| `section_generator_test/run_test.py` | `071d5cdd119101420f27d96a341876e301cc8505f059bf13869c0c64fc4df91b` |
| `voynich_konsens.tsv` | `e6da9270d193bd46dc6c696427b66354599efb94cc08f9ba613cabb3aeb0142e` |
| `voynich_folio_meta.json` | `3630e11e29c2f6b1dab045b3e713df655dd0cae027ea3ac7d278cdb139eabd61` |
| `naibbe_tables.csv` | `4e7cfd54b7ec66515d39a51e11ec97e8e19b643b0b189124eebc3982e707dcec` |
| `naibbe design.json` | `a2a07257e2cc97becda9fcb93092067118900f320d62f77aac2359f5e74bfe6c` |
| `plaintext_latin_pliny` | `c90697d4148841ff266cdae8dedb0094cd62a8f9d9ded399bf0a6ad120ff7e4c` |
| `plaintext_hebrew_mishnah` | `30f099e232cc2d7fb605977a042f6dc55590dc0b16d0185c0fb5d47e8f7867f1` |
| `plaintext_italian_dante` | `fb78162b755d2f3a611fdbe9b71f0ed9008b238845f3c639360fa4473f5a0b4a` |
| `plaintext_hebrew_mishneh_torah` | `e33c8ab5c38de2df85162e8d847e3e05a4bb224ec0e666ea3acb381fd832cb99` |
| `corpus wlc` | `ff1926a42c1844b37da94fd73fb5f380b15172452c13bdeb3a68967b2dfb8383` |
| `corpus mishnah` | `ddfab8f50d8b684a2d1a1183515b26518c281bc0341f13de63b726ac4638b0ee` |
| `corpus mishnehTorah` | `65dc0c81106b2a393136bc5236e7c347f127ba9628b2c26847929a6a4e775172` |
| `corpus onkelos` | `40eafdb38f17e203075c401a633f4094fa57111f171e1378c2d98900cdbc1bd2` |
| `corpus arabic` | `7cd5618a5ee2c8a195fa552a46d46da333803671fe21227585981323ef371862` |
| `corpus judeoArabic` | `b3bbd5614265c7d1dba2627d06354a1d296853b3c85eeb79e6c15608a79c55cc` |
| `corpus dante` | `04214c6150619714fd1a8ef07760ab3f93a32a4bfe825e2b5fd7771ef7c7e69e` |
| `corpus boccaccio` | `8c7ebc9034fef058bcb8d1301923b7604a83e51526cce1785ce03535ff9035ff` |
| `corpus caesar` | `15ec3ef2a36352742ddb75d4f7da23a143899b6b60ee3a7ca3192d4917ca1568` |
| `corpus vergil` | `91a1882ad5c348c86120f5af374d38f2e35a18c044e077323ebb5aaa885dd09b` |
| `corpus gesta` | `765825a4533f08fe0eed9086aa5c4def4470bde517338a8d24db4825e1baeec9` |
| `corpus hawaiian` | `c0f7360a77f9714a490f930f7dff3566e7e40faa5830e249a43ccfbf6163ae1a` |
| `corpus greek` | `e2a2175c5ca1c1a2313c5816bc79c7fa1c9103766fcad193356d0c13ce6746bc` |
| `corpus macer` | `472ed4eb2c74a60b4e307cee61a58af612fe822d3fec861ad44d176a77cee5ff` |
| `corpus rem (22 files)` | `70770040b00898e02b5fb6c93585ac2d0339b3e8ee59023cac6a273d30d7c18d` |
| `syllables.py` | `1cae7de5792404b0ccb7e5f6ac146c2dacb5eb1ec5051bdf76c97c7701996166` |
| `run_test.py` | `45bcb46ea12a9974d1fd53119e8b17ac2fa6b0b7256ffe88bfff0bd9f5a69f33` |
