# Helper Scripts

Helper scripts for the `voynich-svelte/` project are located in the `scripts/` directory. They can be run using Node.js. Scripts that have a `--write` option will actually modify files; without it, they will only perform a dry run and print the intended changes to the console.

## Audit import

`import-audit.js` converts the code-block output of an AI audit session (as described in `README_AUDIT.md`) directly into data-file changes. It handles all three output sections in one pass and auto-detects which section each code block belongs to.

```bash
  node scripts/import-audit.js audit.txt          # dry-run
  node scripts/import-audit.js audit.txt --write  # apply changes
  node scripts/sort-lexicon.js --write            # sort afterwards (if lexicon changed)
```

**Input** — save the AI response to a plain text or Markdown file. The script extracts fenced code blocks automatically; if there are no fences it treats the whole file as one block.

**Detected block types:**

| Type | Detection | Target |
|---|---|---|
| Folio (Section B) | `FIELDS: folio\|…`, `ICONOGRAPHIC_` or `ANALYSIS_` prefix | `folios/*.json` |
| Lexicon (Section C) | `TARGET: STEM_WORDS`, `PREF_*`, `SYNTAX_*`, `ALIAS` | `components/sections/lexicon/lexicon.data.js` |
| Rules (Section D) | `TARGET: NEW` or `TARGET: R\d+` | `grammar-rules.data.js` |
| Grammar (Section D2) | `TARGET: GRAMMAR_SUFFIX` or `TARGET: GRAMMAR_PREFIX` | `grammar.data.js` |
| Backtest (Section E) | `TARGET: BACKTEST` | `components/sections/validierung/backtest.data.js` |
| Open Problem (Section F) | `TARGET: OP\d+` | `components/sections/validierung/open-problems.data.js` |

**Folio block format (schema v1.1):**

```
TARGET: FOLIO
FIELDS: folio|registerType|languageClass|writerHand
VALUE: f2r|herbal|A|1
ANALYSIS_CONTENT: Kornblume (Augenwasser)
ANALYSIS_BOTANICAL_ID: Centaurea cyanus
ANALYSIS_ALTERNATIVES: Papaver rhoeas(Blattform weicht ab)|Taxon2
ANALYSIS_PETERSEN: Centaurea cyanus (Plant 4)
ANALYSIS_PHARMACOLOGY: Augenwasser, entzündungshemmend
ANALYSIS_SIGNALS: ytoain=, saiin, aiin 8+ Komposita
ANALYSIS_STARS: ★★★★★
ICONOGRAPHIC_HAS_PLANT_MARKER: true
ICONOGRAPHIC_HAS_RED_STRUCTURE: true
ICONOGRAPHIC_TEXT_FREE_ZONES: radix,folia
ICONOGRAPHIC_LAYOUT_TYPE: vertical
ICONOGRAPHIC_RULES: R14,R16,R38,R60
ICONOGRAPHIC_ILLUSTRATION_TYPE: Eine zentrierte, ganzseitige Pflanze.
ICONOGRAPHIC_PLANT_MORPHOLOGY:
- RADIX: …
- CAULIS: …
- FOLIA: …
- FLOS_FRUCTUS: …
- COLORING: …
- REEDS_COLORS: …
ICONOGRAPHIC_LAYOUT_STRUCTURE: …
ICONOGRAPHIC_R60: applicable=true|Orangebraunes Rhizom → Ebene 1 aktiv
```

`ANALYSIS_*` fields update the `analysis` sub-object; `ICONOGRAPHIC_*` fields update `iconographic`. Both are deep-merged into the existing file. `ANALYSIS_ALTERNATIVES` is a `|`-separated list of taxon names, each with an optional `(note)` suffix; each item becomes `{ taxon: "…" }` or `{ taxon: "…", note: "…" }`. `ICONOGRAPHIC_LAYOUT_TYPE` accepts `vertical` | `horizontal-bilateral` | `horizontal-multi` | `irregular` (a warning is printed for any other value, but it is still written). `ICONOGRAPHIC_R60` uses `applicable=true|note text` or `applicable=false|note text`.

**Rules blocks** support two modes (both use `VALUES:` + `-` bullet lines, one bullet per rule):
- `TARGET: NEW` — adds new rules.
- `TARGET: R13` + `ACTION: UPDATE` — updates `focus`/`syntax`/`notes`/`confidenceStars` of an existing rule (`name/focus` and `evidence` are accepted as aliases for `focus`/`notes` in `FIELDS`). If the target rule doesn't have a given field yet (e.g. `notes`), it is inserted in canonical order rather than skipped.

**Lexicon and backtest blocks** support an optional `ACTION` line:
- Without it: new entries are inserted; duplicates (matched by `eva` / `pred`) are skipped with a warning.
- With `ACTION: UPDATE`: existing entries are updated in-place; only the specified fields are replaced. The key field (`eva` for lexicon, `pred` for backtest) identifies the entry and is never modified.
- With `ACTION: DELETE`: existing entries are removed entirely. Only the key field is needed in each `VALUES` line (`eva` for lexicon/alias, `pred` for backtest).

**Rules blocks** also support `ACTION: DELETE` on individual rule targets (`TARGET: R9` + `ACTION: DELETE`) to remove a rule object entirely. No `FIELDS` or `VALUE` line is needed.

**Folio blocks** support `ACTION: DELETE` to remove specific top-level fields from a folio JSON (e.g. `iconographic`). List `folio` as the first field in `FIELDS` (identifier) followed by the fields to remove; `VALUE` needs only the folio ID.

**Folio blocks** enforce a strict schema: only the fields in `FOLIO_FIELD_ORDER` (`folio`, `registerType`, `languageClass`, `writerHand`, `scanUrl`, `analysis`, `iconographic`, `transcriptions`) are written. Any unrecognised fields in the existing JSON are dropped with a warning.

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

## Folio analysis

Folio JSON files live in `voynich-svelte/src/lib/folios/`. "Empty" folios only contain `folio` + `transcriptions`; the import script adds analysis metadata without touching the transcriptions.
