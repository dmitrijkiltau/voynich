# Voynich audit tools

Python scripts for corpus-wide counts and image crops in an audit (procedure: `AUDIT.md`). They count; they do
not interpret. Standard library only, except `folio_crop.py` (Pillow).

## Setup

- Keep all scripts in one folder; scripts import `corpus.py` (the corpus base) and `stolfi.py` (transcriber layers), the lexicon scripts also `lexicon_source.py`.
- **Corpus:** `voynich_layers_*.tsv` (all matching files are merged). Search order: `VOYNICH_DATA` or
  `VOYNICH_CORPUS` (folder or single `.tsv`), the script folder, the current directory, `/mnt/project`,
  `/mnt/user-data/uploads`. No corpus found: `stolfi.py` aborts with an error; there is no silent empty corpus.
- **Corpus base and metadata:** `voynich_corpus.tsv` with `voynich_corpus.manifest.json`, and `voynich_folios.json` (spec: `scripts/CORPUS.md`). Search order: `VOYNICH_DATA` or `VOYNICH_CORPUS`, `../../workfiles`, the script folder. `voynich_konsens.tsv` and `voynich_folio_meta.json` are frozen inputs of pre-registered tests; no tool here reads them.
- **Images:** `folio_crop.py` searches `VOYNICH_IMAGES`, `/mnt/project`, the current directory, the script folder,
  `/mnt/user-data/uploads` and attachments with a hash prefix (`/mnt/user-data/attachments/*/<hash>-f075r.jpg`).
- After a new export of the data files run `python3 corpus.py --verify` and `selftest_local.py` once.

`python3 <script> --help` lists all options (not for `selftest_local.py`, `op_b_satellite.py`, `op_b_test.py`,
which take none). If a script fails, report the error message; do not replace its
output with an estimate.

## Model-independent tools

| Script | Purpose | Reads |
|---|---|---|
| `corpus_grep.py <token...>` | standalone occurrences of tokens in the whole corpus, with first attestation. `--summary` (count per folio), `--transcriptor H`, `--consensus` (transcriber agreement per locus) | layers |
| `extract_tokens.py <folio>` | tokens of one folio (default: H layer). `--all-layers`, `--positions`, `--unit phrase` (positions per Stolfi phrase with boundary type `-` or `=` instead of per locus line), `--tsv` | layers |
| `selftest_local.py` | checks the data files: loads the layers (format warnings), lists folios and transcribers, greps a sample, verifies the corpus base against its manifest and compares every locus with `paragraph_consensus()`. Exit code 1 on hard errors | layers, corpus base |
| `hapax_by_transcriptor.py` | hapax share (types occurring once / types) per transcriber layer and for the consensus; certain tokens only, text lines of the corpus base only (`--all-loci` adds labels, rings and titles); Language A and B separately. Gives the value at full size and at a fixed token count (`--fixed 10000 --samples 20 --seed 42`: mean and standard deviation over random samples), because the hapax share rises as the sample shrinks. `--min-tokens`, `--tsv` | layers, corpus base, metadata |
| `hapax_name_test.py` | are hapaxes name candidates? (1) hapax share in label loci against running text, (2) at paragraph starts, also without gallows-initial words, (3) edit distance to the nearest frequent type (`--frequent`, default 10) against non-hapaxes of equal length; also the share at the start, end and middle of running-text lines (not part of the verdict). Controls: position shuffle of the same tokens for 1 and 2 (`--shuffles`, 2.5 to 97.5 % band), Markov-2 text of equal size for 3. `--sample`, `--seed`, `--json`, `--neighbours` (share of single attestations within edit distance 2 of a frequent type) | corpus base |
| `neighbor_selfsim.py` | adjacent token pairs with Levenshtein distance of at most 1 in the whole corpus (exact repetition and 1-edit separately), with loci. `--transcriptor consensus` reads the text lines of the corpus base | layers or corpus base |
| `op_b_satellite.py` | rare tokens (at most 3 occurrences) as 1-edit neighbours of more frequent tokens, with a shuffle baseline (H layer, certain tokens only; `--consensus` reads the text lines of the corpus base) | layers or corpus base |
| `folio_crop.py <folio\|image path>` | cuts image regions and scales them up so that each plant part can be inspected on its own. Workflow: `--grid` (overview with a 0.0 to 1.0 coordinate grid), then `--box x0 y0 x1 y1` (fractions), `--px x y w h` (pixels) or `--preset` (`--list-presets`). `--scale`, `--maxdim`, `--sharpen`, `--contrast`. Output: `/tmp/crop_<folio>_<region>.jpg` or `--out PATH` (required when `VOYNICH_BLIND=1`). No image found: it aborts with an error; pass the path directly | local images |

The Rosette (`fRos`) has no H lines: use `--transcriptor` or `--all-layers` with `extract_tokens.py`. Corpus-wide
H evaluations read H and, for folios without an H layer (`fRos`, `f116v`), the best available layer per locus.

## Tools of the archived Hebrew reading model

Use only when explicitly asked to work on the archived model. Their output describes that model's lexicon and
rules; it is not evidence about the manuscript.

| Script | Purpose | Needs |
|---|---|---|
| `lexicon_audit.py` | checks every lexicon `eva` value against the corpus: occurrences, H-layer count, first attestation, PHANTOM flag. `--only-phantoms`, `--min-stars 4`, `--tsv`. Checks `eva` values only, no morphological splits | layers, lexicon |
| `lexicon_edge_check.py` | line-edge check (OP-A): text lines of the corpus base, one-token segments dropped, evaluates line-initial and line-final shares separately against `--threshold` (default 0.6), looks for an edge-neutral lexicon stem for initial-heavy forms, reports the confinement (`initial_ratio`). At least `--min-count` occurrences (default 5). `--source corpus` (default, counts like the app) or `--source h-layer` (also `--unit phrase`). `--tsv` | layers or corpus base, lexicon |
| `cut.py <token...>` | Candidate Uniqueness Test (OP5): all plausible readings of a token by prefix and suffix stripping and lexicon lookup, scored, with the exclusivity of the best one. `--sample N --seed S` (tokens drawn from the view `all` of the corpus base, like the app; citable only with a fixed seed), `--seeds K`, `--app-sample SRC`, `--report`, `--dump-ambiguous`, `--collapse`, `--json` | enriched lexicon |
| `cut_parity.py` | regression check: `cut.py` against the app's CUT on the same tokens; exit code 1 on any difference. `--sample N --seed S` or `--cut-response file.json` | enriched lexicon, app response |
| `op_b_test.py` | classifies 1-edit neighbour pairs against the lexicon morphology (distinct, derived, variant, not in lexicon); `--consensus` reads the text lines of the corpus base | layers or corpus base, lexicon |
| `rule_controls.py` | control run for the automatically derived rule evidence: counts the text-derived triggers on the consensus and on order-2 glyph Markov text with the same structure (`--seeds`, default 20) and reports the share of folios with the pattern. Separates: at least 5 percentage points above the control mean and above every run. `--json` | consensus, metadata |
| `lexicon_source.py` | loads the lexicon from `VOYNICH_LEXICON` (URL or path), `voynich_lexicon.json` (data folder, script folder, current directory) or the API. `--save` writes the snapshot, `--save --full` the enriched version (`voynich_lexicon_full.json`) that `cut.py` and `cut_parity.py` require | network for the API |

The lexicon snapshot is tied to the app version (`cut.py` prints it at start).

## Library: `corpus.py`

The only reader of the manuscript's consensus text (spec and views: `scripts/CORPUS.md`). `load(view)` gives the
loci of a view in manuscript order; `words()`, `lines()`, `paragraphs()`, `language_classes()`,
`text_line_keys()` build on it. `verify()` (or `python3 corpus.py --verify`) rebuilds every view and fails unless
it equals the manifest. The kits `entropy_validation`, `slot_validation` and `word_length_validation` carry copies:
edit only this file, then run `python3 scripts/sync-kits.py`.

## Library: `stolfi.py`

Data layer (reads `voynich_layers_*.tsv`), tokenizer, corpus index. Frozen: pre-registered tests pin its hash.
Layer tools filter to `corpus.text_line_keys()` where they mean running text.

- `corpus_files()` and `folio_file()` return opaque paths `<layers.tsv>#<folio>` that are only passed on to
  `iter_locus_lines()` and `folio_id_of()`.
- `split_phrases(text)` and `folio_phrases(folio, ...)`: tokens per Stolfi phrase with boundary type (`-`, `=`,
  `None`).
- `paragraph_consensus(variants)` and `folio_locus_texts(folio)`: majority consensus over all layers.
- `load_konsens()`: reads the frozen `voynich_konsens.tsv`; only frozen packages use it.

Consensus values come from `corpus.py`. `paragraph_consensus()` gives identical tokens on the layer files
(0 differences on 5,362 loci, `selftest_local.py`).

## Conventions

- Tokens are split on `.`, `-`, `=`; no token is merged across a phrase or paragraph boundary. `! { } * & ,` are
  removed. `{...}` comments (`{plant}`, `{figure}`, `{star}`, `{label ...}`) act as word separators, except `{.}`
  and ligature codes `{&T}`, which belong to the word.
- `*` or `@` inside a word are removed and mark the token as uncertain; runs of other non-letters (`%%%%`, `?`)
  are dropped.
- Matching is standalone, never substring; line start and line end are recorded.
- Folio ids are flexible in case and zero padding: `f4v`, `f04v`, `4v`, `f72r2`, `fRos`. The ids of the layer
  files apply: a folio with panels is addressed by its panel id (`f72r1`, not `f72r`). Unknown ids give an error
  listing similar ids.
- First attestation follows manuscript order; non-numeric ids (`fRos`) come last.
- The layers have one line per locus and transcriber; duplicates with identical text are dropped, with
  different text appended with a warning.

## Maintainer notes (repository)

- `hapax_name_test.py` is a port of the app's hapax check and must give identical numbers:
  `--compare file.json` runs with the parameters of a stored `/api/hapax` response and reports every difference
  (exit code 1). Run it after every change to the app's hapax utilities and change both together.
- `cut.py` is a port of the app's CUT (same prefix and suffix lists, scoring weights, connective rule, reading
  collapse, metrics). Run `cut_parity.py` after every change to the app's CUT, the affix lists or the lexicon
  enrichment, with a lexicon of the same app version. The consensus export lacks the label loci of the app's
  pool, so `--sample` does not draw the app's sample; `--app-sample` does.
- `lexicon_edge_check.py` mirrors the app's edge check; `rule_controls.py --json` feeds the app's rule-control
  data and does not cover rules derived from readings, folio counts or image annotations.
