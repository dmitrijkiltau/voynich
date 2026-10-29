# Validation 9.12.0 – Entropy & Zipf: findings and corrections

Source: live `/api/entropy` and `/api/zipf` (both report `version: 9.12.0`), plus `entropy-validation.zip` and `zipf-validation.zip`.
Zipf α checked by reconstructing the rank-1…1000 fit from the published curves; all 11 values reproduce within ±0.007.

## 1. Key numbers

### Entropy (word-internal, all corpora with the same `h1_h2()`)

| Corpus | H1 | H2 | ΔH2 vs. Voynich |
|---|---|---|---|
| Voynich H-layer | 3.860 | 2.122 | – |
| Naibbe (Pliny, EVA) | 3.868 | 2.001 | −0.121 |
| Generator (3 seeds) | 3.811 | 2.451 | +0.329 |
| Hawaiian | 3.355 | 2.573 | +0.451 |
| Aramaic WLC, niqqud | 4.757 | 3.150 | +1.028 |
| Latin (Macer / Gesta) | 4.066 / 4.020 | 3.150 / 3.160 | +1.03 |
| Targum Onkelos, niqqud | 4.649 | 3.165 | +1.043 |
| Hebrew WLC, niqqud | 4.833 | 3.338 | +1.216 |
| Semitic/Arabic, unvocalized | 4.19–4.51 | 3.65–3.90 | +1.53 to +1.77 |

### Zipf (≈38k tokens, size-matched, fit over ranks 1–1000 with f ≥ 2)

| Corpus | Tokens | α | R² | Types/Tokens | Hapax/Types |
|---|---|---|---|---|---|
| Voynich (all) | 39,144 | **1.011** | 0.979 | 0.201 | **0.664** |
| Naibbe | 34,764 | 0.922 | 0.974 | 0.161 | 0.409 |
| Judeo-Arabic | 38,000 | 0.906 | 0.990 | 0.226 | 0.622 |
| Hebrew/Aramaic/Arabic (5 corpora) | ~38,000 | 0.816–0.840 | 0.992–0.997 | 0.22–0.27 | 0.53–0.62 |
| Generator control | 39,144 | 0.405 | 0.972 | 0.553 | 0.691 |

## 2. Unambiguous findings

**B1 – Naibbe is the closest fit on H1, H2, α and R², but not on vocabulary.**
- Naibbe is closer to Voynich than any Semitic corpus on H1/H2 (ΔH2 0.12 vs. ≥ 1.03), on α (0.92 vs. ≤ 0.91) and on R² (0.974 vs. ≥ 0.989).
- On the hapax share, Naibbe is clearly off (0.41 vs. Voynich 0.66). The Semitic corpora are closer (0.53–0.62).
- Naibbe's sample is the smaller one (34.8k tokens). A smaller sample would normally raise the hapax share, so its gap is understated if anything.
- Neither model fits all metrics.

**B2 – Voynich α = 1.011 is not "textbook" relative to the comparison corpora.**
- Measured with the identical method, every natural-language reference lies at 0.816–0.906, and Naibbe at 0.922.
- Voynich is steeper than all of them and has lower R² than every Semitic corpus. That means more curvature: a heavy head (*daiin* alone is 2.3 %) together with a heavy hapax tail.

**B3 – The Naibbe fit is built in.**
- The Naibbe ciphertext is designed to imitate Voynich statistics and is measured in the same EVA alphabet.
- It is a competing hypothesis, not a neutral control. Yet the chart groups it in the same "Kontrollen" color as Latin, Hawaiian and the generator.

**B4 – Currier A and B are not size-matched.**
- A has 11,565 tokens and B has 24,382; the references have ≈ 38,000.
- The Zipf README itself states that α, type counts and hapax share depend strongly on corpus size. So the A/B values are comparable neither with each other nor with the references.

**B5 – The entropy script's docstring is stale.**
- Lines 19–21 of `op3_entropy_test.py` define "Vocalized" as niqqud plus cantillation.
- The page, the API and the script's own output use niqqud without cantillation (`NIQQUD_ONLY`).

**B6 – `GET /api/validation/zipf` returns HTTP 500.**
- The neighboring unknown paths `/api/validation` and `/api/validation/entropy` return 404, so this one path errors instead of answering 404.

**B7 – The alphabet size is computed but not published.**
- `h1_h2()` returns `alphabet_size`, but `/api/entropy` omits it.
- Without it, H1/H2 cannot be read across corpora. Hawaiian's low H2 is mainly a small-alphabet effect.

## 3. Corrections

| # | Where | Change |
|---|---|---|
| K1 | Entropy chart legend + `stats[].highlight` | Give Naibbe its own category, e.g. `highlight: "cipher"`, legend label "Chiffre-Modell (Naibbe)". Keep only the generator, Latin and Hawaiian under "Kontrollen". |
| K2 | Zipf page text | Replace "follows Zipf's law almost by the textbook (α = 1.01)" with a statement relative to the references. Suggested wording: "Voynich follows a Zipf-like distribution (α = 1.01, R² = 0.979); measured the same way, the reference corpora lie at α = 0.82–0.91, the Naibbe ciphertext at 0.92. Voynich is steeper than all of them." |
| K3 | `/api/zipf` + Zipf page | Show `hapax/types` and `types/tokens` per series as a table. These are the metrics where Naibbe diverges (B1). |
| K4 | `/api/zipf` (A/B) | Additionally compute A/B from equal-sized samples, e.g. B subsampled to 11,565 tokens, or mark A/B as "not size-matched". |
| K5 | `op3_entropy_test.py`, docstring lines 19–21 | Make it state: "Vocalized" = consonants + true vowel points (niqqud, `NIQQUD_ONLY`), cantillation excluded; the "full" variant is reported separately. |
| K6 | API router | Return 404 for unknown paths under `/api/validation/*`. |
| K7 | `/api/entropy` `stats[]` | Add the field `alphabet` (= `alphabet_size`) and show it on the page. |

## 4. Not unambiguous – please check

- **Voynich base.** Entropy uses the H-layer with `is_certain()`; the Zipf README speaks of the "Voynich-Konsenskorpus" (≈ 39k tokens). If these really are different bases, the page should say so.
- **Version.** Both endpoints already report `9.12.0`. If the version number "not yet updated" refers to the site or the docs, those differ from the API.

## 5. Open next test (from B1/B3)

Encode Hebrew/Aramaic plaintext into EVA via `/api/mapping` (including the prefix and ligature rules), then measure H1, H2, α and the hapax share on the result.

- If that lands near Voynich, the encoding layer explains the H2 gap for the Hebrew hypothesis just as it does for Naibbe/Latin.
- If it stays far off, the H2 gap remains unexplained under the Hebrew hypothesis.

Without this test, the H2 gap remains an open counter-indication.
