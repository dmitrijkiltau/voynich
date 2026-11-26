# Audit report: herbal image coding, agreement check on ten folios

- Track: A
- Auditor: two separate Claude Sonnet 5.5 (`claude-sonnet-5-5`) subagent runs, C1 and C2; comparison and report by the calling session (not a coder)
- Date: 2026-11-26
- Data version: Voynich consensus export · API 9.16.0 · 2026-11-15
- Blind to text: yes, with the limits under "Deviations"
- Scope: folios 6 to 15 of the coding order (AUDIT.md 3.5): f31v, f15r, f27v, f95r2, f29v, f53r, f19r, f36r, f28v, f40r (regular scope, not pilot)

## Question
Do two independent runs agree well enough, with the vocabulary changed after the pilot, to justify coding all herbal pages?

## Method
Pass condition written before the start (`GATE.md`). Each coder had a folder with only the ten page images, the vocabulary of AUDIT.md 3.2 and 3.3 without its change log (`vocabulary_used.md`) and `folio_crop.py`, run with `VOYNICH_BLIND=1`. f95r2 is the right panel of the fold-out `f094v_f095r.webp` (nine text lines, as in the transcription). Validation and comparison by `scripts/audit_tools/check_sheets.py`.

## Results
All 20 sheets are valid; both coders report `blind: confirmed`.

**Pass condition: met.** 146 of 160 codes agree (91 %; required 80 %). 15 variables reach kappa 0.6 or more (required 8).

| Variable | Agree | Kappa | Values used | Pages with a confidence-1 code |
|---|---|---|---|---|
| root_form | 9/10 | 0.84 | 3 | 4 |
| root_color | 10/10 | 1.00 | 4 | 3 |
| stem_count | 10/10 | 1.00 | 3 | 1 |
| stem_branching | 10/10 | 1.00 | 2 | 1 |
| leaf_arrangement | 8/10 | 0.74 | 6 | 2 |
| leaf_shape | 7/10 | 0.62 | 7 | 4 |
| leaf_margin | 10/10 | 1.00 | 3 | 2 |
| leaf_count_class | 10/10 | 1.00 | 4 | 0 |
| leaf_color | 10/10 | 1.00 | 2 | 0 |
| flower_presence | 9/10 | 0.82 | 3 | 0 |
| flower_count_class | 10/10 | 1.00 | 3 | 1 |
| flower_form | 9/10 | 0.83 | 5 | 2 |
| flower_color | 8/10 | 0.70 | 4 | 2 |
| plant_height_fraction | 10/10 | 1.00 | 2 | 1 |
| overpainting | 7/10 | 0.44 | 2 | 7 |
| extras | 9/10 | 0.63 | 3 | 0 |

Disagreements: root_form f29v; leaf_arrangement f95r2, f40r; leaf_shape f15r, f19r, f28v; flower_presence and flower_form f31v; flower_color f29v, f19r; overpainting f15r, f29v, f36r; extras f15r. `check_sheets.py` prints the values.

## Deviations from the plan
1. Both runs had the project instructions, a memory index, git status and commit titles loaded automatically; one status entry named an image-coding folder. None of it describes these pages, and both state they opened nothing outside their folder.
2. Isolation rests on instruction and on the coders' reports.
3. Same model twice. Both coders describe the same borderline cases as near coin flips and often resolved them the same way (for example f28v, a ring read as a flower head by both). Agreement between runs of one model overstates reliability. No human coder yet.

## Interpretation (labelled)
The revised vocabulary is usable: the three variables that failed in the pilot (flower_form, root_color, leaf_shape) now reach 0.62 to 1.00 here. These are different pages, so the comparison with the pilot is not controlled. `overpainting` is below 0.6 and rests mostly on confidence-1 codes. Agreement measures consistency, not correctness.

## Open vocabulary points (from the coder reports, not applied)
- Heads that differ on one page: no rule for form and colour (both).
- Overpainting cannot usually be verified (both); candidate rule: `partial` only where a drawn line runs into paint and disappears.
- Appendages on leaf tips (f15r) and compact scale-like masses (f31v) have no counting rule (both).
- Boundaries: stem against leaf stalk, hidden forks (both); `lanceolate` against `ovate_elliptic`, toothed against deeply lobed; grey-olive root colours (C1); precedence between `multiple_parallel` and `single_branched` (both name it).

## Cost
About 390,000 tokens (185,000 and 205,000), about 19,500 per sheet. The remaining 112 herbal sides, twice, would be about 4.4 million at that rate, plus adjudication.

## Limits
Ten pages; kappa is rough, and several variables used only two or three values. Nothing frozen. These sheets count towards the full coding only if the vocabulary stays as it is; a changed variable must be recoded (AUDIT.md 3.1.5).

## Files returned
`C1_batch02.yaml` (SHA-256 `a7cb95c866e551ab00a681e319bf7e0870bff6a68a685b140ad1ce1ad1776fd5`), `C2_batch02.yaml` (SHA-256 `eb3549186dd2d42636774e7b8a3b28a8832511a199387aea677182657bf92541`), `GATE.md`, `vocabulary_used.md`, `A_agreement_report.md`
