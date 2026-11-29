# Plan: shorter, denser text

Status 2026-11-29. Pilot done (uncommitted), waiting for a style review. Writing rules and budgets are in `AGENTS.md`; `node scripts/count-words.js` lists what is over.

## Remaining

| Place | Now (words) | Target | Main problem |
|---|---:|---:|---|
| Manuscript open problems without OP16 (4), EN | 2,060 | 720 | Each new test appended to one paragraph |
| Test register without the pilot (22), questions and results, EN | 2,380 | 1,100 | Method and numbers repeated next to figures showing them |
| API reference descriptions, EN | 2,800 | 1,200 | Descriptions restate fields, method and findings |
| System document, DE | 4,730 | 2,700 | Mostly the open-problem chapter |
| `AGENTS.md` | 2,360 | 1,700 | Lists what the code already shows |
| `scripts/hypothesis_tests/README.md` | 2,440 | 800 | Table repeats the test register |
| `TODO.md` | 1,320 | 500 | Mostly finished items with their results |

## Review first

Look at OP16 and the register entries `page-repetition`, `replication-intervals` and `syllable-code` (validation page, both locales).

- OP16 is 213 words (EN), budget 180, with eight findings. Raise the budget to about 220, or cut findings?
- The language A/B comparison (H2, positional binding) left OP16: it is not about hapaxes and stays in the register entry `language-split`.
- Register results now sit above the figures, method and limits in a closed disclosure.

## Steps

Each step is one commit and leaves `npm run check` passing.

1. **Open problems.**
   - Convert OP2, OP3, OP-A and OP18 to `problem`, `findings`, `open`, `method` (rendering and Markdown export are in place).
   - Let `scripts/import-audit.js` replace or add one finding, and update track E in `scripts/AUDIT.md`. Until then the importer refuses text updates to converted entries. Without this the text grows back.
   - Move the word-form enumerations of OP-A to the edge check, which computes them live.
2. **Test register.** Shorten the other 22 entries; add `method` only where a reader needs it to judge the verdict.
3. **Validation checks and model comparison.** Segmentation, edge check, slot grammar, word length, entropy, Zipf, hapax, model comparison: intro, figures, one finding, method closed. Reuse the `disclosure` style.
4. **Repetition across pages.** State the headline findings once (model comparison). Home, system document and `llms.txt` reuse or link them. Check hero, assumptions and methodical care for overlap.
5. **API reference.** Per endpoint: one sentence, parameter table, trimmed response example (one item per array, no prose notes). Method text becomes a link to the check.
6. **Developer docs.**
   - `AGENTS.md`: merge the update workflows into one table (change → file → command); drop the homepage file roles that file names already say.
   - `hypothesis_tests/README.md`: keep folder → register id, run command, integrity. Drop question and result columns.
   - `TODO.md`: open items only, one or two lines each. Move "Decided" entries that still bind to `AGENTS.md`.
   - `voynich-svelte/README.md`: delete the route and endpoint listings (already out of date).
7. **Release.** Bump version, one-line changelog entries, `node scripts/export-test-figures.js --write`, `node scripts/export-system.js --write`.

Steps 1 to 3 give most of the effect.

## Later

- Archived Hebrew model: its texts, data and documents.
- Entropy, slot-grammar and word-length contents appear to be German only, so English pages would show German. Confirm in the browser, then add English, written short.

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
