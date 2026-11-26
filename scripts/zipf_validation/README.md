# Zipf Toolkit — rank-frequency reference curves, reproducible

Computes the static reference curves of the validation page's Zipf
section: rank-frequency statistics of the Hebrew, Aramaic and Arabic
references and of the non-Semitic controls (Italian, Latin, Hawaiian, Greek,
Naibbe ciphertext), size-matched to the Voynich corpus. The Voynich curves
(all, Currier A, Currier B) and the generator control are computed live by
the site (`/api/zipf`) from the current transcription data.

## Workflow

```bash
# 1. Download the reference corpora (throttled, with progress display)
python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3
python3 fetch_mishnah.py --out reference_corpora/mishnah --delay 0.4
python3 fetch_italian.py --out reference_corpora/italian
python3 fetch_latin.py --out reference_corpora/latin --delay 0.3
python3 fetch_extra.py --out reference_corpora --delay 0.3

# 2. Compute the reference statistics
python3 zipf_reference.py --wlc reference_corpora/wlc --mishnah reference_corpora/mishnah --json zipf.json
```

Only the Python standard library is needed. Users of the OP1 toolkit
(`word-length-validation.zip`) can point `--wlc` / `--mishnah` at its
existing `reference_corpora/` folders instead of downloading again.

## Method

- **Tokens:** consonantal orthographic words as written, proclitics
  (ו, ה, ב, כ, ל, מ, ש) attached; niqqud and cantillation stripped. WLC: Hebrew
  sections only (morph attribute `H…`). Mishnah: cleaned as in the OP1 toolkit
  (HTML tags, headers, Bible references and abbreviations removed).
  Controls: Latin-script texts as lower-cased letter runs (Italian keeps the
  elision apostrophe word-internal), Greek without accents, breathings and
  iota subscript, Naibbe ciphertext as EVA tokens.
- **Size matching:** about 38,000 tokens per corpus, taken as equal contiguous
  blocks from the middle of every book/tractate (shorter books contribute in full).
  Corpora below the sample size are left out (Macer Floridus, 13,967 tokens),
  except the Naibbe ciphertext, which is used in full (34,764 tokens).
  Type counts, hapax share and the tail of the curve depend strongly on corpus size; the Voynich consensus
  corpus has ~39,000 tokens.
- **Zipf exponent α:** least-squares fit of ln(frequency) on ln(rank) over
  ranks 1–1000, restricted to types occurring at least twice (the hapax
  plateau would otherwise flatten the slope). R² is the goodness of that fit.
- **Curve:** relative frequency (count / tokens) at log-spaced ranks
  (step factor 1.12) plus the last rank.

These definitions must stay identical to the site's runtime implementation,
otherwise live and reference curves are not comparable.

## Limits

Zipf's law holds for almost every natural language and for many non-linguistic
processes, too. A Zipf-like curve is therefore a necessary, not a sufficient,
sign of language: it rules out simple memoryless generators, but it does not
identify a language. Differences in α and type-token ratio mainly reflect
morphology and orthography (e.g. Hebrew writes proclitics attached to the word,
which multiplies word types).

See `NOTICES.md` for licenses and attribution of the reference corpora; the
toolkit code itself is MIT-licensed (`LICENSE`).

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

## Prose with scribal lines: ReM

The other reference texts do not keep the line breaks of a manuscript. The Reference Corpus of Middle High
German (ReM, version 2.1, CC BY-SA 4.0, see `NOTICES.md`) does: pages, columns and scribal lines, with
words divided at line ends marked. It serves as a control for statistics that depend on line position.

```bash
# from the repository root; 111 MB download, about 1.2 GB extracted
python3 scripts/zipf_validation/fetch_rem.py --out reference_corpora/rem
```

`rem_lines.read(path, split="as_written" | "joined")` returns the lines of one file as lists of words;
`rem_lines.header(path)` its metadata (genre `P` prose, `V` verse, `U` charter; topic; excerpted folios).

Structure as of 2026-11-26 (used by `scripts/hypothesis_tests/scribal_line_test/`, which pins a hash of its 26 files): 406 texts. Manuscripts of genre `P` with at
least 15,000 transcribed forms, punctuation included: 25 (about 12,900 to 22,000 words each without it).
With the medical text `M302` (Bartholomäus, about 11,800 words) the 26 have 57,603 lines and 402,542 words.
In the 25, about one line in six ends inside a word. Voynich stream B has 38,476 tokens. Points a test design has to settle before measuring (the scribal-line test fixed them for its run):

- Size: every text is smaller than the Voynich stream, and hapax figures depend on size. Compare at equal token counts.
- Divided words: `as_written` turns fragments into words of their own at both line edges, `joined` removes them. Report both.
- Several texts are excerpts of a manuscript (header field `extract`); their lines are real, the pages are not all consecutive.
- Interlinear versions (`M188`, `M188Y`) and texts that alternate with Latin (`M242`, `M244`) may not count as ordinary prose.
- Large initials are marked only rarely, so the corpus is no control for paragraph starts.

