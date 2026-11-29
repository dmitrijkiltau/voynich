# Plan: shorter, denser text

Status 2026-11-29. Site texts and developer docs are shortened (the developer docs uncommitted). Writing rules and budgets are in `AGENTS.md`; `node scripts/count-words.js` lists what is over.

## Remaining

**Release.** Check the site in the browser in both locales. Then bump the version, add one-line changelog entries and run `node scripts/export-test-figures.js --write` and `node scripts/export-system.js --write`.

## Later

- Archived Hebrew model: its texts, data, documents and API descriptions (most of what `count-words.js` still lists).
- Entropy, slot-grammar and word-length contents appear to be German only, so English pages would show German. Confirm in the browser, then add English, written short.
- The English system document shows German corpus labels in its entropy table, one of them with an API path (`entropy.data.js`).
- The archived model's Markdown export prints "undefined" for some grammar examples.

## Out of scope

- Frozen or hash-pinned files: designs, gate files, reports, plaintexts, `image_coupling_test/` inputs.
- Image-coding vocabulary in `AUDIT.md` (agreement results depend on its wording).
- `AUDIT_ARCHIVE.md`, legal pages, folio data, generated files.
- Toolkit `README.md` / `LIESMICH.md`: shipped in `static/downloads/*.zip`; only worth it if the zips are rebuilt anyway.
