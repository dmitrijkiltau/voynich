# Audit report: f46r and f46v image coding

- Track: A
- Auditor: Claude Sonnet 5.5 (claude-sonnet-5-5), run C1, this conversation only
- Date: 2026-11-15
- Data version: Voynich consensus export · API 9.16.0 · 2026-11-15
- Blind to text: **no** (`blind: broken`, see Deviations)
- Scope: f46r, f46v (n = 2 folio sides, module `herbal`). Both are in the coding order of AUDIT.md 3.5: f46v is position 4 (pilot folio), f46r is position 53 (regular scope).

## Question

What is drawn on f46r and f46v, in the closed vocabulary of AUDIT.md 3.3?

## Method

- Whole page viewed first, then each plant part (flower heads, stems and leaves, roots) in a detail crop made with `folio_crop.py` (grid overview plus 3 crops per page, `--box`, `--sharpen`).
- One run (`C1`). Sheets validated against the vocabulary and template with a script (`validate_sheets.py`): 2 of 2 valid.
- No species identification made. Petersen reference, lexicon, model snapshot and part B of the system document not opened.

## Results

Source for the data version: consensus file header, export date 2026-11-15. Cells: value (confidence).

| Variable | f46r | f46v |
|---|---|---|
| root_form | fibrous_tuft (2) | fibrous_tuft (3) |
| root_color | mixed (2) | mixed (2) |
| stem_count | three_or_more (3) | one (2) |
| stem_branching | single_fork (2) | repeated (3) |
| leaf_arrangement | alternate (1) | opposite (2) |
| leaf_shape | other (2) | ovate_elliptic (2) |
| leaf_margin | smooth (3) | toothed (3) |
| leaf_count_class | 9_20 (2) | 1_3 (2) |
| leaf_color | green (3) | green (3) |
| flower_presence | flowers (3) | flowers (3) |
| flower_count_class | 4_plus (3) | 4_plus (3) |
| flower_form | head_composite (2) | head_composite (3) |
| flower_color | mixed (2) | mixed (2) |
| plant_height_fraction | 50_80 (2) | 50_80 (2) |
| overpainting | none (2) | none (2) |
| extras | [none] (3) | [none] (3) |

Complete sheets: `C1_batch01.yaml`, SHA-256 `a09bc24e3d37620bc4a21fbccf34c7feba0a74765c7e75a32e1df7528461b932` (file hash only, not a freeze).

Descriptive check, no inference: median hue of green leaf pixels is 146° to 151° on both pages (f46r n = 85,301 and 76,912 pixels; f46v n = 126,307 and 137,316 pixels in four sampled leaf regions). Used only to code `green` rather than `blue_green` on both.

Kappa, null bounds, controls: not applicable to a single coding run.

## Deviations from the plan

1. **`blind: broken`.** Before coding, the two attached folio JSON files were displayed to me. They contain the EVA transcription of all transcriber layers for f46r and f46v plus `subject`, `languageClass`, `writerHand` and a `colors` list (f46r: tan, green; f46v: green, blue, red, tan). I also read `voynich_folio_meta.json` (same metadata for all folios) and the first locus line of the consensus file (f1r, unrelated). No archived-model file and no folio identification was opened. The sheets are therefore not valid test input (AUDIT.md 3.1.1); they are a reference run.
2. **One run only.** No `C2`, no `ADJ`, no kappa, nothing frozen. Valid sheets need `C1` and `C2` in separate conversations, with only the images attached.
3. **f46v is a pilot folio** (3.1.5): its sheet is a proposal to be coded together with the maintainer and is excluded from all tests.
4. **Tool handling.** Project documents are not on disk, so `folio_crop.py` was written to disk from the project text unchanged and run with the image paths directly. It worked. The images are `.webp` with generic file names, so the folio id could not be resolved from the name.
5. **Pixel hue check** (Results) goes beyond viewing; it only decided `green` against `blue_green`.

## Limits

- f46r `leaf_count_class`: counted per leaf stalk (about 15 to 16 units). Every leaf body carries two long tips; counted per tip the class would be `over_20`.
- f46r `leaf_arrangement`: all leaves of all three stems sit on the right side only. `alternate` fits the definition only partly (confidence 1).
- f46v `stem_count`: the stem is drawn as a double outline below the first fork; one main stem assumed.
- `plant_height_fraction`: read from the grid views, about 58 % (f46r) and 77 % (f46v) of the page height; f46v lies near the 80 % limit.
- `flower_color`: both pages are `mixed` (f46r green base and yellow disc; f46v blue base and yellow disc), so the variable does not separate these two folios.

## Schema changes required (AUDIT.md)

1. **Section 3.2 and 3.3:** YAML parsers read unquoted `1_3`, `4_8`, `9_20`, `2_3`, `50_80` as the integers 13, 48, 920, 23, 5080 (confirmed with PyYAML: 4 of the 32 coded values of this batch were silently corrupted); `0` and `1` become integers too. Change: require double quotes around every `value` string and write the example as `leaf_count_class: {value: "4_8", confidence: 3}`. The kappa script must read values as strings.
2. **Section 1 (Attached to the conversation) and 3.1.1:** state that for track A only the page images are attached. The per-folio JSON files (transcription and `colors`) are shown to the model on upload and break the blind; no track needs them, because B to E read `voynich_konsens.tsv` and `voynich_folio_meta.json` from the project. Also list `.webp` as accepted image format and state that the folio id is given in the message when the file name lacks it.
3. **Section 3.3, `leaf_arrangement`:** add a value `one_sided` (leaves on one side of each stem only, at staggered heights), seen on all three stems of f46r. Change before the vocabulary freeze (3.1.5), then recode that variable.
4. **Section 3.3, `flower_color`:** define `mixed` (two or more painted colours on the flower head; unpainted petals not counted), otherwise it is applied by judgement.

## Files returned

- `C1_batch01.yaml`
- `A_f46_pilot_report.md`
