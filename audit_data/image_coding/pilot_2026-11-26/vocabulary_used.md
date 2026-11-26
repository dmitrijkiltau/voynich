# Coding instructions: drawings of herbal pages

You describe what is drawn, in a closed vocabulary. You do not read, transcribe or interpret the writing on
the page, and you do not identify plants.

## Procedure per page
1. View the whole page, then each plant part (root, stem, leaves, flowers or fruits) in a detail crop.
2. Code each variable from its detail view.
3. Describe what is drawn, not what the plant "is". Undecidable from the image: `unclear`, never a guess.
   Use only listed values.
4. State `blind: confirmed`. If a transcription, a plant identification or a description of the page by
   somebody else came into view, write `blind: broken` and say in `notes` what you saw.

### 3.2 Sheet and batch template

A sheet describes one folio side. A **batch file** holds up to 10 sheets as YAML documents separated by `---`,
named `<coder>_batch<nn>.yaml` (`C1_batch01.yaml`, `C2_batch01.yaml`, `ADJ_batch01.yaml`):

```yaml
folio: f2r
coder: C1
module: herbal
blind: confirmed
data_version: <header of voynich_konsens.tsv>
date: <YYYY-MM-DD>
codes:
  root_form: {value: "single_branched", confidence: 3}
  root_color: {value: "red_brown", confidence: 2}
  stem_count: {value: "two", confidence: 3}
  stem_branching: {value: "single_fork", confidence: 3}
  leaf_arrangement: {value: "alternate", confidence: 2}
  leaf_shape: {value: "lanceolate", confidence: 3}
  leaf_margin: {value: "smooth", confidence: 2}
  leaf_count_class: {value: "4_8", confidence: 3}
  leaf_color: {value: "green", confidence: 3}
  flower_presence: {value: "flowers", confidence: 3}
  flower_count_class: {value: "2_3", confidence: 3}
  flower_form: {value: "head_composite", confidence: 2}
  flower_color: {value: "blue", confidence: 3}
  plant_height_fraction: {value: "over_80", confidence: 3}
  overpainting: {value: "partial", confidence: 2}
  extras: {value: ["none"], confidence: 3}
notes: Root partly overpainted; second branch cut by the page edge.
---
folio: <next folio>
...
```

The values above only show the syntax; they are not a reading of any folio. **Every `value` is a double-quoted
string** (every element inside the `extras` list too): YAML parsers read unquoted `1_3`, `4_8`, `9_20`, `2_3`,
`50_80` as the integers 13, 48, 920, 23, 5080 and `0`, `1` as integers, which silently corrupts the sheet. Scripts
(validation, kappa) read values as strings and reject a sheet with an unquoted digit value.

Use the folio id exactly as in `voynich_folio_meta.json`. `confidence`: 3 = clear, 2 = probable, 1 = marginal. `notes` is optional, English,
a plain description of the image: no identification, no interpretation. Keys outside the template and values
outside the vocabulary invalidate the sheet.

### 3.3 Vocabulary, module `herbal`

Describe what is drawn, not what the plant "is". Botanical terms name drawn shapes only.

| Variable | Values (definition) |
|---|---|
| `root_form` | `none_visible` · `single_simple` (one unbranched root) · `single_branched` (one root with branches) · `multiple_parallel` (several roots side by side) · `bulb_tuber` (rounded swelling) · `fibrous_tuft` (many thin roots) · `figural` (root drawn with a head, limb or face-like outline) · `overpainted_unclear` |
| `root_color` | `none_visible` · `unpainted` · `green` · `red_brown` · `blue` · `mixed` · `overpainted_unclear` |
| `stem_count` | `none_visible` · `one` · `two` · `three_or_more` |
| `stem_branching` | `not_applicable` · `none` · `single_fork` · `repeated` |
| `leaf_arrangement` | `basal_rosette` · `alternate` (leaves staggered along the stem, on both sides) · `one_sided` (leaves on one side of each stem only, at staggered heights) · `opposite` (pairs) · `whorled` (rings of three or more) · `mixed` · `unclear` |
| `leaf_shape` | `linear_narrow` · `lanceolate` · `ovate_elliptic` · `lobed_pinnate` · `palmate` · `heart_shaped` · `rounded` · `other` · `unclear` |
| `leaf_margin` | `smooth` · `toothed` · `deeply_lobed` · `unclear` |
| `leaf_count_class` | `1_3` · `4_8` · `9_20` · `over_20` (count the clearly separate drawn leaves) |
| `leaf_color` | `unpainted` · `green` · `blue_green` · `brown_tan` · `red` · `mixed` · `other` |
| `flower_presence` | `none` · `flowers` · `fruit_or_seed_heads` · `both` |
| `flower_count_class` | `0` · `1` · `2_3` · `4_plus` |
| `flower_form` | `none` · `radial_open` · `tubular_bell` · `head_composite` (dense head with many small elements) · `spike_cluster` · `umbel` · `irregular` · `unclear` |
| `flower_color` | `none` · `unpainted` · `blue` · `red` · `yellow` · `white` · `purple` · `green` · `mixed` (two or more painted colours on the flower head; unpainted petals do not count as a colour) |
| `plant_height_fraction` | `under_50` · `50_80` · `over_80` (plant height as a fraction of the page height) |
| `overpainting` | `none` · `partial` · `extensive` (heavy dark paint over the lines, later than the drawing) |
| `extras` | list of `none` · `label` (word written next to a part) · `creature` · `plant_fragment` · `container` · `other` |

