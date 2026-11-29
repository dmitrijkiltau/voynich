# Plan: shorter, denser text

Status 2026-11-29. Open problems and test register are shortened (uncommitted). Writing rules and budgets are in `AGENTS.md`; `node scripts/count-words.js` lists what is over.

## Remaining

| Place | Now (words) | Target | Main problem |
|---|---:|---:|---|
| API reference descriptions, EN | 2,800 | 1,200 | Descriptions restate fields, method and findings |
| System document, DE | 3,140 | 2,700 | Intro and tables around the open problems |
| `AGENTS.md` | 2,350 | 1,700 | Lists what the code already shows |
| `scripts/hypothesis_tests/README.md` | 2,440 | 800 | Table repeats the test register |
| `TODO.md` | 1,320 | 500 | Mostly finished items with their results |

## Steps

Each step is one commit and leaves `npm run check` passing.

1. **Validation checks and model comparison.** Segmentation, edge check, slot grammar, word length, entropy, Zipf, hapax, model comparison (findings, notes, method note): intro, figures, one finding, method closed. Reuse the `disclosure` style.
2. **Repetition across pages.** State the headline findings once (model comparison). Home, system document and `llms.txt` reuse or link them. Check hero, assumptions and methodical care for overlap.
3. **API reference.** Per endpoint: one sentence, parameter table, trimmed response example (one item per array, no prose notes). Method text becomes a link to the check.
4. **Developer docs.**
   - `AGENTS.md`: merge the update workflows into one table (change → file → command); drop the homepage file roles that file names already say.
   - `hypothesis_tests/README.md`: keep folder → register id, run command, integrity. Drop question and result columns.
   - `TODO.md`: open items only, one or two lines each. Move "Decided" entries that still bind to `AGENTS.md`.
   - `voynich-svelte/README.md`: delete the route and endpoint listings (already out of date).
5. **Release.** Bump version, one-line changelog entries, `node scripts/export-test-figures.js --write`, `node scripts/export-system.js --write`.

Step 1 gives most of the remaining effect on the site.

## Later

- Archived Hebrew model: its texts, data and documents.
- Entropy, slot-grammar and word-length contents appear to be German only, so English pages would show German. Confirm in the browser, then add English, written short.
- The archived model's Markdown export prints "undefined" for some grammar examples.

## Out of scope

- Frozen or hash-pinned files: designs, gate files, reports, plaintexts, `image_coupling_test/` inputs.
- Image-coding vocabulary in `AUDIT.md` (agreement results depend on its wording).
- `AUDIT_ARCHIVE.md`, legal pages, folio data, generated files.
- Toolkit `README.md` / `LIESMICH.md`: shipped in `static/downloads/*.zip`; only worth it if the zips are rebuilt anyway.

## Checks per step

- `node scripts/count-words.js`: look at what is still over budget.
- Every number in the new text exists in the old one; removed ones are in a figure, a table, the report or `method`.
- Go through "What survives every shortening" (`AGENTS.md`) for each rewritten entry.
- Both locales say the same thing.
- `npm run check`, `npm run lint`; manual review in the browser.
