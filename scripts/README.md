# Helper Scripts

Helper scripts for the `voynich-svelte/` project are located in the `scripts/` directory. They can be run using Node.js. Scripts that have a `--write` option will actually modify files; without it, they will only perform a dry run and print the intended changes to the console.

The Python audit toolkit lives in `audit_tools/` (see its own `README.md`).

The controlled tests behind the validation page's model comparison (encoding test, word-level method test, blind coherence test, Naibbe cipher tests with frozen designs) are archived in `hypothesis_tests/` (see its own `README.md`).

## Test figures

`export-test-figures.js` writes the chart data of the controlled tests (validation page, `?check=tests`) from the result files in `hypothesis_tests/` to `voynich-svelte/src/lib/components/sections/validierung/test-figures.data.js`. Run it after adding a test or changing which values a figure shows.

```bash
  node scripts/export-test-figures.js          # dry-run: reports whether the file is out of date
  node scripts/export-test-figures.js --write  # write the file
```

## System export

`export-system.js` writes the system document (model-independent findings) to the repository root as `voynich-entzifferungssystem-<version>.md` (version from `voynich-svelte/package.json`). It is the same Markdown the site serves at `/de/voynich-entzifferungssystem.md`, so audits compare against the current release. Run it after every version bump.

```bash
  node scripts/export-system.js          # dry-run: prints file name, size, stale exports
  node scripts/export-system.js --write  # write the export, remove exports of other versions
```

The archived Hebrew reading model has its own document, served at `/de/archiv/system.md`; it is not exported to the root.

The generator (`markdown-export.js`) uses Vite features (`$lib`, `import.meta.glob`), so the script loads it through Vite's module loader in-process; no server is started and no port is opened. Exports of older versions are removed from the root and stay in the git history.

## Model freeze

`freeze-model.js` writes the Hebrew reading model as a snapshot to `workfiles/voynich_model_snapshot_<version>.json`: lexicon (with derived stars, candidate, hapax and reading-status flags), grammar rules, character mapping, prefix and suffix tables and the backwards-test predictions, with a SHA-256 checksum over the content. Any test of readings against held-out folios or control texts (OP15, OP17) must cite that checksum; a changed model is a new snapshot, not a re-run.

```bash
  node scripts/freeze-model.js            # dry-run: counts and checksum
  node scripts/freeze-model.js --write    # write the snapshot
  node scripts/freeze-model.js --verify   # exit 1 when the current model differs from the newest stored snapshot
```

## Normalisation control

`normalization-control.js` measures the OP-A normalisation (`edge-normalize.utils.js`, opt-in `normalize=true` on `/api/segmentation`) against Markov-2 control text with the same line structure: rewritten forms and tokens, and the segmentation check's match rate before and after. Same in-process Vite loader as above; no server.

```bash
  node scripts/normalization-control.js [--seeds 10] [--seed 42] [--json]
```

## Audit import

`import-audit.js` converts the code-block output of an audit session (format described in `AUDIT_ARCHIVE.md`; new audits follow `AUDIT.md`) directly into data-file changes. It auto-detects the section of each block and handles all sections in one pass.

```bash
  node scripts/import-audit.js audit.txt          # dry-run
  node scripts/import-audit.js audit.txt --write  # apply changes
  node scripts/sort-lexicon.js --write            # sort afterwards (if lexicon changed)
```

**Input** — save the audit response to a plain text or Markdown file. The script extracts fenced code blocks automatically; if there are no fences it treats the whole file as one block.

**Detected block types:**

| Type | Detection | Target file |
|---|---|---|
| Folio (Section B) | `TARGET: FOLIO …`, or `ICONOGRAPHIC_` / `ANALYSIS_` lines | `lib/folios/*.json` |
| Lexicon (Section C) | `TARGET: STEM_WORDS`, `PREF_*`, `SYNTAX_*`, `ALIAS` | `lexicon/lexicon.data.js` |
| Rules (Section D) | `TARGET: RULES` or `TARGET: R\d+` | `grammar/grammar-rules.data.js` |
| Grammar (Section D2) | `TARGET: GRAMMAR_PREFIX` or `TARGET: GRAMMAR_SUFFIX` | `grammar/grammar.data.js` |
| Backtest (Section E) | `TARGET: BACKTEST` | `validierung/backtest.data.js` |
| Open Problem (Section F) | `TARGET: OPEN_PROBLEMS` or `TARGET: OP<n>` / `OP-<x>` | `validierung/open-problems.data.js` |

Paths are relative to `voynich-svelte/src/lib/components/sections/` unless noted otherwise.

**Format** — every segment is `TARGET` / `ACTION` / `ENTRIES` (or `CHECKS` / `KEYS`); entries are `- key: value` bullets with `key: value` continuation lines. Segments within one block are separated by `---`. Folio blocks use `KEY: value` lines instead of `ENTRIES`.

**Validation** — unknown fields are dropped with a warning listing the allowed fields; entries missing a required field are skipped. A summary of format warnings is printed at the end.

**Actions:**
- No `ACTION` (or `NEW`): entries are inserted; duplicates (matched by `eva` / `pred` / `id`) are skipped with a warning.
- `ACTION: UPDATE`: only the given fields are replaced. The key (`eva` for lexicon and grammar, `pred` for backtest, the rule or OP ID in `TARGET`) identifies the entry and is never modified. For rules, fields the entry doesn't have yet (e.g. `notes`) are inserted in canonical order.
- Open problems with findings (all manuscript problems) are updated one finding or list at a time, as described in `AUDIT.md`, track E. Archived problems take `problem`, `hypothesis`, `severity` and `status`.
- `ACTION: DELETE`: the entry is removed; only the key is needed. Rules are deleted via `TARGET: R<n>` without `ENTRIES`. Open problems cannot be deleted.

**Folio blocks:**
- `ANALYSIS_*` lines update the `analysis` sub-object, `ICONOGRAPHIC_*` lines update `iconographic`, `REGISTER_TYPE` updates the top-level field. The fields of the archived model (`ICONOGRAPHIC_RULES`, `ICONOGRAPHIC_R60`, `ANALYSIS_SIGNALS`, `ANALYSIS_PHARMACOLOGY`) go to the `archive` sub-object. Everything is deep-merged into the existing file; transcriptions are never touched.
- `ANALYSIS_ALTERNATIVES` is a `|`-separated list of taxa with an optional `(note)` suffix; each item becomes `{ taxon }` or `{ taxon, note }`.
- `ICONOGRAPHIC_RULES:` takes `- R<n>: evidence` bullets that are merged into `archive.rules`.
- `ICONOGRAPHIC_LAYOUT_TYPE` accepts `vertical` | `horizontal-bilateral` | `horizontal-multi` | `irregular` (other values are written with a warning).
- `ACTION: DELETE` with `KEYS: a, b` removes top-level fields (`folio` itself cannot be removed).
- Only the keys in `FOLIO_FIELD_ORDER` are written, in that order; unknown keys in the existing JSON are dropped with a warning.

**Backtest blocks** additionally accept `CHECKS:` bullets (`pred`, `folio`, `require`, optional `match` / `min` / `para`). Entries that already have `checks` are skipped.

## Lexicon

The lexicon is stored in `voynich-svelte/src/lib/components/sections/lexicon/lexicon.data.js`. The following scripts can be used to manage it.

### Sort entries

To sort the lexicon entries alphabetically by their `eva` field, you can use the `sort-lexicon.js` script.

```bash
  node scripts/sort-lexicon.js          # dry-run
  node scripts/sort-lexicon.js --write  # actually sort
```

### Reorganize arrays

To reorganize all non-stem entries into properly-named `PREF_` / `SYNTAX_` arrays based on their first morpheme, use `reorganize-lexicon.js`. Groups with fewer than `--min-size` entries (default: 3) are folded into `SYNTAX_MISC`.

```bash
  node scripts/reorganize-lexicon.js                    # dry-run
  node scripts/reorganize-lexicon.js --min-size=3       # fold groups smaller than 3
  node scripts/reorganize-lexicon.js --write            # actually reorganize
  node scripts/reorganize-lexicon.js --min-size=3 --write
```

## Folio data

Folio JSON files live in `voynich-svelte/src/lib/folios/`. Codicological metadata (`page`, `quire`, `bifolio`, `languageClass`, `writerHand`, `subject`, `colors`, …) and the multi-layer `transcriptions` come from the voynich.nu interlinear headers; the audit import only adds `analysis`, `iconographic` and, where needed, `registerType`. The field `imageAnalysis` is written by `image_analysis/write_folio_fields.py` (run with `--write`; without it the script reports folios that are out of date). It takes the paint measure from `hypothesis_tests/image_coupling_test/features.json` and, once listed in the script, coded drawing variables from the batches in `audit_data/image_coding/`. `image_analysis/write_paint_masks.py` (needs Pillow and numpy) writes the masks of the viewer's paint layer to `static/folios/paint/`: the image points the paint measure counts, checked against the measured shares.
