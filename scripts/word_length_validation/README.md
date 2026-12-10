# OP1 Toolkit — word-length distribution, reproducible

Tools to test OP1 ("word-length distribution too narrow for free Semitic
morphology") against real reference distributions: Mishnah, Biblical
Hebrew/Aramaic (WLC), Italian (verse + prose), Latin (verse + prose).

## Workflow

```bash
# 1. Download reference corpora (throttled, with progress display)
python3 fetch_all.py

# 2. Analyse against the Voynich corpus (voynich_layers_*.tsv next to stolfi.py)
python3 op1_length_test.py --json results.json

# ...or with the corpus elsewhere:
VOYNICH_DATA=/path/to/workfiles python3 op1_length_test.py --json results.json
```

`op1_length_test.py` expects by default exactly the folder structure that
`fetch_all.py` produces (`reference_corpora/wlc`, `.../mishnah`, `.../italian`,
`.../latin`). If you have your own reference data, each path can be overridden
individually — `python3 op1_length_test.py --help` lists all options.

Two environment variables control the Voynich corpus side, both optional:

- `VOYNICH_TOOLS` — where `stolfi.py` lives. Default: the same directory as
  `op1_length_test.py`. Only needed if `stolfi.py` is elsewhere.
- `VOYNICH_DATA` (or `VOYNICH_CORPUS`) — where the transcription files
  (`voynich_layers_*.tsv`, or a single `.tsv`) are. Default: the directory of
  `stolfi.py`, then the current directory. Only needed if the corpus is
  elsewhere.

If `op1_length_test.py`, `stolfi.py`, and the transcription corpus are all in
the same folder, neither variable is needed.

## Transcription corpus

The transcription files are not bundled with this toolkit. `stolfi.py` reads
the project's collective files `voynich_layers_*.tsv` (all transcriber layers,
one line per transcriber and locus), which the project generates from its folio
data with `node scripts/export-workfiles.js --write` (output in `workfiles/` of
the repository). Where the transcription tradition they belong to is
documented:

- https://www.voynich.nu/ (René Zandbergen, currently maintained version)
- https://www.ic.unicamp.br/~stolfi/voynich/ (Jorge Stolfi's original archive)

Format: `<fXv.P.1;H><TAB>text` per line (locus tag + transcriber code), see
the docstring of `stolfi.py`. For context: the "Interlinear Archive" (Currier,
D'Imperio, Friedman, retyped by Reeds/Guillogly/Guy, merged by Landini, Grove,
Takahashi, Stolfi, maintained by Zandbergen since) has no formal license —
unlike the five reference corpora above. It has been openly distributed across
several independent mirrors since the late 1990s and is used throughout for
research, but without a CC license or explicit release by a single rights
holder.

**Consensus run.** `--layers consensus` reads the majority consensus of the
project's corpus base instead of a transcriber layer: `corpus.py` (bundled,
copied in from `scripts/audit_tools/`) loads the view `text` of
`voynich_corpus.tsv` and checks it against `voynich_corpus.manifest.json`
(spec: `scripts/CORPUS.md`). The published figures are the H-layer run.

## Loading individual sources

Each `fetch_*.py` also runs independently, if only one reference is needed or
a single source is unreachable in your network:

```bash
python3 fetch_wlc.py      --out reference_corpora/wlc      --delay 0.3
python3 fetch_mishnah.py  --out reference_corpora/mishnah  --delay 0.4
python3 fetch_italian.py  --out reference_corpora/italian
python3 fetch_latin.py    --out reference_corpora/latin    --delay 0.3
```

`fetch_all.py --skip <name>` skips a single source — practical when one of
them is blocked by a firewall or simply not needed. Any source name
(`wlc`, `mishnah`, `italian`, `latin`, `extra`) can be skipped.

## Throttling

All downloads run sequentially, never in parallel. Between individual
requests there is a pause by default (`--delay`, in seconds — 0.4 s for
Mishnah [62 files], 0.3 s for WLC [25 files] and Latin [2 files]). Failed
individual downloads are retried up to three times with increasing backoff
and, if they finally fail, are collected and reported at the end — a single
error does not abort the whole run. The Decameron (`fetch_italian.py`) is a
single tarball download (~35 MB), since the GitHub API is often rate-limited
for single-file queries.

No third-party packages needed — `common.py` uses only the Python standard
library (`urllib`), so the scripts run without a prior `pip install`.

## Sources

| File | Origin | Scope |
|---|---|---|
| `reference_corpora/wlc/*.xml` | [openscriptures/morphhb](https://github.com/openscriptures/morphhb), OSIS-XML | 25 books, Hebrew + Aramaic sections |
| `reference_corpora/mishnah/*.txt` | [Sefaria-Export](https://github.com/Sefaria/Sefaria-Export) | 62 core Mishnah tractates, Hebrew/merged, Vilna 1913 edition |
| `reference_corpora/italian/dante_commedia.txt` | [Wikisource](https://it.wikisource.org/wiki/Divina_Commedia), obtained via [IvanBongiorni/…-Dante](https://github.com/IvanBongiorni/TensorFlow2-RNN_text_generator-Dante_DivineComedy) | Divina Commedia, verse, c. 1321 |
| `reference_corpora/italian/boccaccio_decameron.txt` | [pasta41/decameron](https://github.com/pasta41/decameron), Branca edition via the Biblioteca-italiana project (Sapienza Rome) | Decameron, prose, c. 1350 |
| `reference_corpora/latin/*.xml` | [PerseusDL/canonical-latinLit](https://github.com/PerseusDL/canonical-latinLit), TEI-XML | Vergil (Aeneid, verse) + Caesar (De bello Gallico, prose) |

**Why Italian:** The Voynich manuscript is dated by parchment (1404–1438) and
stylistic features mostly to Northern Italy. Italian is therefore the most
obvious vernacular control alongside Latin — not because the project pursues
an Italian-language reading hypothesis, but because the production region
suggests a plausible control language, independent of any hypothesis about the
text's content language.

## Licenses

All five sources were checked individually. In short: WLC and Mishnah are
unrestrictedly usable; Latin and Dante are under CC BY-SA 4.0 (attribution +
share-alike); the Decameron text is a modern critical edition without an
explicit license deed, but is treated as public domain under prevailing
practice — also by other digitization projects. These statements were
carefully researched, but are not legal advice.

| File | License | Obligations on redistribution |
|---|---|---|
| `wlc/*.xml` | Bible text: Public Domain. Lemma/morphology: **CC BY 4.0** | Attribution: *"Original work of the Open Scriptures Hebrew Bible available at https://github.com/openscriptures/morphhb"* |
| `mishnah/*.txt` | **Public Domain** (explicitly declared by Sefaria, no use restrictions) | Recommended, not required: name the source (Sefaria, Vilna 1913 edition) |
| `latin/*.xml` | **CC BY-SA 4.0** | Attribution ("Perseus Digital Library, Tufts University") + share-alike |
| `italian/dante_commedia.txt` | Work: Public Domain (Dante, d. 1321). Transcription: **CC BY-SA 4.0** (Wikisource standard license) | Attribution ("Wikisource, Italian edition") + share-alike |
| `italian/boccaccio_decameron.txt` | Work: Public Domain (Boccaccio, d. 1375). Branca edition (UTET 1956): no active protection remains (Italian law: 20 years for critical editions, expired); the same edition is also listed as "out of copyright" by the Internet Archive | No known legal obligation; naming Branca/UTET as the edition source is recommended |

Ready-made attribution texts for a "Sources & Licenses" page are in
`NOTICES.md`. This toolkit itself (the Python files) is under the MIT
license — see `LICENSE`.

## Known pitfalls (already fixed, documented here)

- **Mishnah:** Vilna page markers (`<i data-overlay="Vilna Pages" data-value="לז:">`)
  in Middot, Kinnim, Peah contain Hebrew numeral letters in their attribute.
  `mishnah_words()` removes HTML tags *before* tokenization — otherwise they
  leak through as bogus short tokens.
- **Italian:** The apostrophe is an elision mark (`l'altra`, `ch'io`), not a
  word boundary. If treated as a separator, every elision breaks into an
  artificial short token fragment plus the following word — affecting ~6% of
  Dante's words and visibly inflating the coefficient of variation.
  `italian_words()` treats it as a word-internal character and does not count
  it itself (analogous to the niqqud handling in Hebrew).
- **Dante specifically:** The metrically conditioned apocope `'l` (for `il`)
  produces genuine one-letter word forms — a verse-specific effect, almost
  absent in Boccaccio's prose. Therefore always use both registers (verse
  *and* prose), never just one.

## Files

```
common.py              shared download/progress/throttling utilities
stolfi.py               Voynich corpus access (tokenizer, locus parser) — project code
fetch_wlc.py            WLC (Hebrew/Aramaic, OSIS-XML)
fetch_mishnah.py        Mishnah (62 tractates, Sefaria)
fetch_italian.py        Dante + Boccaccio
fetch_latin.py          Vergil + Caesar
fetch_extra.py          extended reference corpora (see below)
reference_texts.py      loaders/cleaning for the extended corpora
fetch_all.py            runs all five sequentially
op1_length_test.py      analysis: metrics, window concentration
LICENSE                 MIT license for the code in this directory
NOTICES.md              attribution texts for the reference corpora
```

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
