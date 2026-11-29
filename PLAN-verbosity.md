# Plan: archived model

Status 2026-11-29, version 9.24.0. English pages are done (uncommitted); the archived model is next. Writing rules and budgets are in `AGENTS.md`; `node scripts/count-words.js` lists what is over.

## Findings

| Item | State |
|---|---|
| Archive export | Two "undefined" per locale: prefix `k-` has no example. The page already prints "—" |
| Archive export size | About 101,500 words (EN): lexicon 68,500, rules 16,000, rest 17,000 |
| Other archived text | About 4,200 words per locale plus 9,100 outside a locale key (mostly German), 9 archived open problems (2,260 EN), 15 API endpoints (910) |

## Constraint: the model is frozen

`workfiles/voynich_model_snapshot_9.15.0.json` pins the model with a checksum that today's data still matches (`904570812b903d2c…`). Registered tests cite that snapshot. **These fields do not change:** lexicon entries (`eva`, `heb`, `de`, `morph`, `layer`, stars, flags) and aliases, rule texts (`focus`, `syntax`, `notes`), mapping, prefix and suffix tables including `fn`, verb paradigm, backtest predictions.

So the archive gets shorter through presentation and the prose around the data, not through the data.

## Steps

Each step is one commit and leaves `npm run check` passing.

4. **Guard and fix.**
   - `freeze-model.js --verify` compares with the newest stored snapshot (now it only looks for the current version). Run it after every step.
   - Export prints "—" for a missing example.
5. **Export.** Lexicon chapter as one table (EVA, Hebrew, gloss, stars, status) instead of a block per entry. Neighbor lists and other derived details stay on the lexicon pages. Target: export under 40,000 words.
6. **Archived open problems.** Convert all nine to `problem`, `findings`, `open`, `method` (220 words each at most). Then remove the old `problem`/`hypothesis` shape from the data type, renderers, Markdown export and importer.
7. **Archived pages and documents.** Intros and notes to budget, method in the closed disclosure:
   - tests: CUT, gibberish, backtest
   - translator, archive overview, summary, references
   - grammar, methodology, language comparison, margin stars, word classes
   - chapter introductions of the two archived documents
8. **Archived API.** Same form as the other endpoints: short description, field table, check link, example with one item per list.
9. **Counter.** `count-words.js` applies the budgets to the archived files too, except the frozen data.

### Release

10. Check both locales in the browser, bump the version, one-line changelog, export the system document. Delete this file.

The English pages can be released before the archive work. Steps 5 and 6 matter most. The changelog must mention the changed API format (numbers, `?locale=`, English by default, also `/api/folios`).

## Decided

- The exported lexicon becomes a table without neighbor lists.

## Later

- Translating the archived pages that show German on English routes.

## Rules

- Nothing may read as support for the model: failed controls, "not tested" and post-hoc labels stay.
- Frozen Type-I tests are not modified.
- "What survives every shortening" (`AGENTS.md`) applies; both locales stay in step where both exist.

## Out of scope

- Frozen or hash-pinned files: model snapshot fields above, designs, gate files, reports, plaintexts, `image_coupling_test/` inputs.
- Image-coding vocabulary in `AUDIT.md`.
- `AUDIT_ARCHIVE.md`, legal pages, folio data, generated files.
- Toolkit `README.md` / `LIESMICH.md`: shipped in `static/downloads/*.zip`; only worth it if the zips are rebuilt anyway.
