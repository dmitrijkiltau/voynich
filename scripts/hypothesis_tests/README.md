# Hypothesis tests — controlled tests of 28.10.2026

Scripts, frozen designs and reports of the tests behind the validation page's
**model comparison** (`model-comparison.data.js`, `TEST_REGISTER`). Each folder
is the test package as it was run; the German reports (`*_befunde.md`,
`*ergebnis*.md`, `DESIGN*.md`, `ERGEBNIS*.md`) are the original write-ups.

| Folder | `TEST_REGISTER` id | Question | Result |
|---|---|---|---|
| `encoding_test/` | `encoding` | Does Hebrew/Aramaic text, encoded into EVA with the project mapping, produce Voynich statistics? | No — H2 2.87–3.46 bit vs. 2.12 |
| `method_test_step1/` | `method-step1` | Does the reading pipeline read the manuscript better than texts without a Hebrew message? | No — Markov-2 ≈ Voynich, Naibbe close behind |
| `blind_coherence_test/` | `blind-coherence` | Do translated Voynich passages read as more coherent than translated controls? | No — pre-registered rule: closed |
| `naibbe_cipher_test/` (`frozen/`) | `naibbe-hebrew` | Does Hebrew plaintext in the same verbose cipher reproduce the manuscript better than Latin? | Equivalent |
| `naibbe_cipher_test/` (`frozen2/`) | `naibbe-genesis` | Is the small Hebrew lead on Zipf α and hapax share specific to Hebrew? | No / unclear |
| `reversible_code_test/` | `reversible-code` | Does a complete, uniquely decodable Hebrew→EVA code reproduce Voynich statistics better than the Naibbe control? | No — worse on 5 of 6 (H2 2.86 bit, positional binding 0.31, mean length 8.2) |
| `reversible_code_test_2/` | `reversible-code-2` | Does the same code with the model's documented prefixes and suffix (affix wins over letters at the word edge) reproduce Voynich statistics better than Naibbe? Designed after test 1. | No — worse on 5 of 6, absolute bound met on 1 of 6 (H2 2.95 bit, positional binding 0.30) |
| `mechanism_test/` | `mechanism-test` | Can a plaintext-free mechanism (copy-mutate, template, spelling variants), calibrated on Language A, predict hapax share and Zipf α on Language B better than Naibbe and Markov-2? | Undecided — all three equivalent to Naibbe; the A-trained Markov-2 chain hits α and hapax equally well |
| `equal_size_test/` | `equal-size` | Is the pair (hapax share, α) of the manuscript out of reach of natural language, Naibbe and Markov-2 when size and window type are the same for all texts? | Undecided: Dante, Greek and Judeo-Arabic match both values at 30,000 tokens; the manuscript's hapax share is above all 13 natural texts (0.68 vs. at most 0.65); Naibbe 0.43, Markov-2 0.72 |
| `language_split_test/` | `language-split` | Is the H2 and positional-binding difference between Language A and B still there when the subject is the same? | Undecided: inside herbal pages the H2 difference shrinks from 0.17 to 0.03 bit (p 0.35), positional binding from 0.08 to 0.04 (p 0.048); inside Language B the subject effect (herbal vs. biological, H2 0.31 bit) is larger than A vs. B; hand 1 vs. 2/5 stays inseparable from the class |
| `head_removal_test/` | `head-removal` | Do label and paragraph-start tokens explain the hapax excess over natural texts? Not pre-registered (no frozen design file). | No: removing them closes 0.3 % of the gap to 0.645; hapaxes are enriched at both line edges and rare mid-line, but the mid-line text alone stays above every natural text |
| `word_codebook_test/` | `word-codebook` | If every manuscript word were the code word of exactly one plaintext word, would word identity and word order fall inside the range of natural texts? | No: immediate repeats are above chance in the manuscript and below chance in all 13 natural texts; sub-word codes (syllables, letters) are not tested. The copy reading of the repeats was superseded by the copy-mechanism test |
| `copy_mechanism_test/` | `copy-mechanism` | Do echo or local-copy mechanisms, calibrated on the repeat rate, reproduce the word-order statistics? | No (0 of 5 measures): the repeats come from words recurring within a line (line shuffle gives 0.0108 vs. 0.0116); 55 to 62 % of the word-order information survives a line shuffle |
| `slot_dependency_test/` | `slot-dependency` | Is the remaining dependence between neighbouring words carried by the end of one word and the start of the next? | Yes: last unit to first unit has an excess of 0.18 bit over the line shuffle (also on rare words); the boundary to word-inside ratio (0.144) is in the natural range, Naibbe is at 0.006. The large `y → q` share is section-dependent (see `section_replication_test/`) |
| `line_order_model_test/` | `line-order-model` | Does a line vocabulary with slot transitions and word-pair weights generate the within-line word order? | No: the best variant closes 36 to 44 % of the gap to the line shuffle, more than half stays unexplained |
| `section_replication_test/` | `section-replication` | Do the findings hold for Language A and B and for hand 1 and 2, and is the `y → q` share a property of the language? (`replication_a_b/`, then `section_split/`) | Undecided: repeats, line vocabulary, slot dependence and the edge enrichment of hapaxes hold in all four subsets; the `y → q` share follows the section (biology 0.44, herbal 0.14 to 0.15 in both languages), not language or hand |
| `section_replication_test/replication_intervals/` | `replication-intervals` | Do the replication findings hold when the uncertainty is determined validly (delete-d jackknife over folios, no duplicate folios)? Follow-up of `replication_a_b/`, new design. | Undecided: repeats, word-order information and the line-edge hapax enrichment are backed by intervals in all four subsets; the share of the repeats made by the line shuffle (E1) only in Language B, the y → q share ≥ 0.20 only in B and hand 2 |
| `section_replication_test/replication_contrasts/` | `replication-contrasts` | Are the line-vocabulary part and the remainder of repeats and word order each backed when differences replace ratios? Designed after seeing the interval results, same data. | Undecided: line vocabulary makes repeats and part of the word order remains in all four subsets; the line part of the word order is weak in Language A. Hint: in A and hand 1 a remainder of the repeats beyond the line vocabulary (33 to 43 %) |
| `section_generator_test/` | `section-generator` | Does a generator without plaintext (word chain per section, line vocabulary, end-to-start coupling), fitted on half the folios, produce the six statistics and the word-order statistics of the other half, and does the coupling have to differ by section? | Undecided: 6 of 12 measures; repeats and boundary dependence yes, per-section coupling halves the section error (2 of 4 cells), Zipf α, the remaining word order (43 to 47 %) and the edge hapaxes not |
| `edge_generator_test/` | `edge-generator` | Does the hapax pile-up at paragraph and line edges arise from a one-glyph edge layer or from separate word sources per position, added to the generator? Designed after the generator test, same folios. | Undecided: neither hits all four edge measures (layer 2 of 4, separate source 1 of 4, both decisive hits narrow); mean error falls from 0.76 to 0.23 |
| `scribal_line_test/` | `scribal-lines` | Do handwritten prose texts with real line breaks (22 Middle High German manuscripts, ReM) also show the line-edge hapax enrichment and the within-line repetition? | Undecided: the edge enrichment is inside the prose range; immediate repeats and line clustering are far outside (above all texts); moving the line boundaries hardly changes the clustering (1.03), so it is local, not bound to the line (post-hoc power check) |
| `local_repetition_test/` | `local-repetition` | Does copying earlier words with a longer reach produce the local clustering over all distances, and the word order? Parameters on half the folios, checked on the other half. | Undecided: most of the excess sits at folio level (folio shuffle 2.1 times chance); a geometric copy (mean distance 8) hits 5 of 7 measures, none the word order. Post hoc: the `line` gap to prose of the scribal-line test partly comes from mixing sections and languages; immediate repeats stay far outside |
| `image_coupling_test/` | `image-coupling` | Do herbal pages with similarly painted drawings share more vocabulary, beyond language, hand, gathering, distance and length? Image measure by script from the photographs (paint on the parchment page); power checked on synthetic text first. | Undecided, no link shown: r −0.043 (p 0.16) over 3,580 page pairs; a planted link on 10 % of the words is detected in every run, on 5 % in 87 % |
| `page_repetition_test/` | `page-repetition` | Do continuous natural text, text with one chapter per page, or Naibbe ciphertext reach the immediate repeats, line clustering, page vocabulary and nearness of five homogeneous manuscript parts, at the same page and line layout? | Immediate repeats: continuous text in no part (max 0.77 vs 1.72–2.63), chapter text mixed. Naibbe: repeats, line and page in no part. Page, line, nearness reached by text, line and page strongly source-dependent (post hoc) |
| `syllable_code_test/` | `syllable-code` | Could each manuscript word be one syllable of a natural text under a one-to-one code (plain, or marked with its position in the word)? 33 texts, five manuscript parts, no codebook needed. | Fails: the hapax share is out of reach in all five parts and immediate repeats in four; no combination passes a single part. Homophonic or stateful syllable ciphers are not covered. Register verdict `undecided`: the field refers to the Hebrew reading model, which the test does not examine |
| `coded_coupling_power/` | (power check, not in the register) | How weak a link could the coupling test detect once the drawings are coded? Synthetic text and simulated codes. | Gate passed: composite of 10 variables detects a link on 5 % of the words in every run (false alarm 3 %); a link through one variable only: 87 % at 10 % coder error, 52 % at 25 %, 35 % at 40 % (post hoc) |

`validation_9.12.0_befunde.md` is the review of the entropy and Zipf checks
that led to these tests.

## Word-order packages of 2026-11-23/24

Packages `head_removal_test/`, `word_codebook_test/`, `copy_mechanism_test/`, `slot_dependency_test/`, `line_order_model_test/` and `section_replication_test/` (`replication_a_b/`, `section_split/`, `replication_intervals/`, `replication_contrasts/`). Each holds the frozen `DESIGN.md` with `design.sha256` (the hash of `DESIGN.md`; `head_removal_test/` has none, its design is the docstring of `head_removal.py`), the runner `run_test.py`, `result.json` and the German report `<package>_befunde.md`. The reports and designs call the runs "Weg 1" to "Weg 7" after the order they were made in:

| Report label | Package | Runner |
|---|---|---|
| Weg 1 | `head_removal_test/` | `head_removal.py` (stream builder, imported by all later runs), `explore_edges.py`, `edge_natural.py` |
| Weg 2 | `word_codebook_test/` | `run_test.py` |
| Weg 3 | `copy_mechanism_test/` | `run_test.py`, `posthoc_blocks.py`, `posthoc_edges.py` |
| Weg 4 | `slot_dependency_test/` | `run_test.py` (also loaded as a library), `posthoc_boundary.py` |
| Weg 5 | `line_order_model_test/` | `run_test.py` |
| Weg 6 | `section_replication_test/replication_a_b/` | `run_test.py`, `analyse6.py` |
| Weg 7 | `section_replication_test/section_split/` | `run_test.py`, `analyse7.py` |
| (none, designed 2026-11-24) | `section_replication_test/replication_intervals/` | `run_test.py` (loads `replication_a_b/run_test.py` as a library; all frozen point values must match) |
| (none, designed 2026-11-25) | `section_replication_test/replication_contrasts/` | `run_test.py` with `expect.py` (exact repeat-rate expectations, hash pinned in `DESIGN.md`) |
| (none, designed 2026-11-26) | `section_generator_test/` | `run_test.py` with `generator.py` (the model, hash pinned in `DESIGN.md`) |
| (none, designed 2026-11-26) | `edge_generator_test/` | `run_test.py` with `edges.py` on `section_generator_test/generator.py` (both hashes pinned; the control model must equal the generator result) |
| (none, designed 2026-11-26) | `scribal_line_test/` | `run_test.py` with `measures.py` and `scripts/zipf_validation/rem_lines.py` (code and corpus hashes pinned; needs `reference_corpora/rem/`), `posthoc_divided.py`, `posthoc_shift_power.py` |
| (none, designed 2026-11-26) | `local_repetition_test/` | `run_test.py` with `copymodels.py` (hash pinned), `posthoc_baselines.py` |
| (none, designed 2026-11-28) | `image_coupling_test/` | `image_features.py` with `page_frames.json` (needs Pillow and numpy and the page images), `power.py`, `freeze.py`, `run_test.py [--verify-only]` |
| (none, designed 2026-11-29) | `syllable_code_test/` | `run_test.py` with `syllables.py` (code, corpus and loader hashes pinned), `synthetic_check.py` (synthetic text only, about 30 minutes) |

**Reproduce.** Needs `workfiles/` (consensus export and folio metadata) and `reference_corpora/` (see `AGENTS.md`); all paths come from `word_order_paths.py`. Every measurement is meant to run once, so the scripts refuse to overwrite a result file. To reproduce, write elsewhere and compare:

```bash
cd scripts/hypothesis_tests/slot_dependency_test
VOYNICH_REPRO_OUT=/tmp/repro python3 -I run_test.py     # writes /tmp/repro/slot_dependency_test/result.json
```

Checks of 2026-11-24 and 2026-11-25: all 12 result files of the seven runs and their post-hoc and exploration files, and the results of `replication_intervals/`, `replication_contrasts/`, `section_generator_test/`, `edge_generator_test/`, `scribal_line_test/`, `local_repetition_test/` and `image_coupling_test/` (main results), reproduce identically (relative tolerance 1e-9) on the consensus export of API 9.16.0. `syllable_code_test/` was repeated byte-identically on 2026-11-29.

**What changed after import.** `imported_files_2026-11-24.sha256` lists SHA-256 hashes of the files as they were received (original names). Afterwards only these were edited: in the 14 scripts the absolute paths of the original session (`/mnt/project`, `/home/claude/...`) became `word_order_paths.py` calls, the result files are written through its lock, `run_weg*.py` became `run_test.py` and `weg1_head_removal.py` became `head_removal.py`; `head_removal.py` reads the first three fields of `hapax_name_test.load_corpus()` (it now returns four). In the reports only file names were changed. `DESIGN.md`, `design.sha256` and every result file are unchanged.

## Toolkit modules

The tests reuse `h1_h2()` (entropy toolkit) and `zipf_stats()` (Zipf toolkit).
`entkit/entropy_validation` and `zipfkit/zipf_validation` are symlinks to the
toolkits in `scripts/`, laid out the way `naibbe_cipher_test/metrics.py` and
the encoding test (`ENC_BASE`) expect them.

Test 2 ran with rebuilt copies of both functions (`naibbe_cipher_test/rekonstruiert/`),
because the originals were not available in that session. Checked against the
originals on 28.10.2026:

- `h1_h2()` — identical output (H1, H2, character and word counts) on all test sets.
- `zipf_stats()` — the rebuilt version fits ranks 1–1000 including types that occur
  once; the original stops at the first type with frequency 1. Both give the same α
  as long as at least 1,000 types occur twice or more. Every stored run of Test 1 and
  Test 2 has at least 2,960 such types (Voynich samples about 2,400), so all published
  values hold. Do not reuse the rebuilt `zipf_stats()` on small corpora.

## Integrity

`naibbe_cipher_test/frozen*/design.json` pins the SHA-256 of every plaintext, of
`metrics.py` and of `naibbe_core.py`; `design.sha256` pins the design itself.
`run_test.py` / `run_test2.py` refuse to run if any of them changed. Verify the
designs themselves with:

```bash
cd naibbe_cipher_test/frozen && sha256sum -c design.sha256 && cd ../frozen2 && sha256sum -c design.sha256
```

All design, plaintext, `metrics.py` and `naibbe_core.py` hashes were re-checked
after archiving here (28.10.2026): all match.

## Inputs not included

- Greshko's Naibbe repository (`naibbe_repo_dl/`: `naibbe_tables.csv`, Pliny and
  Dante sources) — https://github.com/greshko/naibbe-cipher. The frozen
  plaintexts are included, so only `naibbe_tables.csv` is needed to re-run the
  cipher (its hash is in `design.json` as `tables_sha256`).
- `wfreq.json` = `GET /api/lexicon/frequencies?type=words&limit=100000`,
  `lexraw.json` = `GET /api/lexicon?raw=true`, `lex.json` = `GET /api/lexicon`.
- Reference corpora — `reference_corpora/` at the repository root (git-ignored), fetched with the `fetch_*.py` scripts of `scripts/zipf_validation/` (commands in `AGENTS.md`). The equal-size test pins a hash of every corpus.
- The blind test's rating files (`bewertungen_rater1..3.csv`).

See `NOTICES.md` for the sources and licenses of the included plaintexts.
