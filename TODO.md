# TODO

Open work, not started (decisions already taken are listed under "Decided"). Status of 2026-11-29 (version 9.23.0).

## Decided (2026-11-24)

- Register verdict: the word-order tests (eight so far) stay `undecided`. The label ("unterscheidet nicht") means the test does not distinguish the model from the controls, which fits them. No third verdict value.
- Archive page: the count now reads "X of N tests count against the model, the other ones do not distinguish it from the controls" instead of "leave it open".
- `section-replication` stays one register entry with two design hashes.
- `head-removal` stays unregistered; its register text states that no design file was frozen.

## Test packages (`scripts/hypothesis_tests/`)

Done 2026-11-24: paths replaced by `word_order_paths.py`, scripts and reports renamed (mapping table in the README), all 12 result files reproduced identically.

- [x] Section replication intervals: done 2026-11-24 as `section_replication_test/replication_intervals/` (new design, delete-d jackknife over folios). Cause confirmed: duplicate folios from resampling with replacement.
- [x] E1 and share4: done 2026-11-25 as `section_replication_test/replication_contrasts/` (differences instead of ratios, exact repeat-rate expectations, 100 shuffles). Intervals about half as wide; the 5-shuffle noise was a large part of the width. A larger stream is not available for A and hand 1 (96 % of their tokens already used). R2 and R3 keep their earlier grades.

## Next tests (from the reports)

- [ ] Remainder of the immediate repeats beyond the line vocabulary in Language A and hand 1 (hint from `replication_contrasts/`, 33 to 43 % of the excess, interval narrowly above 0): test echo or local copy against it, with the rule fixed beforehand. Same data, so only new text or a held-out split makes it independent.
- [x] Generator with line vocabulary, end-to-start transitions and section-dependent coupling: done 2026-11-26 as `section_generator_test/` (6 of 12 measures; section coupling halves the section error but hits only 2 of 4 cells).
- [x] Line-edge and paragraph-edge mechanism for the generator: done 2026-11-26 as `edge_generator_test/` (glyph layer 2 of 4 edge measures, separate source 1 of 4).
- [ ] An edge rule that hits all four values. The layer overshoots the line start and falls short at the line end; a hybrid (layer at paragraph start, separate source at the line end) was only thought of after seeing the result, so it needs another text or split to count as support.
- [ ] Zipf α of the generator is clearly too high (1.04 vs 0.98 on the held-out half); find which component causes it.
- [ ] Why does per-section coupling overshoot the herbal boundary information and undershoot the biological `y → q` share? Check smoothing weight and the A/B mix of the herbal pages.
- [ ] Multi-parameter, better-fitted line-order model (trained across lines, more data). The simple lift models close 36 to 44 % of the gap; more than half stays unexplained.
- [ ] Codes below word level (syllable or letter tokens) against the repeat measures. Naibbe as published is done (`page_repetition_test/`, 2026-11-28: it reaches immediate repeats, line clustering and page vocabulary in none of five parts). Syllable tokens under a one-to-one code: done 2026-11-29 as `syllable_code_test/` (fails: hapax share out of reach in all five parts, immediate repeats in four). Registered 2026-11-29 as `syllable-code` (two figures, both locales); OP16, OP18 and the changelog of 9.23.0 include it. Open: homophonic or stateful syllable codes and a cipher variant that keeps its table choice over several words (each needs its own design).
- [x] Natural text with scribal lines: found and fetched 2026-11-26 (ReM 2.1, Middle High German manuscripts, CC BY-SA 4.0; `scripts/zipf_validation/fetch_rem.py`, `rem_lines.py`). 25 prose manuscripts (about 12,900 to 22,000 words each) plus one medical text.
- [x] Control test on ReM: done 2026-11-26 as `scribal_line_test/`. Line-edge hapax enrichment is inside the prose range; immediate repeats and line clustering are far outside; the clustering is local, not bound to the line (post hoc).
- [x] What produces the local clustering: done 2026-11-26 as `local_repetition_test/`. Most of the excess is folio-level; a geometric copy (mean distance 8) hits 5 of 7 local measures; no model touches the word order.
- [x] Image against text, first test: done 2026-11-28 as `image_coupling_test/` (paint pattern of herbal pages against vocabulary; no link shown, detects links from about 5 to 10 % of the words).
- [x] Coded image variables, pilot and power check (2026-11-26): vocabulary changes approved and applied (AUDIT.md 3.3); `coded_coupling_power/` passes its gate (composite measure detects a 5 % link in every run).
- [x] Agreement check of the revised vocabulary on ten folios (2026-11-26, `audit_data/image_coding/agreement_2026-11-26/`): passed (91 % of codes, 15 variables at kappa 0.6 or more; `overpainting` 0.44). Same model twice, so agreement overstates reliability.
- [x] One coder of a different model on the same ten pages: done 2026-11-28 (Gemini, `audit_data/image_coding/agreement_2026-11-26/GATE_cross_model.md`): not passed (39 % and 41 % of codes agree; 80 % required).
- [ ] Full coding (about 4.4 million tokens for the remaining 112 sides as two AI runs) only if agreement between unlike readers is adequate, which it has not been shown to be; then the coupling test of track C with a design frozen before the codes are joined to the text.
- [ ] Image measures of shape (drawing outline without the script) as a second script-based image side; separate drawing from writing on the page.
- [ ] A test that can see page-specific words (names): for example labels and first words of the paragraphs against repeated plants (pharmaceutical pages show plant parts that may recur in the herbal).
- [ ] Why do folios (and sections) have a vocabulary of their own? The comparison with natural text at page size is done (`page_repetition_test/`, 2026-11-28: continuous text and chapter-per-page text reach it by the frozen rule). The cause is open.
- [x] Prose comparison of `line` with homogeneous manuscript parts: done 2026-11-28 as `page_repetition_test/` (reached by the frozen rule, but in two parts only by three formulaic Hebrew texts; immediate repeats stay out of reach of continuous text).
- [ ] Word-order information (G3, G4): no model of word copies, line vocabulary, coupling or edges reaches more than half. Needs a different kind of mechanism.
- [ ] Second comparison language for the scribal-line control (Latin or Old Norse manuscripts with line breaks), ideally 15th century and with paragraph starts marked; the line-start result is narrow and depends on how paragraph starts are counted.
- [ ] `y → q` in the other sections (cosmology, zodiac, stars) and for hands 3 to 5; 54 % of Language B has no section or only "text only" in the folio metadata.
- [ ] Is the head token linked to the illustration? Needs image features of the plants (see `audit_data/image_coding/`).
- [ ] Separate language class and hand (strong overlap of A and hand 1); needs pages with one factor changed.
- [ ] Correction for multiple comparisons across the post-hoc findings (none of the seven runs applies one).
- [x] `page_repetition_test/` registered on the validation page: done 2026-11-28 (register entry `page-repetition`, five figures, both locales); OP18 and the changelog of 9.22.0 include it.

## App

- [ ] Compare the live line-edge hapax rows (hapax check, `/api/hapax`) with the report values after the next consensus export; document differences caused by the different stream (all certain tokens vs. stream B).
- [x] Documentation of the line-edge fields and OP18: checked 2026-11-26. `llms.txt` and the system document build the open problems and the hapax tables from the data, so both were current. Updated: `/api/hapax` entry (description, example response) and the two descriptions of `hapax_name_test.py`. App and Python port compared: 57 values, identical.
- [x] Open problems split by scope: done 2026-11-26. System document: manuscript problems in Part A, section A7; chapter XIV holds only those of the archived model. Same split in the validation export and `llms.txt`. Checked on the dev server: every problem appears once, entry texts unchanged.
