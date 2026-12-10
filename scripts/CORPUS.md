# CORPUS.md: the corpus base

Every count of the manuscript, in the app and in every script, reads one base: the loci of the folio JSONs, classified once, in manuscript order, with one consensus reading. A statistic names the **view** it reads; it never filters loci or tokens on its own. This file is the only home of the definition. Other documents link here.

| Part | Home |
|---|---|
| Class rules and overrides | `voynich-svelte/src/lib/locus-classes.data.js` |
| Base and views (app) | `voynich-svelte/src/lib/corpus.js` (`CORPUS`, `corpusView()`, `corpusPage()`) |
| Export | `node scripts/export-workfiles.js --write` → `workfiles/voynich_corpus.tsv` + manifest |
| Reader (scripts) | `scripts/audit_tools/corpus.py`, copied into the kits by `scripts/sync-kits.py` |
| Guard | `node scripts/check-corpus.js`, `python3 scripts/audit_tools/corpus.py --verify` |

## 1. Loci and classes

A locus is one entry of `transcriptions.paragraphs` in a folio JSON (Landini–Stolfi interlinear: `P1.1`, `L2.12`, `C3.1`, …). Every locus gets one class:

| Class | Meaning |
|---|---|
| `text` | running text |
| `label` | isolated word or short unit beside a drawing |
| `circle` | writing along a ring |
| `radial` | writing along a radius |

Rules, first match wins:

1. **Override** for a folio and letter (`LOCUS_CLASS_OVERRIDES`). Today: R on f66r and f76r is `text` (lines of 8 to 14 words with paragraph openers; line-start signature like P).
2. **Documented letter** (voynich.nu `transcr.html`): P → `text`, T → `text` with role `title`, L → `label`, C → `circle`, R → `radial`.
3. **Every other letter** (S B X Y Z W Q U V D O I N M K F t b m) is classed per folio and letter from the data: median locus length of the group at least 3 tokens (`TEXT_MIN_MEDIAN_TOKENS`) → `text`, else `label`. These letters are undocumented or mixed per folio.

Groups of rule 3 that are `text` (all others are `label`):

| Folio | Letters |
|---|---|
| f116r, f86v3 | Q |
| f66r | W |
| f67v1, f68r1 | Y |
| f68r2 | U |
| f68v3 | B, I, O, S |
| f69r | S |
| f70r1, f70r2 | I |
| f83r | X, Z |
| f84v | N |
| fRos | D, N, V |

Borderline (median exactly 3): f67v1 Y, f83r X, fRos D. A change of class goes into `LOCUS_CLASS_OVERRIDES` with a reason, never into code. A cross-check against the ZL IVTFF transliteration (documented locus types) is not done.

**Roles.** A `text` locus has role `line`, or `title` for T. All 39 T loci follow a line that already closes its paragraph with `=`: they are separate title units, outside the paragraphs and outside the position counts.

## 2. Order, paragraphs, units

- **Order:** folios in manuscript order (`extFolioOrder`, fRos at f85v), loci in page order (JSON order, which follows the transcription's line numbers). Never sorted by letter.
- **Paragraph:** a run of `text` lines (role `line`) on one page, closed by a token marked `=`. A page starts a new paragraph. Ids are `<folio>#<n>` (`f1r#1`). Titles, labels and rings have no paragraph.

| Unit | Meaning | Flags |
|---|---|---|
| line | one locus | `lineStart`, `lineEnd` |
| segment | a `-` delimited part of a line (drawing interruption) | app: `phraseStart`, `phraseEnd`; scripts: `segment_start`, `segment_end` |
| paragraph | see above | `paragraphStart`, `paragraphEnd` |

## 3. Tokens

- **Consensus:** majority reading over all transcribers (`deriveParagraphInfo()` in `eva-utils.js`; Python port `stolfi.paragraph_consensus()`, identical on every locus by `selftest_local.py`).
- **Citable:** agreed by more than half of the transcribers of the locus (ties are not citable).
- **Uncertain:** the consensus reading carries `?`, or the word contains `*` or `?`. Counts include uncertain tokens; only `textCertain` drops them.

## 4. Views

| View | Loci | Tokens | Read by |
|---|---|---|---|
| `all` | every locus | all | word frequencies `count`, lexicon, concordance, CUT sample pool |
| `text` | `text` (lines and titles) | all | Zipf, entropy, word-length and slot runs on the consensus |
| `textCertain` | `text` | certain only | hapax register (text lines), edge check (OP-A; text lines only) |
| `positions` | `text` lines (no titles) with at least 2 tokens | all | line, segment and paragraph edge counters of the frequencies |
| `labels` | `label` | all | label studies |
| `rings` | `circle` and `radial` | all | ring and radial studies |

A view drops loci that end up without tokens. Current size (export of the manifest):

| View | Loci | Tokens |
|---|---|---|
| `all` | 5,333 | 38,829 |
| `text` | 4,104 | 35,219 |
| `textCertain` | 4,101 | 32,251 |
| `positions` | 4,061 | 35,108 |
| `labels` | 1,042 | 1,262 |
| `rings` | 187 | 2,348 |

Occurrences outside `positions` are counted as `nonParagraphCount` in the word frequencies; their edges are not counted.

## 5. Files

| File | Content |
|---|---|
| `workfiles/voynich_corpus.tsv` | one row per locus, every class, base order: `locus`, `class`, `role`, `paragraph`, `tokens` |
| `workfiles/voynich_corpus.manifest.json` | per view: loci, tokens, SHA-256 of the token stream (`<folio>.<locus>\t<word> <word> …\n` per locus) |
| `workfiles/voynich_wordfreq.json` | word counts of the views `all` and `text` |
| `workfiles/voynich_folios.json` | folio metadata (language class, hand, quire, subject) |

Token syntax: `word[?][:agreed/total][!][-|=][{plant}]`: `?` uncertain, `!` not citable, `-` segment end, `=` paragraph end.

**Frozen files.** Pre-registered packages pin the SHA-256 of these files. They are never edited or regenerated; the export does not write them:

| File | Pinned by |
|---|---|
| `workfiles/voynich_konsens.tsv` (export 9.16.0) | equal size, head removal, image coupling, language split, mechanism, page repetition, reversible code 1 and 2, word-order paths |
| `workfiles/voynich_folio_meta.json` | image coupling, language split, mechanism, page repetition, word-order paths |
| `scripts/audit_tools/stolfi.py`, `hypothesis_tests/word_order_paths.py`, `head_removal_test/head_removal.py`, `mechanism_test/mech.py` | the code hashes in `frozen/design.json` of equal size, image coupling, language split and mechanism, and page repetition |

Results of frozen packages keep their own base (stream B of the 9.16.0 export: all non-L loci, letter order). Older figures that are not frozen keep their published value and name their base (H layer, or the word-frequency bag); a consensus rerun sits next to them.

## 6. Reading the base in scripts

```python
import corpus                        # scripts/audit_tools/corpus.py or a kit copy
corpus.verify()                      # rebuilt views equal the manifest, else it fails
for loc in corpus.load('text'):      # dict: folio, locus, cls, role, paragraph, tokens
    ...
corpus.words('text'); corpus.lines('positions'); corpus.paragraphs()
corpus.language_classes(); corpus.text_line_keys()
```

No script parses a workfile of the manuscript itself. Transcriber layers (`voynich_layers_*.tsv`, `stolfi.py`) are read only for layer comparisons, filtered to `corpus.text_line_keys()`.

## 7. Changing the base

1. Change a rule or override in `locus-classes.data.js`.
2. `node scripts/export-workfiles.js --write`, then `python3 scripts/audit_tools/corpus.py --verify` and `node scripts/check-corpus.js`.
3. Live figures follow on their own; figures stored in data files and reports are re-measured through their update workflows.
4. One changelog line names the change of base.

## 8. Decisions (2026-12-10)

1. Word statistics read `text` by default; labels are a different register.
2. Uncertain tokens count; only `textCertain` drops them.
3. Rings and radial text are not `text` (their starts carry about half the line-start signature of P).
4. Long blocks of undocumented letters are `text`, by the median rule.
5. Classes come from the data rule with overrides; the ZL cross-check is optional and not done.
6. Older non-frozen figures keep their value and name their base.
