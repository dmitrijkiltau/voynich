# Hypothesis tests — controlled tests of 28.10.2026

Scripts, frozen designs and reports of the tests behind the validation page's
**model comparison** (`model-comparison.data.js`, `TEST_REGISTER`). Each folder
is the test package as it was run; the German reports (`*_befunde.md`,
`*ergebnis*.md`, `DESIGN*.md`, `ERGEBNIS*.md`) are the original write-ups.

| Folder | `TEST_REGISTER` id | Question | Result |
|---|---|---|---|
| `encoding_test/` | `encoding` | Does Hebrew/Aramaic text, encoded into EVA with the project mapping, produce Voynich statistics? | No — H2 2.87–3.46 bit vs. 2.12 |
| `method_test_step1/` | `method-step1` | Does the reading pipeline read the manuscript better than texts without a Hebrew message? | No — Markov-2 ≈ Voynich, Naibbe close behind |
| `blind_coherence_test/` | `blind-coherence` | Do translated Voynich passages read as more coherent than translated controls? | No — pre-registered rule: closed |
| `naibbe_cipher_test/` (`frozen/`) | `naibbe-hebrew` | Does Hebrew plaintext in the same verbose cipher reproduce the manuscript better than Latin? | Equivalent |
| `naibbe_cipher_test/` (`frozen2/`) | `naibbe-genesis` | Is the small Hebrew lead on Zipf α and hapax share specific to Hebrew? | No / unclear |
| `reversible_code_test/` | `reversible-code` | Does a complete, uniquely decodable Hebrew→EVA code reproduce Voynich statistics better than the Naibbe control? | No — worse on 5 of 6 (H2 2.86 bit, positional binding 0.31, mean length 8.2) |
| `reversible_code_test_2/` | `reversible-code-2` | Does the same code with the model's documented prefixes and suffix (affix wins over letters at the word edge) reproduce Voynich statistics better than Naibbe? Designed after test 1. | No — worse on 5 of 6, absolute bound met on 1 of 6 (H2 2.95 bit, positional binding 0.30) |
| `mechanism_test/` | `mechanism-test` | Can a plaintext-free mechanism (copy-mutate, template, spelling variants), calibrated on Language A, predict hapax share and Zipf α on Language B better than Naibbe and Markov-2? | Undecided — all three equivalent to Naibbe; the A-trained Markov-2 chain hits α and hapax equally well |
| `equal_size_test/` | `equal-size` | Is the pair (hapax share, α) of the manuscript out of reach of natural language, Naibbe and Markov-2 when size and window type are the same for all texts? | Undecided: Dante, Greek and Judeo-Arabic match both values at 30,000 tokens; the manuscript's hapax share is above all 13 natural texts (0.68 vs. at most 0.65); Naibbe 0.43, Markov-2 0.72 |
| `language_split_test/` | `language-split` | Is the H2 and positional-binding difference between Language A and B still there when the subject is the same? | Undecided: inside herbal pages the H2 difference shrinks from 0.17 to 0.03 bit (p 0.35), positional binding from 0.08 to 0.04 (p 0.048); inside Language B the subject effect (herbal vs. biological, H2 0.31 bit) is larger than A vs. B; hand 1 vs. 2/5 stays inseparable from the class |

`validation_9.12.0_befunde.md` is the review of the entropy and Zipf checks
that led to these tests.

## Toolkit modules

The tests reuse `h1_h2()` (entropy toolkit) and `zipf_stats()` (Zipf toolkit).
`entkit/entropy_validation` and `zipfkit/zipf_validation` are symlinks to the
toolkits in `scripts/`, laid out the way `naibbe_cipher_test/metrics.py` and
the encoding test (`ENC_BASE`) expect them.

Test 2 ran with rebuilt copies of both functions (`naibbe_cipher_test/rekonstruiert/`),
because the originals were not available in that session. Checked against the
originals on 28.10.2026:

- `h1_h2()` — identical output (H1, H2, character and word counts) on all test sets.
- `zipf_stats()` — the rebuilt version fits ranks 1–1000 including types that occur
  once; the original stops at the first type with frequency 1. Both give the same α
  as long as at least 1,000 types occur twice or more. Every stored run of Test 1 and
  Test 2 has at least 2,960 such types (Voynich samples about 2,400), so all published
  values hold. Do not reuse the rebuilt `zipf_stats()` on small corpora.

## Integrity

`naibbe_cipher_test/frozen*/design.json` pins the SHA-256 of every plaintext, of
`metrics.py` and of `naibbe_core.py`; `design.sha256` pins the design itself.
`run_test.py` / `run_test2.py` refuse to run if any of them changed. Verify the
designs themselves with:

```bash
cd naibbe_cipher_test/frozen && sha256sum -c design.sha256 && cd ../frozen2 && sha256sum -c design.sha256
```

All design, plaintext, `metrics.py` and `naibbe_core.py` hashes were re-checked
after archiving here (28.10.2026): all match.

## Inputs not included

- Greshko's Naibbe repository (`naibbe_repo_dl/`: `naibbe_tables.csv`, Pliny and
  Dante sources) — https://github.com/greshko/naibbe-cipher. The frozen
  plaintexts are included, so only `naibbe_tables.csv` is needed to re-run the
  cipher (its hash is in `design.json` as `tables_sha256`).
- `wfreq.json` = `GET /api/lexicon/frequencies?type=words&limit=100000`,
  `lexraw.json` = `GET /api/lexicon?raw=true`, `lex.json` = `GET /api/lexicon`.
- Reference corpora — `reference_corpora/` at the repository root (git-ignored), fetched with the `fetch_*.py` scripts of `scripts/zipf_validation/` (commands in `AGENTS.md`). The equal-size test pins a hash of every corpus.
- The blind test's rating files (`bewertungen_rater1..3.csv`).

See `NOTICES.md` for the sources and licenses of the included plaintexts.
