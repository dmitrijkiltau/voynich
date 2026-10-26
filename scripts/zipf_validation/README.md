# Zipf Toolkit — rank-frequency reference curves, reproducible

Computes the static Hebrew reference curves of the validation page's Zipf
section: rank-frequency statistics of the Westminster Leningrad Codex (WLC)
and the Mishnah, size-matched to the Voynich corpus. The Voynich curves
(all, Currier A, Currier B) and the generator control are computed live by
the site (`/api/zipf`) from the current transcription data.

## Workflow

```bash
# 1. Download the reference corpora (throttled, with progress display)
python3 fetch_wlc.py --out reference_corpora/wlc --delay 0.3
python3 fetch_mishnah.py --out reference_corpora/mishnah --delay 0.4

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
- **Size matching:** about 38,000 tokens per corpus, taken as equal contiguous
  blocks from the middle of every book/tractate (shorter books contribute in full). Type counts, hapax share and
  the tail of the curve depend strongly on corpus size; the Voynich consensus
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
