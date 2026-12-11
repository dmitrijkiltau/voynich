# Hypothesis tests

Scripts, frozen designs and German reports of the controlled tests. Each folder is the test package as it was run. Questions, results and limits are in `TEST_REGISTER` (labels in `model-comparison.content.js`, validation page `?check=tests`) and in the package's report (`*_befunde.md`, `*ergebnis*.md`, `ERGEBNIS*.md`).

## Packages

| Folder | Register id | Report label | Runner and requirements |
|---|---|---|---|
| `encoding_test/` | `encoding` | | `run_encoded.py` and others, see its README |
| `method_test_step1/` | `method-step1` | | `run_step1.py` |
| `blind_coherence_test/` | `blind-coherence` | | `build_blind.py`, `analyse.py`, see its README |
| `naibbe_cipher_test/` | `naibbe-hebrew` (`frozen/`), `naibbe-genesis` (`frozen2/`) | | `run_test.py`, `run_test2.py` |
| `reversible_code_test/` | `reversible-code` | | `run_test.py` |
| `reversible_code_test_2/` | `reversible-code-2` | | `run_test.py` |
| `mechanism_test/` | `mechanism-test` | | `run_test.py` |
| `equal_size_test/` | `equal-size` | | `run_test.py` (pins a hash of every corpus) |
| `language_split_test/` | `language-split` | | `run_test.py`, `hand_power_check.py` |
| `head_removal_test/` | `head-removal` | Weg 1 | `head_removal.py` (stream builder, imported by all later runs), `explore_edges.py`, `edge_natural.py` |
| `word_codebook_test/` | `word-codebook` | Weg 2 | `run_test.py` |
| `copy_mechanism_test/` | `copy-mechanism` | Weg 3 | `run_test.py`, `posthoc_blocks.py`, `posthoc_edges.py` |
| `slot_dependency_test/` | `slot-dependency` | Weg 4 | `run_test.py` (also loaded as a library), `posthoc_boundary.py` |
| `line_order_model_test/` | `line-order-model` | Weg 5 | `run_test.py` |
| `section_replication_test/replication_a_b/` | `section-replication` | Weg 6 | `run_test.py`, `analyse6.py` |
| `section_replication_test/section_split/` | `section-replication` | Weg 7 | `run_test.py`, `analyse7.py` |
| `section_replication_test/replication_intervals/` | `replication-intervals` | | `run_test.py` (loads `replication_a_b/run_test.py` as a library; all frozen point values must match) |
| `section_replication_test/replication_contrasts/` | `replication-contrasts` | | `run_test.py` with `expect.py` |
| `section_generator_test/` | `section-generator` | | `run_test.py` with `generator.py` |
| `edge_generator_test/` | `edge-generator` | | `run_test.py` with `edges.py` on `section_generator_test/generator.py` (the control model must equal the generator result) |
| `scribal_line_test/` | `scribal-lines` | | `run_test.py` with `measures.py` and `scripts/zipf_validation/rem_lines.py` (needs `reference_corpora/rem/`), `posthoc_divided.py`, `posthoc_shift_power.py` |
| `local_repetition_test/` | `local-repetition` | | `run_test.py` with `copymodels.py`, `posthoc_baselines.py` |
| `image_coupling_test/` | `image-coupling` | | `image_features.py` with `page_frames.json` (needs Pillow, numpy and the page images), `power.py`, `freeze.py`, `run_test.py [--verify-only]` |
| `page_repetition_test/` | `page-repetition` | | `run_test.py` with `pages.py`, `synthetic_check.py`, `posthoc_sources.py` |
| `syllable_code_test/` | `syllable-code` | | `run_test.py` with `syllables.py`, `synthetic_check.py` (synthetic text only, about 30 minutes) |
| `label_randtest/` | none (corpus property, finding in `OP-A`) | | `lr_*.py`, run from this folder: `lr_run.py --verify-only`, `lr_gate.py`, `lr_run.py`; reads only `frozen/snapshot.json` (API 9.25.1 export), needs numpy |
| `coded_coupling_power/` | none (power check, result in `GATE.md`) | | `power.py`, `posthoc_error.py` |

`validation_9.12.0_befunde.md` is the review of the entropy and Zipf checks that led to these tests.

## Reproduce (word-order packages and later)

Needs `workfiles/` (consensus export and folio metadata) and `reference_corpora/` (see `AGENTS.md`); all paths come from `word_order_paths.py`. Every measurement runs once, so the scripts refuse to overwrite a result file. Write elsewhere and compare:

```bash
cd scripts/hypothesis_tests/slot_dependency_test
VOYNICH_REPRO_OUT=/tmp/repro python3 -I run_test.py     # writes /tmp/repro/slot_dependency_test/result.json
```

| Checked | Reproduced identically (relative tolerance 1e-9, consensus export of API 9.16.0) |
|---|---|
| 2026-11-24 and -25 | all 12 result files of Weg 1 to 7 including post-hoc and exploration files; `replication_intervals/`, `replication_contrasts/` |
| after their runs | `section_generator_test/`, `edge_generator_test/`, `scribal_line_test/`, `local_repetition_test/`, `image_coupling_test/` (main results) |
| 2026-11-29 | `syllable_code_test/`, byte-identical |

## Integrity

- Packages with `design.sha256` pin `DESIGN.md`; some designs also pin code and corpus hashes, and the runner aborts if one differs. `head_removal_test/` has no design file: its design is the docstring of `head_removal.py`.
- `naibbe_cipher_test/frozen*/design.json` pins every plaintext, `metrics.py` and `naibbe_core.py`; all matched after archiving (2026-10-28). Check the designs with `cd naibbe_cipher_test/frozen && sha256sum -c design.sha256 && cd ../frozen2 && sha256sum -c design.sha256`.
- `imported_files_2026-11-24.sha256` lists the files as received (original names). Edited afterwards: in 14 scripts the absolute session paths became `word_order_paths.py` calls and results are written through its lock; `run_weg*.py` became `run_test.py`, `weg1_head_removal.py` became `head_removal.py`; `head_removal.py` reads the first three fields of `hapax_name_test.load_corpus()` (it now returns four). Reports: file names only. `DESIGN.md`, `design.sha256` and result files are unchanged.

## Toolkit modules

The tests reuse `h1_h2()` (entropy toolkit) and `zipf_stats()` (Zipf toolkit). `entkit/entropy_validation` and `zipfkit/zipf_validation` are symlinks to the toolkits in `scripts/`, laid out as `naibbe_cipher_test/metrics.py` and the encoding test (`ENC_BASE`) expect them.

Test 2 ran with rebuilt copies of both functions (`naibbe_cipher_test/rekonstruiert/`), checked against the originals on 2026-10-28:

- `h1_h2()`: identical output on all test sets.
- `zipf_stats()`: the rebuilt version also fits types that occur once, the original stops at the first. Both give the same α if at least 1,000 types occur twice or more; every stored run of Test 1 and 2 has at least 2,960 (Voynich samples about 2,400). **Do not reuse the rebuilt `zipf_stats()` on small corpora.**

## Inputs not included

- Greshko's Naibbe repository, https://github.com/greshko/naibbe-cipher (`naibbe_repo_dl/`). Only `naibbe_tables.csv` is needed to rerun the cipher; the plaintexts are included, the table's hash is `tables_sha256` in `design.json`.
- `wfreq.json` = `GET /api/lexicon/frequencies?type=words&limit=100000`, `lexraw.json` = `GET /api/lexicon?raw=true`, `lex.json` = `GET /api/lexicon`.
- Reference corpora: `reference_corpora/` at the repository root (git-ignored), commands in `AGENTS.md`.
- The blind test's rating files (`bewertungen_rater1..3.csv`).

Sources and licenses of the included plaintexts: `NOTICES.md`.
