# OP3 Toolkit — conditional entropy (H2), reproducible

Tools to test OP3 ("Voynichese's low second-order entropy is not sufficiently
explained by niqqud vocalization alone") against the real WLC reference text,
and to check how well the project's own grammar-informed pseudo-word
generator (`/api/gibberish/protocol`) reproduces that entropy.

This toolkit deliberately mirrors the structure of the OP1 word-length
toolkit (`word-length-validation.zip`) — same conventions, same corpus
access via `stolfi.py`, same throttled-download approach for the reference
corpus. If you already have `word-length-validation.zip`'s
`reference_corpora/wlc/` downloaded, you can point `--wlc` at that folder
directly instead of fetching it again.

## Workflow

```bash
# 1. Download the WLC reference (25 books, Hebrew + Aramaic, OSIS-XML)
python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3

# 2. Run the analysis (manuscript + WLC, offline; generator comparison online)
python3 op3_entropy_test.py --wlc reference_corpora/wlc --json results.json

# ...corpus elsewhere:
VOYNICH_DATA=/path/to/workfiles python3 op3_entropy_test.py --wlc reference_corpora/wlc

# ...skip the live generator comparison (fully offline run, manuscript vs. WLC only):
python3 op3_entropy_test.py --wlc reference_corpora/wlc --no-generator
```

Two environment variables control the Voynich corpus side, both optional
(same as in the OP1 toolkit):

- `VOYNICH_TOOLS` — where `stolfi.py` lives. Default: the same directory as
  `op3_entropy_test.py`.
- `VOYNICH_DATA` (or `VOYNICH_CORPUS`) — where the transcription files
  (`voynich_layers_*.tsv`, or a single `.tsv`) are. Default: the directory of
  `stolfi.py`, then the current directory.

## What is measured

- **H1** — unigram (grapheme) entropy. Reported as a control value: if H1
  roughly matches between two sides, differences in H2 are not just an
  artifact of a mismatched alphabet/frequency profile.
- **H2** — conditional entropy H(cᵢ | cᵢ₋₁), computed **word-internal only**
  (bigrams never cross a word/token boundary), for three sides:
  1. **Voynich manuscript** — H-layer, `stolfi.py`, same token filter as
     `op1_length_test.py` (`is_certain()`, plain `[a-z]+` tokens).
  2. **WLC Hebrew/Aramaic reference** — three vocalization levels are
     reported, not just two, because the difference matters for the result:
     - *full* — consonants + niqqud + cantillation (te'amim). This is the
       broad definition the OP1 toolkit's own `NIQQUD` regex uses.
     - *niqqud only* — consonants + true vowel points, cantillation accents
       stripped. This is the philologically narrower sense of "niqqud" and,
       empirically, the one that reproduces the previously published OP3
       reference numbers (H2 ≈ 3.34/3.90 bit here vs. 3.272/3.787 bit in the
       existing OP3 text — close enough to be the same measurement, unlike
       the *full* variant, see `NOTICES.md`/README discussion below).
     - *unvocalized* — consonants only.
  3. **Generator** — `GET /api/gibberish/protocol` on
     voynich.kiltau.com, queried live with three different seeds to check
     result stability. This part needs network access to
     `voynich.kiltau.com` (a *different* host than the WLC download, which
     only needs `raw.githubusercontent.com`) and is skipped automatically
     (with a warning) if the request fails, or explicitly with
     `--no-generator`.

## Why three vocalization levels for WLC, not two

The existing OP3 text cites H2 = 3.787 bit (unvocalized) and H2 = 3.272 bit
(vocalized). Reproducing this from scratch with the *broad* niqqud
definition (consonants + niqqud + cantillation, i.e. every combining mark in
the WLC file) gives H2 = 3.691 bit (full) vs. 3.896 bit (unvocalized) — the
right direction, but a visibly different vocalization delta (0.21 bit
instead of 0.52 bit). Splitting cantillation (`\u0591-\u05AF`) from the true
vowel points (`\u05B0-\u05BD`, `\u05BF`, `\u05C1`, `\u05C2`, `\u05C7`) and
using *niqqud only* closes that gap almost completely (H2 = 3.338 bit
vocalized, 0.56 bit delta) — strong evidence that the original OP3
measurement used the narrower definition, even though the existing text does
not say so explicitly. **This toolkit reports all three so the choice is
visible and checkable, instead of silently picking one.**

## Reference corpus

Same source as the OP1 toolkit:

| File | Origin | Scope |
|---|---|---|
| `reference_corpora/wlc/*.xml` | [openscriptures/morphhb](https://github.com/openscriptures/morphhb), OSIS-XML | 25 books, Hebrew + Aramaic sections |

License: Bible text Public Domain, lemma/morphology annotation CC BY 4.0.
See `NOTICES.md` for the full attribution text. This toolkit's own code
(the Python files) is MIT-licensed, see `LICENSE`.

No third-party packages needed — `common.py`/`fetch_wlc.py` use only the
Python standard library (`urllib`).

## Transcription corpus

As with the OP1 toolkit, the Voynich transcription files are not bundled.
`stolfi.py` reads the project's collective files `voynich_layers_*.tsv`,
generated from the project's folio data with
`node scripts/export-workfiles.js --write` (output in `workfiles/` of the
repository). See the OP1 toolkit's README for the transcription tradition and
its licensing status.

**Consensus run.** `--layers consensus` reads the majority consensus of the
project's corpus base instead of a transcriber layer: `corpus.py` (bundled,
copied in from `scripts/audit_tools/`) loads the view `text` of
`voynich_corpus.tsv` and checks it against `voynich_corpus.manifest.json`
(spec: `scripts/CORPUS.md`). The published figures are the H-layer run.

## Files

```
common.py               shared download/progress/throttling utilities (from OP1 toolkit)
stolfi.py                Voynich corpus access (tokenizer, locus parser) — project code
corpus.py                corpus base reader (consensus run) — project code
fetch_wlc.py             WLC (Hebrew/Aramaic, OSIS-XML) — from OP1 toolkit
fetch_extra.py           extended reference corpora (see below) — shared with OP1/Zipf toolkits
reference_texts.py       loaders/cleaning for the extended corpora — shared with OP1/Zipf toolkits
op3_entropy_test.py      analysis: H1/H2 for manuscript, WLC (3 vocalization levels), extended corpora, generator
LICENSE                  MIT license for the code in this directory
NOTICES.md               attribution texts for the reference corpora
```

## Known caveat

The live generator comparison depends on the current state of
`/api/gibberish/protocol`, i.e. on however many of the 59 grammar rules are
formalized in it at query time (see OP5) — its H2 value is expected to
change as rule coverage grows, unlike the manuscript/WLC numbers, which are
fixed reference measurements.

## Extended reference corpora

`fetch_extra.py` downloads further reference texts into `reference_corpora/`;
`reference_texts.py` loads them (same cleaning in all three toolkits). Every
analysis script picks them up automatically from `--extra`
(default `reference_corpora`) and skips any source that is missing.

```bash
python3 fetch_extra.py --out reference_corpora --delay 0.3
python3 fetch_extra.py --only onkelos naibbe     # single sources
```

| Folder | Text | Role |
|---|---|---|
| `mishneh_torah/` | Maimonides, Mishneh Torah (12th c.), 88 books | medieval Hebrew, close in time to the manuscript |
| `onkelos/` | Targum Onkelos, 5 books, Yemenite vocalization | Aramaic sample 16x larger than WLC's |
| `judeo_arabic/` | Maimonides, Guide for the Perplexed, Judeo-Arabic original | Arabic language in Hebrew script |
| `arabic/` | Ibn al-Bayṭār, al-Jāmiʿ (13th c., pharmacology) | Arabic language in Arabic script |
| `latin_medieval/` | Macer Floridus (verse herbal, 11th c.), Gesta Romanorum (prose, 14th c.) | medieval Latin control |
| `hawaiian/` | Baibala Hemolele (1868) | natural-language control with very low conditional entropy |
| `greek/` | Dioscorides, De materia medica (1st c., herbal), Wellmann edition | non-Semitic control in a third alphabet |
| `naibbe/` | Naibbe ciphertext of Pliny, Naturalis historia | cipher control in EVA |

Judeo-Arabic against Arabic separates script from language; Judeo-Arabic
against Hebrew separates language from script. In Judeo-Arabic the geresh
(ד׳, ת׳, …) marks Arabic letters and is removed without discarding the word;
in Hebrew texts a geresh or gershayim marks an abbreviation and the word is
skipped. See `reference_texts.py` for all cleaning rules and `NOTICES.md` for
licenses (OpenITI is CC BY-NC-SA 4.0).
