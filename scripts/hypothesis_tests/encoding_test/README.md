# Encoding test – Hebrew/Aramaic → EVA via the project mapping

Encodes the reference corpora into EVA with the project's own mapping and measures them exactly like the validation page.

## Layout under `ENC_BASE`

`ENC_BASE` defaults to this folder. It must contain:

- `entkit/entropy_validation/` – unzipped `entropy-validation.zip`
- `zipfkit/zipf_validation/` – unzipped `zipf-validation.zip`
- `corpora/` – the reference corpora: `wlc/`, `onkelos/`, `mishneh_torah/`, `naibbe/`. Fetch them with the Zipf toolkit's `fetch_wlc.py` and `fetch_extra.py`; the entropy toolkit's `fetch_wlc.py` has a broken import.
- `lex.json` – `GET /api/lexicon`
- `wfreq.json` – `GET /api/lexicon/frequencies?type=words&limit=100000`

## Scripts

| Script | Purpose |
|---|---|
| `heb2eva.py` | Strict inverse of `/api/mapping`. Every gap in the table is listed in `DEFAULT_GAPS` and can be switched. |
| `lexmodel.py` | Encoder calibrated on the lexicon's own eva↔heb pairs: Viterbi/hard-EM alignment, argmax or sampled output. |
| `cv.py` | 5-fold check of how well each encoder reproduces held-out lexicon entries. |
| `run_encoded.py` | Main run: H1/H2, mean word length, I(glyph;position), Zipf α/R²/hapax. Writes `results_seed0.json`. |
| `robust.py` | Sensitivity checks for the open table choices and for sampling seeds. |
| `reverse.py`, `reverse_ctrl.py` | Decode direction: Voynich → Hebrew through the lexicon, plus the restricted-vocabulary control. |
| `letters.py` | Hebrew letter frequencies: lexicon vs. decoded Voynich vs. Mishneh Torah vs. WLC. |

Run everything with `python3 -I <script>`. Only the standard library is needed.
