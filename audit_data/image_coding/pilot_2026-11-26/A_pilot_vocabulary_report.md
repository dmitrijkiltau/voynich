# Audit report: herbal image coding, pilot of five folios

- Track: A
- Auditor: two separate Claude Sonnet 5.5 (`claude-sonnet-5-5`) subagent runs, C1 and C2; comparison and report by the calling session (not a coder)
- Date: 2026-11-26
- Data version: Voynich consensus export · API 9.16.0 · 2026-11-15
- Blind to text: yes, with the limits under "Deviations"
- Scope: the first five folios of the coding order (AUDIT.md 3.5): f29r, f5r, f11r, f46v, f90r1 (pilot folios, excluded from all tests)

## Question
Do two independent coders describe the same drawings the same way with the vocabulary of AUDIT.md 3.3, and where does the vocabulary fail?

## Method
Each coder had a folder with only the five page images, the instructions and vocabulary of AUDIT.md 3.2 and 3.3 (`vocabulary_used.md`) and `folio_crop.py`, and was told to open nothing else. f90r1 is the middle panel cut from the fold-out image `f089v2_f090r.webp` (identified by its nine text lines, which match the transcription). Validation and comparison by `scripts/audit_tools/check_sheets.py`.

## Results
All 10 sheets are valid; both coders report `blind: confirmed`. Agreement: **70 of 80 codes (88 %)**. Kappa on five sheets is not interpretable and is shown only for orientation.

| Variable | Agree | Kappa | Disagreements (C1 / C2) |
|---|---|---|---|
| root_form | 4/5 | 0.67 | f11r: multiple_parallel / single_branched |
| root_color | 3/5 | 0.38 | f46v: red_brown / mixed; f90r1: red_brown / unpainted |
| stem_count | 5/5 | 1.00 | |
| stem_branching | 5/5 | 1.00 | |
| leaf_arrangement | 4/5 | 0.72 | f29r: basal_rosette / unclear |
| leaf_shape | 3/5 | 0.50 | f5r: other / ovate_elliptic; f90r1: other / lobed_pinnate |
| leaf_margin | 5/5 | 1.00 | |
| leaf_count_class | 4/5 | 0.85 | f29r: 4_8 / 9_20 |
| leaf_color | 5/5 | 1.00 | |
| flower_presence | 5/5 | n/a | no variation |
| flower_count_class | 5/5 | 1.00 | |
| flower_form | 2/5 | 0.21 | f29r: head_composite / tubular_bell; f5r and f90r1: head_composite / irregular |
| flower_color | 5/5 | 1.00 | |
| plant_height_fraction | 5/5 | 1.00 | |
| overpainting | 5/5 | n/a | no variation |
| extras | 5/5 | n/a | no variation |

## Deviations from the plan
1. The maintainer was not present during coding (AUDIT.md 3.1.5 codes the pilot together). The joint review is the open step.
2. Both runs had the project instructions, a memory index, git status and recent commit titles loaded automatically. They describe the project and its text hypotheses, no page. Strictly blind runs should start outside the project, for example a plain chat with only the images and the vocabulary.
3. Both coders recognised the manuscript as a whole; both state they used no identification.
4. Isolation rests on instruction and on the coders' own reports; file access was not enforced.
5. Same model twice: errors are likely correlated, so agreement is probably higher than between independent readers. AUDIT.md recommends a human coder on at least 20 % of the folios.

## Interpretation (labelled)
Counting variables and colours of leaves and flowers agree well on these pages. `flower_form`, `root_color` and `leaf_shape` do not, and both coders independently point to missing values and undefined units. Several agreements were made with confidence 1 or 2 on cases both coders call borderline, so definitions matter beyond the ten disagreements.

## Proposed vocabulary changes

**Decision (2026-11-26):** the maintainer approved all fifteen; they are applied in `scripts/AUDIT.md` 3.3 (see its change log), `folio_crop.py` and `check_sheets.py`. The text below is the proposal as made. The sheets of this pilot were coded with the earlier vocabulary (`vocabulary_used.md`).

Consolidated from both coder reports. "Both" marks points raised by both coders.

| No. | Variable | Proposal | Raised by |
|---|---|---|---|
| 1 | flower_presence | Rule: petals or an open corolla = `flowers`; a closed body without petals = `fruit_or_seed_heads` | both |
| 2 | flower_form | Add `closed_globe_capsule`; `head_composite` only for a head of many separate small elements; `irregular` for everything else drawn | both |
| 3 | flower_color, root_color, leaf_color | Unpainted areas never make `mixed`; two shades of one hue are one colour; say that cups and sepals belong to the flower head | both |
| 4 | root_color | Add `yellow_tan` (pale ochre and brown washes) | both |
| 5 | leaf_color | Merge `blue_green` into `green` (no boundary can be stated from the images) | both |
| 6 | leaf_shape | Mixed shapes: code the shape of most leaves; add `crescent_recurved` | both |
| 7 | leaf_count_class | Unit: each separately outlined colour area with its own edge is one leaf | both |
| 8 | leaf_arrangement | `basal_rosette` only at root or ground level; add `one_point` (leaves meeting at one point above it) | both |
| 9 | root_form | Priority when several fit: `figural`, `bulb_tuber`, `fibrous_tuft` (more than 8 thin strands), `multiple_parallel`, `single_branched`, `single_simple` | both |
| 10 | stem_branching | Count forks of stalks that carry leaves or flower heads; one split into three or more from one point = `repeated` | both |
| 11 | overpainting | Define as "opaque paint that hides drawn lines" (age cannot be seen) | both |
| 12 | plant_height_fraction | Lowest root to highest part, against the height of the parchment page or panel | both |
| 13 | all | Show-through, holes and drawings of neighbouring pages are not coded | both |
| 14 | variables without `unclear` | Add `unclear` | C1 |
| 15 | tool | `folio_crop.py`: require `--out` in blind runs (default writes outside the coder folder) | C1 |

After the changes the vocabulary needs a change-log entry (AUDIT.md 3.1.5) and a check on new folios: the five pilot folios shaped the rules and cannot test them.

## Cost
This pilot used about 300,000 tokens (153,000 and 146,000), about 30,000 per sheet. The full herbal scope (122 non-pilot sides, twice) would be about 7 million tokens at that rate, plus adjudication.

## Limits
Five folios, one model, no human coder; nothing frozen; no test input.

## Files returned
`C1_batch01.yaml` (SHA-256 `02612ab46677fa7450e308cc3671d1fbea6a2e0e27236b73d4ad5ccf008f2a9a`), `C2_batch01.yaml` (SHA-256 `24ad1ea2503f40006f52c5bf23c2afdf0e5a9ffb3e851e430d832e0deee69ac9`), `vocabulary_used.md`, `A_pilot_vocabulary_report.md`

Page images: [f29r](../../../voynich-svelte/static/folios/images/f029r.webp), [f5r](../../../voynich-svelte/static/folios/images/f005r.webp), [f11r](../../../voynich-svelte/static/folios/images/f011r.webp), [f46v](../../../voynich-svelte/static/folios/images/f046v.webp), [f90r1 (middle panel)](../../../voynich-svelte/static/folios/images/f089v2_f090r.webp)
