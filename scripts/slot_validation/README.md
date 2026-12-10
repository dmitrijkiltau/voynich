# OP2 Toolkit — slot-grammar positional binding, reproducible

Tools to test OP2 ("certain EVA glyphs are statistically confined to specific
word positions — Tiltman/Stolfi slot grammar") by (1) quantifying the
positional binding on the glyph level, (2) checking how much of it the
project's own documented morphology (R41 prefix/suffix shells) explains, and
(3) calibrating the word- and root-level result against two independent
Hebrew reference corpora — Biblical Hebrew (WLC) and Mishnaic Hebrew
(Sefaria) — since Mishnaic Hebrew, not Biblical Hebrew, is the project's
core-hypothesis target language.

`fetch_mishnah.py` (bundled unchanged from the OP1 word-length toolkit — same
62 core tractates, Hebrew/merged, six Sedarim, from the Sefaria export) and
`common.py` (its throttled-download helper) are reused as-is. The WLC
reference does **not** reuse OP1/OP3's `fetch_wlc.py` — it needs the full
`openscriptures/morphhb` repo as a single ZIP, so this toolkit bundles its
own `fetch_wlc_zip.py` instead of the per-book XML fetcher.

Also bundled: `stolfi.py` and `corpus.py`, copied in from `scripts/audit_tools/`, and
`morphology.py` (project code, see "Requirements" for what that does and
doesn't cover license-wise) — this toolkit does not need anything copied in
manually.

## Workflow

Two fetch scripts, then nine analysis scripts, run roughly in this order
(each analysis script writes its own `op2_*.json` into the current
directory; later steps read some of the earlier JSON):

```bash
# 0. one-time setup — fetch the two reference corpora
python3 fetch_wlc_zip.py --out morphhb.zip
python3 fetch_mishnah.py --out mishnah --delay 0.4

# 1. glyph-level positional distribution (I(Glyph;Position), per-glyph KL)
python3 op2_slots.py                     # -> op2_step1.json

# 2. does the documented morphology (R41) explain the binding? (naive strip)
python3 op2_strip.py                     # -> op2_step2.json

# 2b. same comparison, length-stratified (removes the length confound)
python3 op2_strat.py                     # -> op2_step2b.json

# 3. calibrate against Biblical Hebrew (WLC), heuristic affix stripper
python3 op2_hebrew.py                    # -> op2_step3.json

# 3b. same, using the WLC's own morpheme segmentation instead of a heuristic
python3 op2_hebrew2.py                   # -> op2_step3b.json

# ch-/sh- status question (Randallograph? shell? artefact of the strip?)
python3 op2_ch.py                        # -> op2_ch.json  (run from inside this directory, see caveat)

# correction: lexically CONDITIONED strip instead of the naive one in step 2
# (a prefix/suffix is only removed when the remainder is independently
# attested as a standalone corpus type) — supersedes op2_strip.py's numbers
python3 op2_fix.py                       # -> op2_fix.json

# Mishnaic Hebrew calibration (needs op2_fix.json for the Voynich reference row)
python3 op2_mishnah.py                   # -> op2_mishnah.json

# 4. formal slot model (licensed positions per glyph) + restrictiveness
python3 op2_model.py                     # -> op2_step4.json
```

`op2_fix.py` and `op2_mishnah.py` hold the corrected/final numbers for the
step-2/3 comparison — `op2_strip.py`'s and `op2_hebrew.py`'s original results
turned out to be biased (see "Known caveats") and are kept only as the paper
trail, not as citable current numbers.

## What is measured

- **op2_slots.py** — `I(Glyph;Position)` in bit: how much of the positional
  entropy `H(Pos)` is predictable from glyph identity alone, over the H-layer
  full-token corpus. Also per-glyph KL divergence from the corpus position
  marginal ("slot binding" of that glyph) and its INI/MED/FIN share.
- **op2_strip.py / op2_strat.py** — the same MI, recomputed on the *root*
  after stripping the maximal R41-valid prefix chain and one known suffix,
  against (a) the full tokens of the same set and (b) a length-matched
  placebo trim — separates "morphology explains the binding" from
  "shortening a string mechanically raises MI".
- **op2_hebrew.py / op2_hebrew2.py** — the identical measure on the WLC
  Hebrew/Aramaic consonantal skeleton, once with a heuristic affix stripper
  (`op2_hebrew.py`) and once using the WLC's own `/`-segmented morpheme
  codes (`op2_hebrew2.py`), so the Voynich side isn't compared against a
  guess at Hebrew morphology.
- **op2_fix.py / op2_mishnah.py** — the *conditioned* strip (a prefix/suffix
  is removed only if the remainder is itself an attested corpus type),
  applied symmetrically to Voynich, WLC and the Sefaria Mishnah export,
  length-stratified and pooled.
- **op2_model.py** — states the slot grammar as an explicit constraint set
  `SLOT(g) ⊆ {INI, MED, FIN}` (a class is licensed when it carries ≥ 1% of a
  glyph's occurrences) and reports **coverage** (share of real strings that
  conform) and **restrictiveness** (share of random permutations of the same
  glyph multiset that still conform — lower means the grammar forbids more),
  for Voynich full tokens/roots and Hebrew words/roots.
- **op2_ch.py** — four independent tests (line-position binding, bare-
  counterpart existence, R41-shell ordering, shared-residue overlap with
  `sh-`) plus an explicit confound check, to decide whether root-initial
  `ch-` is a real morpheme, a phonotactic constraint, or an artefact of the
  stripper's own asymmetry.

## Requirements

None of the analysis scripts take command-line arguments; each writes its
output JSON to the current directory. All project code they need is bundled:

- **`mapping.json`** — frozen snapshot of the project's own `/api/mapping`
  (v9.9.7), used for longest-match-first glyph segmentation.
- **`stolfi.py`** — project corpus library (tokenizer, locus parser),
  copied in from `scripts/audit_tools/stolfi.py`. Reads the project's
  collective transcription files `voynich_layers_*.tsv`; see "Transcription
  corpus" below.
- **`corpus.py`** — reader of the project's corpus base, copied in from
  `scripts/audit_tools/corpus.py`. `--consensus` (both scripts) reads the
  text lines of `voynich_corpus.tsv` instead of the H layer and writes
  `op2_step1_consensus.json` / `op2_ch_consensus.json` beside the published
  H-layer results (spec: `scripts/CORPUS.md`).
- **`morphology.py`** — the prefix/suffix strip inventory of the OP2
  analysis (`R41_INVENTORY`, `_CHAIN_STRIP`, `_KNOWN_SUFFIXES`, the R66
  c-bank step `_cxh_step`, …), imported by `op2_strip.py`, `op2_fix.py` and
  `op2_ch.py`. It is **not** the CUT: the CUT lives in
  `scripts/audit_tools/cut.py` (a port of the app's `cut.utils.js`) and uses
  other prefix/suffix lists. The inventory used to live inside an older
  `cut.py` (before that file became a port of the app's CUT) and is kept
  verbatim, because the published OP2 figures were measured with it;
  switching to the app's lists changes the stripped roots and therefore the
  numbers.
- **`common.py`** / **`fetch_mishnah.py`** — throttled-download helper and
  Sefaria fetcher, copied in unchanged from the OP1 word-length toolkit.
- **`fetch_wlc_zip.py`** — fetches `morphhb.zip`, the full
  `openscriptures/morphhb` repo as one ZIP (not the per-book XML folder
  `fetch_wlc.py` in the OP1/OP3 toolkits produces). Used by
  `op2_hebrew.py`, `op2_hebrew2.py`, `op2_fix.py`, `op2_model.py`,
  `op2_mishnah.py`.

Two reference corpora still need fetching before the analysis scripts can
run (not bundled — see "Workflow" above and "Reference corpora" below):

- **`morphhb.zip`** — `python3 fetch_wlc_zip.py --out morphhb.zip`.
- **`mishnah/` folder** — `python3 fetch_mishnah.py --out mishnah`, 62 core
  Hebrew/merged tractates, six Sedarim, from the Sefaria export.
  `mishnah_index.json` in this folder is a frozen snapshot of the filtered
  `books.json` index (title → GCS URL) from the original session —
  informational only, not read by any script and not part of the download
  ZIP; re-fetch with `fetch_mishnah.py` rather than relying on it, since the
  Sefaria export can change.

## Transcription corpus

`stolfi.py` reads the project's collective files `voynich_layers_*.tsv` (one
line per transcriber and locus, `<folio>.<locus>;<siglen><TAB><raw EVA line>`;
all matching files are merged). They are not bundled: they are generated from
the project's folio data by `node scripts/export-workfiles.js --write` in the
repository (output in `workfiles/`). Where `stolfi.py` looks, first hit wins:

1. env `VOYNICH_DATA` or `VOYNICH_CORPUS` (a directory with the files, or a
   single `.tsv`),
2. the directory of `stolfi.py`,
3. the current working directory,
4. `/mnt/project`, `/mnt/user-data/uploads`.

No hit is an error, never a silent empty corpus. Example:
`VOYNICH_DATA=../../workfiles python3 op2_slots.py`.

## Reference corpora

| File | Origin | Scope |
|---|---|---|
| `morphhb.zip` (fetch, not bundled) | [openscriptures/morphhb](https://github.com/openscriptures/morphhb), OSIS-XML | WLC, Hebrew + Aramaic |
| `mishnah/*.txt` (fetch, not bundled) | [Sefaria-Export](https://github.com/Sefaria/Sefaria-Export), Vilna edition 1913 | 62 core tractates, Hebrew/merged, six Sedarim |

License: WLC text Public Domain, lemma/morphology annotation CC BY 4.0;
Mishnah text Public Domain (Sefaria digitization, no use restrictions). See
`NOTICES.md` for the full attribution text. This toolkit's own analysis code
(the `op2_*.py` / `fetch_*.py` files written for it) is MIT-licensed, see
`LICENSE` — that does **not** cover `stolfi.py`/`morphology.py` (project
code, `stolfi.py` copied in from `audit_tools/`), `common.py`/`fetch_mishnah.py` (copied in
from the OP1 toolkit, under that toolkit's own MIT license), or the
reference corpora themselves.

No third-party Python packages needed — everything uses the standard
library.

## Download

The downloadable ZIP offered in the app (`/downloads/slot-validation.zip`,
linked from the OP2 section on `/validation`) contains exactly this
directory's scripts and docs — `mapping.json`, `stolfi.py`,
`morphology.py`, `common.py`, the `fetch_*.py` and `op2_*.py` scripts, `README.md`,
`LIESMICH.md`, `LICENSE`, `NOTICES.md` — but **not** the frozen
`op2_*.json` result files or `mishnah_index.json`, since those are this
session's own output, not part of a fresh, runnable toolkit.

## Files

```
mapping.json           frozen snapshot of /api/mapping (v9.9.7) — glyph inventory + longest-match order
mishnah_index.json     frozen Sefaria books.json filter result (title -> GCS URL) — informational, see above (not in the download ZIP)
stolfi.py               Voynich corpus access (tokenizer, locus parser) — project code, from audit_tools/
morphology.py           R41 prefix/suffix strip inventory of the OP2 analysis (frozen, not the CUT) — project code
common.py               shared download/progress/throttling utilities — from the OP1 toolkit
fetch_wlc_zip.py        fetches morphhb.zip (whole-repo WLC archive)
fetch_mishnah.py        fetches the 62 core Mishnah tractates (Hebrew/merged) — from the OP1 toolkit
op2_slots.py            step 1: glyph x position MI, per-glyph KL, position marginal
op2_strip.py             step 2: naive maximal strip, root vs. full vs. placebo MI (superseded, see op2_fix.py)
op2_strat.py             step 2b: same comparison, length-stratified
op2_hebrew.py            step 3: WLC calibration, heuristic affix stripper (superseded, see op2_hebrew2.py)
op2_hebrew2.py           step 3b: WLC calibration, using the WLC's own morpheme segmentation
op2_fix.py                correction: lexically conditioned strip (Voynich + WLC, symmetric)
op2_mishnah.py            Mishnaic Hebrew calibration, same conditioned strip; needs op2_fix.json
op2_model.py              step 4: formal slot model (coverage / restrictiveness)
op2_ch.py                 ch-/sh- morpheme-or-artefact question (4 tests + confound check)
LICENSE                 MIT license for the code written for this toolkit
NOTICES.md              attribution text for the reference corpora
op2_step1.json … op2_step4.json, op2_fix.json, op2_ch.json, op2_mishnah.json
                         frozen results from the v9.9.7 session (2026-08-03) — re-running overwrites them, not in the download ZIP
```

## Known caveats

- The frozen `op2_*.json` results and the figures in the app were measured on
  the older transcription files (before v9.13.0). A re-run on the current
  collective files gives slightly different numbers: step 1 has 33,074 instead
  of 32,646 tokens and I(Glyph;Position) = 0.7153 instead of 0.7128 bit; step 2
  gives 0.7153 / 0.4541 / 0.3495 bit (full / root / placebo) instead of
  0.7128 / 0.4537 / 0.3489. The WLC/Mishnah steps were not re-run.
- `op2_strip.py`'s and `op2_hebrew.py`'s numbers are known-biased (see
  `op2_fix.py`'s docstring): the original Voynich strip was unconditioned
  while the WLC segmentation was lexically determined, which inflated the
  apparent Voynich root-level anomaly. Use `op2_fix.py` / `op2_mishnah.py`
  for citable root-level numbers; the earlier two scripts are kept only as
  the paper trail.
- The Mishnah export carries no morphological annotation, so root extraction
  there (`op2_mishnah.py`) always uses the conditioned-strip heuristic, never
  lexical segmentation — a deliberate methodological choice (keeps Voynich
  and Mishnah symmetric), not a limitation to fix.
- The root-level anomaly is **not settled**: `op2_fix.py`'s MI and
  `op2_model.py`'s restrictiveness disagree at the root level (MI says
  Voynich is still more bound; restrictiveness says it's about the same).
  See OP2 in `open-problems.data.js` for the current status.
