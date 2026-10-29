# Step 1 – method test

- `cut_core.py` – the project's `cut.py` (Phase 1) verbatim, without the CLI.
- `verify.py` – compares it with `/api/cut?sampleSize=1000&seed=42`.
- `build_controls.py` – builds the six texts (writes `texts.json`).
- `run_step1.py` – runs CUT and `/api/translate` on all six texts (writes `step1_results.json`).
- `extra2.py` – rare-type vs. non-attested comparison and the Naibbe example.

Expected next to the scripts: `lexraw.json` (`/api/lexicon?raw=true`) and `cut1000.json`. In the parent folder: `wfreq.json` (`/api/lexicon/frequencies?type=words&limit=100000`) and `corpora/naibbe/nathist_ciphertext.txt`.

Run with `python3 -I <script>`; only the standard library is needed.
