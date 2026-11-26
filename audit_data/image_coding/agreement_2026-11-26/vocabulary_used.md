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
| `root_form` | `none_visible` · `single_simple` (one unbranched root) · `single_branched` (one root with branches) · `multiple_parallel` (several roots side by side) · `bulb_tuber` (rounded swelling) · `fibrous_tuft` (more than eight thin strands) · `figural` (root drawn with a head, limb or face-like outline) · `overpainted_unclear` · `unclear` |
| `root_color` | `none_visible` · `unpainted` · `green` · `red_brown` (reddish brown) · `yellow_tan` (pale ochre or tan wash) · `blue` · `mixed` · `overpainted_unclear` · `unclear` |
| `stem_count` | `none_visible` · `one` · `two` · `three_or_more` · `unclear` |
| `stem_branching` | `not_applicable` · `none` · `single_fork` (one fork into two) · `repeated` (more than one fork, or one split into three or more from one point) · `unclear` |
| `leaf_arrangement` | `basal_rosette` (leaves rising from root or ground level) · `one_point` (leaves meeting at one point above ground level) · `alternate` (leaves staggered along the stem, on both sides) · `one_sided` (leaves on one side of each stem only, at staggered heights) · `opposite` (pairs) · `whorled` (rings of three or more) · `mixed` · `unclear` |
| `leaf_shape` | `linear_narrow` · `lanceolate` · `ovate_elliptic` · `lobed_pinnate` · `palmate` · `heart_shaped` · `rounded` · `crescent_recurved` (broad curved blade with a curled tip) · `other` · `unclear` |
| `leaf_margin` | `smooth` · `toothed` · `deeply_lobed` · `unclear` |
| `leaf_count_class` | `1_3` · `4_8` · `9_20` · `over_20` · `unclear` |
| `leaf_color` | `unpainted` · `green` (includes blue-green and teal) · `brown_tan` · `red` · `mixed` · `other` · `unclear` |
| `flower_presence` | `none` · `flowers` (petals or an open corolla) · `fruit_or_seed_heads` (closed bodies without petals) · `both` · `unclear` |
| `flower_count_class` | `0` · `1` · `2_3` · `4_plus` · `unclear` |
| `flower_form` | `none` · `radial_open` · `tubular_bell` · `head_composite` (dense head of many separate small elements) · `closed_globe_capsule` (closed rounded or flask-shaped body without petals) · `spike_cluster` · `umbel` · `irregular` (any other drawn form) · `unclear` |
| `flower_color` | `none` · `unpainted` · `blue` · `red` · `yellow` · `white` · `purple` · `green` · `mixed` (two or more painted colours on the flower head) · `unclear` |
| `plant_height_fraction` | `under_50` · `50_80` · `over_80` · `unclear` |
| `overpainting` | `none` · `partial` · `extensive` · `unclear` |
| `extras` | list of `none` · `label` (word written next to a part) · `creature` · `plant_fragment` · `container` · `other` |

Rules for all variables:

- Not coded: show-through from the other side, holes in the parchment, drawings of neighbouring pages.
- Colour variables: unpainted areas never make a part `mixed`; two shades of one hue are one colour. The flower
  head includes its cup and sepals.
- `flower_count_class`, `flower_form` and `flower_color` describe flowers and fruit or seed heads alike.
- `root_form`: when several values fit, take the first that applies in this order: figural, bulb_tuber,
  fibrous_tuft, multiple_parallel, single_branched, single_simple.
- `stem_branching` counts forks of stalks that carry leaves or flower heads.
- `leaf_shape` and `leaf_margin`: when the leaves differ, code what most leaves show.
- `leaf_count_class`: every separately outlined colour area with its own edge counts as one leaf.
- `plant_height_fraction`: from the lowest root to the highest part, against the height of the parchment page or,
  on a fold-out, of the panel.
- `overpainting`: opaque paint that hides drawn lines. When the paint was added cannot be seen and is not judged.

