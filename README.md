# Voynich Manuscript Research Framework

A research web app and toolkit that tests competing explanations of the Voynich Manuscript's text against the same statistics and the same control texts. It is committed to no hypothesis.

## What it does

- **Compares models.** Verbose ciphers over several plaintext languages, meaningless generators and a Hebrew reading model are each measured with six statistics (H1, H2, positional binding, Zipf α, hapax share, mean word length) and compared with Markov-2 and Naibbe-cipher controls.
- **Registers tests and open problems.** Each controlled test has a question, a verdict and its limits, with a frozen design and a report. Open problems collect what is known and unresolved.
- **Browses the manuscript.** Folio viewer with transcription, word positions, image analysis, and one corpus base that every statistic reads.
- **Serves machine-readable output.** Markdown pages, an API (`/api`, `/api.md`) and `llms.txt`.
- The Hebrew reading model failed the control tests (decision of 2026-11-14). It stays available as documentation under `/archive`.

The UI is bilingual (German, English). Reports and folio prose are German.

## Repository layout

| Path | Content |
|---|---|
| `voynich-svelte/` | The app: SvelteKit 3, Svelte 5 (runes), JavaScript with JSDoc, Vite 8, `adapter-node` |
| `scripts/` | Exports, consistency checks, audit tools, and the controlled-test packages (`hypothesis_tests/`) |
| `workfiles/`, `audit_data/` | Generated audit inputs and returned coding batches |
| `voynich-entzifferungssystem-*.md` | Generated system document (do not edit by hand) |
| `reference_corpora/` | Git-ignored reference texts, re-creatable (see below) |

## Quick start

```sh
cd voynich-svelte
npm install
npm run dev        # http://localhost:5173
npm run check      # types
npm run lint
npm run build      # standalone Node server in build/
```

Node version, preview and Docker: [voynich-svelte/README.md](voynich-svelte/README.md).

## Consistency checks

Run from the repository root after changing the corpus base or scripts that read it:

```sh
node scripts/check-corpus.js
python3 scripts/audit_tools/corpus.py --verify
python3 scripts/sync-kits.py --check
```

Scripts that write files are dry-run by default; pass `--write` to apply. See [scripts/README.md](scripts/README.md) and [scripts/hypothesis_tests/README.md](scripts/hypothesis_tests/README.md).

## Reference corpora

Texts for Zipf validation and controls (WLC, Mishnah, Sefaria, Arabic, Italian, Latin, Greek, Hawaiian) are downloaded, not committed:

```sh
cd scripts/zipf_validation
R=../../reference_corpora
python3 fetch_wlc.py --out $R/wlc --delay 0.3
python3 fetch_mishnah.py --out $R/mishnah --delay 0.4
python3 fetch_italian.py --out $R/italian
python3 fetch_latin.py --out $R/latin --delay 0.3
python3 fetch_extra.py --out $R --delay 0.3
```

## Contributing and agents

Conventions, invariants and update workflows are in [AGENTS.md](AGENTS.md).

## Credits and licenses

- Glyph font: EVA Hand 1, © Gabriel Landini 1998.
- Word positions: The Voynichese Project (Apache 2.0), fitted to the scans automatically.
- Naibbe cipher code and data: modified MIT license (see `scripts/hypothesis_tests/NOTICES.md`).
- Other third-party texts: sources and licenses in `NOTICES.md` files under `scripts/`.
