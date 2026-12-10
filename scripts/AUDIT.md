# AUDIT.md

Procedure for auditing folios and testing claims about the Voynich Manuscript. One audit = one track (section 2)
= one deliverable (section 8). Tracks are never mixed, so observation, measurement and interpretation stay
separable.

---

## 0. Rules

1. **The data is complete.** The manuscript (EVA transcription in several transcriber layers, page images,
   codicology) is all there is: about 38,500 tokens, 250 folio sides. State `n` in every result; do not
   extrapolate.
2. **No model is assumed.** No Hebrew readings, lexicon entries, glosses or translations. Candidate models
   (verbose ciphers, Hebrew reading, meaningless generators) are compared by the same statistics against the
   same controls. The Hebrew reading model is archived; do not continue it.
3. **Observation before interpretation.** Interpretation goes in its own labelled section, never into a coded
   field.
4. **Image and text stay independent.** Image coding is blind to the text: no EVA, no transcription, no
   botanical identification, none of the archived-model files of section 1. Text measures are computed by
   script without the image coding. Earlier folio descriptions and identifications (including the Petersen
   reference) were made with the text and the Hebrew model in view; they are not independent evidence and are
   never coding input or test variables.
5. **Closed vocabularies.** Use only listed values. Undecidable from the image: `unclear`, never a guess. Omit a
   variable only if its module does not apply. No placeholders (`.`, `?`, `n/a`, empty values).
6. **Controls and null bounds.** Every number is reported next to its controls (label shuffle over folios,
   Markov-2 text with the same line structure) and the 95 % bound of its null. A result that does not separate
   from the controls is a description, not evidence.
7. **Confounds.** Language class (A/B), scribe hand, subject and quire are entangled. Tests of 2026-11-15: the
   A/B difference in H2 (2.12 against 1.95 bit) mostly follows the subject (inside the herbal pages it shrinks
   to 0.03 bit, p 0.35); inside herbal, A is hand 1 and B is hand 2 or 5, so class and hand cannot be separated
   there, and a hand contrast at about 600 tokens has a chance bound of 0.12 to 0.22 bit, far above the
   residual. Every cross-folio comparison states what it holds fixed (stratify or permute inside strata) and
   what it cannot.
8. **Design before run.** Write the design (5.1), hash it, run once. Run the null alone first; do not register a
   test whose chance bound exceeds the effect it could detect. Smoke runs use tiny sizes and print no values per
   stratum; any values seen are disclosed in the design.
9. **App text** (pasted by the maintainer): German source plus English version, short, no script or file names,
   no ` — ` as separator.

---

## 1. Materials

**Project knowledge** (for code: `/mnt/project`)

| File | Content | Use |
|---|---|---|
| `voynich_corpus.tsv`, `voynich_corpus.manifest.json` | the corpus base (spec `CORPUS.md`): one line per locus with class (`text`, `label`, `circle`, `radial`), role, paragraph and consensus tokens `word[?][:agreed/total][!][-\|=][{plant}]`: `?` uncertain, `!` not citable, `-` segment end, `=` paragraph end, `{plant}` plant marker. The header gives data version and export date. Read it with `corpus.py` (`corpus.load('text')`), never with a parser of your own | text measures, folio order |
| `voynich_layers_*.tsv` | raw EVA lines of all transcriber layers, `folio.locus;siglen<TAB>line` | transcription noise |
| `voynich_folios.json` | per folio: `languageClass`, `writerHand`, `subject`, `quire`, `bifolio`, `colors`, `scanUrl` | strata, confounds; read only |
| `reference_corpora.tar.gz` | natural-language reference texts (Hebrew, Aramaic, Arabic, Italian, Latin, Greek, Hawaiian) and a Naibbe ciphertext | tracks C and D |
| `voynich_lexicon.json`, `voynich_model_snapshot_*.json`, `voynich_petersenref.html`, the archive system document (`archive/system.md`), the `archive` object of the folio data | **archived Hebrew reading model and plant identifications** | never evidence; not opened in track A; elsewhere only to check a claim someone cites |

`voynich-entzifferungssystem-*.md` (model-independent) describes the state of the project and the open
problems and may be read in tracks B to E.

**Attached to the conversation** (for code: `/mnt/user-data/uploads`)

| File | Content | Use |
|---|---|---|
| `fXXX.jpg`, `.png` or `.webp` | page images of the folios to code. **Track A: attach only the images**, never the per-folio JSON files (they carry the transcription and `colors`, and the model sees them on upload). If the file name lacks the folio id, the id is given in the message | track A. Fallback: `scanUrl` (Yale IIIF; crop by replacing the first `full` with a region, e.g. `pct:25,25,50,50`) |
| audit tools (`corpus_grep.py`, `extract_tokens.py`, `folio_crop.py`, `stolfi.py`, ... with their `README.md`) | corpus counts and image crops | tracks A and B |
| `validation_scripts.tar.gz` | test packages (`hypothesis_tests/<name>/`) and the entropy, Zipf, slot and word-length toolkits | tracks C and D |

If a needed file is not there, say so and stop that step; do not substitute another source. If a tool fails,
report the failure; do not continue as if it had worked. Quote counts as `Source: corpus base, view, export date`.
Code only folios whose image was actually viewed.

**Setup for tracks C and D.** The test packages expect this layout:

```bash
mkdir -p work/scripts work/workfiles
tar xzf /mnt/user-data/uploads/validation_scripts.tar.gz -C work/scripts
cp /mnt/project/voynich_corpus.tsv /mnt/project/voynich_corpus.manifest.json /mnt/project/voynich_layers_*.tsv /mnt/project/voynich_folios.json work/workfiles/
python3 work/scripts/audit_tools/corpus.py --verify    # must print OK
tar xzf /mnt/project/reference_corpora.tar.gz -C work    # must yield work/reference_corpora/
```

Existing packages are finished: each is locked by its `result.json` and pinned by hash to the data export it ran
on (`voynich_konsens.tsv` and `voynich_folio_meta.json` of export 9.16.0, not in the project). Read them as worked
examples (`hypothesis_tests/language_split_test/`, `equal_size_test/`); do not rerun or edit them. New packages
pin `voynich_corpus.tsv` and name the view they read.

---

## 2. Tracks

| Track | Question | Output |
|---|---|---|
| **A** Image coding | What is drawn, in closed vocabulary? | coder batch files (3) |
| **B** Text measurement | What does the text do, by script? | numbers with controls (4) |
| **C** Coupling test | Does the text vary with what is drawn, beyond subject, class, hand, quire? | test package (5) |
| **D** Model test | Does a model reproduce the manuscript better than the controls? | test package (6) |
| **E** Problem report | Which open problem changes status? | OP update block (7) |

C needs A frozen and the B script frozen; A and B run in separate sessions or in strict sequence.

---

## 3. Track A: image coding

### 3.1 Procedure

1. Work from the attached image only (no folio JSON, no transcription, no `colors`; tracks B to E read
   `voynich_corpus.tsv` and `voynich_folios.json` from the project, track A does not). State
   `blind: confirmed` in every sheet. Do not try to read the script on the page. If archived-model material or
   an identification of the folio came into view, write `blind: broken` and say what was seen.
2. Code in the order of 3.5. Its first 5 folios are the pilot.
3. Two independent runs per folio (`C1`, `C2`) that never see each other's sheets. AI runs are independent only
   in separate conversations; state model and run. A human coder on at least 20 % of the folios is recommended.
4. View the whole page, then each plant part in detail; code each variable from its detail view. In blind runs set
   `VOYNICH_BLIND=1`: `folio_crop.py` then requires `--out` with a path inside the coder's own folder.
5. Pilot: code the 5 folios together with the maintainer and correct the vocabulary. Pilot folios are excluded
   from all tests. Afterwards the vocabulary is frozen; a change needs a change-log entry and recoding of that
   variable on all folios.
6. A third pass (human or fresh run) resolves disagreements into `ADJ` sheets; raw sheets stay unchanged.
7. Cohen's kappa per variable between `C1` and `C2` on the raw sheets (weighted for ordered classes), by script.
   Variables with kappa below 0.6 are not used in tests; report all kappas.
8. Freeze: SHA-256 of every batch file.

### 3.2 Sheet and batch template

A sheet describes one folio side. A **batch file** holds up to 10 sheets as YAML documents separated by `---`,
named `<coder>_batch<nn>.yaml` (`C1_batch01.yaml`, `C2_batch01.yaml`, `ADJ_batch01.yaml`):

```yaml
folio: f2r
coder: C1
module: herbal
blind: confirmed
data_version: <header of voynich_corpus.tsv>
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

Use the folio id exactly as in `voynich_folios.json`. `confidence`: 3 = clear, 2 = probable, 1 = marginal. `notes` is optional, English,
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

Change log:

- 2026-11-26, after the pilot of f29r, f5r, f11r, f46v and f90r1 (two AI runs,
  `audit_data/image_coding/pilot_2026-11-26/`), approved by the maintainer. New values: `yellow_tan`,
  `one_point`, `crescent_recurved`, `closed_globe_capsule`; `unclear` for every variable except `extras`.
  Removed: `blue_green` (now part of `green`). New or sharper definitions: `fibrous_tuft`, `red_brown`,
  `single_fork`, `repeated`, `basal_rosette`, `flowers`, `fruit_or_seed_heads`, `head_composite`, `irregular`,
  `overpainting`, `plant_height_fraction`, and the rules for all variables. Blind runs set `VOYNICH_BLIND=1`.
  The pilot folios shaped these rules and cannot test them: check agreement on further folios before the full run.

### 3.4 Other sections (pilot modules)

Pilot only, and only after the herbal module has passed section 3.1. Same sheet, `module:` set to `pharma`,
`bio`, `zodiac`, `astro` or `cosmo`, with the variables below. Further modules need a pilot of their own.

| Variable | Values |
|---|---|
| `figure_count_class` | `0` · `1` · `2_5` · `6_20` · `over_20` |
| `ring_count` | `0` · `1` · `2` · `3_plus` |
| `container_count_class` | `0` · `1` · `2_5` · `over_5` |
| `star_count_class` | `0` · `1_10` · `11_30` · `over_30` |
| `central_motif` | `none` · `sun_face` · `moon_face` · `rosette` · `figure` · `plant` · `container` · `other` |
| `colors_present` | list of `unpainted` · `green` · `blue` · `red` · `yellow` · `brown_tan` · `other` |
| `text_blocks` | `0` · `1` · `2_3` · `4_plus` (distinct text blocks seen on the page, counted as blocks, not read) |

### 3.5 Scope and coding order (module `herbal`)

The 127 folio sides with subject `herbal` and `languageClass` A or B in `voynich_folios.json` (95 in A,
32 in B), sorted by folio id and shuffled with `random.Random(20261116)`. The first 5 are the pilot. A subset is
allowed only as an announced subset with its selection rule (random with recorded seed, or all folios of named
quires).

```text
f29r f5r f11r f46v f90r1 f31v f15r f27v f95r2 f29v
f53r f19r f36r f28v f40r f15v f43r f90v2 f52r f54v
f14r f21v f41r f53v f30v f34r f13v f55r f93v f4r
f17r f54r f50r f11v f33v f3r f42r f27r f23r f6v
f20r f9r f55v f28r f51r f37v f33r f96r f50v f47v
f36v f1v f46r f2r f39v f16v f14v f35v f6r f48r
f2v f5v f17v f38r f4v f16r f21r f18r f47r f25v
f43v f42v f66v f19v f90r2 f20v f3v f34v f96v f7v
f8v f45v f25r f22r f9v f39r f18v f94r f38v f95v2
f57r f7r f24v f13r f52v f26v f56v f32r f44r f37r
f87v f44v f26r f87r f32v f93r f48v f90v1 f41v f56r
f10r f51v f22v f94v f10v f45r f30r f49v f40v f31r
f95r1 f8r f35r f49r f24r f95v1 f23v
```

---

## 4. Track B: text measurement

1. Compute by script from the corpus base through `corpus.py` (and the layers where noise matters); no hand
   counts; no access to the image coding. Return the script, standard library only. Name the view (`text` by
   default; `textCertain`, `positions`, `labels`, `rings`, `all`).
2. State the unit (folio, paragraph, locus; positions per locus line or Stolfi phrase, `extract_tokens.py
   --unit phrase`) and the token count. Use equal-size windows for size-dependent statistics (hapax share, Zipf
   alpha, H2).
3. Candidate measures for track C, chosen and frozen before A is joined: type overlap between pages (Jaccard of
   token types), first-token and label-locus identity, initial-glyph profile per page. One primary measure per
   test; others are secondary and corrected (max statistic over the permutations).

---

## 5. Track C: coupling test

Prerequisites: adjudicated batches frozen and hashed, kappa table, measure chosen (4.3).

### 5.1 Design file `DESIGN.md`

```text
# <Title>: frozen test design
Design hash (SHA-256 of the design json): <hash>
Status: frozen, not yet measured | measured once on <date>
Disclosure: smoke runs and any values seen before the run
1. Question
2. Strata (groups, folio lists, token counts, hands)
3. Sampling and statistic (sample rule, equal N, statistic, null, p definition)
4. Decision rules (fixed in advance; thresholds; meaning of each outcome)
5. Prediction (before the run; marked informed if values were seen)
6. Limits (uncontrolled confounds, power)
7. Procedure
8. Result (after the run: numbers, prediction check, reading)
```

### 5.2 Rules

1. **Strata:** class, hand, quire group and subject are held fixed or permuted inside; state which cannot be
   (class and hand inside herbal).
2. **Null:** folio-level label permutation inside strata, at least 4,000 permutations, two-sided p with `+1`
   smoothing; the Markov-2 control text carrying the real labels is a second null.
3. **Power first:** report the null's 95 % bound for the available groups. If it is not clearly below the
   effect that would matter, do not register; report that as the finding (as for the hand contrast in rule 7).
4. **Freeze and run once:** a new package `hypothesis_tests/<name>/` built like the existing ones: `freeze.py`
   writes `frozen/design.json` and `frozen/design.sha256` and pins the hashes of code, consensus file, coder
   batches and corpora; `run_test.py` verifies them first (`--verify-only`) and refuses to run if `result.json`
   exists.
5. **Sizes:** at least 10 folios per value of the primary variable after merging rare values; merging rules are
   written before the text measure is joined.
6. **Multiplicity:** one primary variable and one measure.

---

## 6. Track D: model tests

A package as in 5.2.4, with the design of 5.1. Fixed comparison: six statistics (H1, H2, positional binding,
Zipf alpha, hapax share, mean word length; `hypothesis_tests/naibbe_cipher_test/metrics.py`), controls Markov-2
and Naibbe ciphertext (tables in `hypothesis_tests/mechanism_test/inputs/`), equal token count and window type
for all texts, shorter texts left out and listed. The Zipf fit uses ranks 1 to 1000 over types with frequency of
at least 2; do not use a re-implemented fit on small corpora. Verdict for the Hebrew reading model: `against` or
`undecided`.

---

## 7. Track E: open-problem report

Only for a finished result; the block is applied by the maintainer.

```yaml
TARGET: OP16
ACTION: UPDATE
ENTRIES:
- status: offen
- finding: syllable-code
  de: Ergebnis mit Kontrolle und Grenzen, in ein bis zwei Sätzen.
  en: Result with its control and limits, in one or two sentences.
- open_de: Offene Frage?
  open_en: Open question?
```

An open problem holds a short `problem`, a list of findings and the open questions. A result belonging to an
existing problem does not create a new one. Never add to an existing text: write one finding.

| Line | Effect |
|---|---|
| `finding` | ids of the registered tests behind it, comma separated (the maintainer registers a new test first). Replaces the finding that cites exactly these tests, otherwise adds one. Needs `de` and `en` |
| `replaces` | in the same entry: the ids of the finding to replace when the list of tests changes |
| `open_de`, `open_en` | one entry per question; together they replace the whole list, so repeat what stays open |
| `status`, `severity` | allowed `status`: `offen` · `teilweise offen` · `ausstehend` · `geprüft/entlastet` · `geprüft/belastet` |
| `problem`, `problem_en` | only when the question itself changes |
| `method_de`, `method_en` | replaces the method text: numbers needed to judge a finding that no report or register entry holds |

Keep a problem within 220 words per language (`problem`, findings and open questions). Full numbers belong in the
report, not in the problem. Omit unchanged lines.

---

## 8. Deliverables and report

| Track | Returned files |
|---|---|
| A | `<coder>_batch<nn>.yaml` (`C1_`, `C2_`, `ADJ_`, up to 10 sheets each as YAML documents), vocabulary change log if any |
| B | script, its output, SHA-256 of both |
| C, D | `<name>.tar.gz` with the package folder: `DESIGN.md`, `freeze.py`, `run_test.py`, `frozen/`, and `result.json` after the run |
| E | the OP block |

Every audit ends with a report as a Markdown file `<track>_<short-title>_report.md`:

```markdown
# Audit report: <short title>

- Track: A | B | C | D | E
- Auditor: <name or model and run id>
- Date: <YYYY-MM-DD>
- Data version: <header of voynich_corpus.tsv>, view
- Blind to text: yes | not applicable
- Scope: <folios, n, selection rule>

## Question
## Method
## Results
<numbers next to controls, with n and null bounds; no interpretation>
## Deviations from the plan
## Interpretation (optional, labelled)
## Limits
## Files returned
```

Wrong predictions, borderline p-values and underpowered contrasts are reported with their numbers.
