# Image and text: paint patterns and vocabulary of the herbal pages

- Date: 2026-11-26
- Design frozen: `frozen/design.json`, SHA-256 `71439a34cbfc680a92add257c6268131274b32f329c37bb49fd2ec7e6cf3b4cd`; measured once, repetition byte-identical (`result.json`)
- Data version: consensus export, API 9.16.0, stream B, running text; page images of `voynich-svelte/static/folios/images`
- Blind to text: image features by script from the images alone; see Disclosure in `DESIGN.md`
- Scope: 105 herbal folio sides, language A and B, 12 strata (language, hand, gathering)

## Question
Do herbal pages painted in a similar pattern share more vocabulary than other pairs, beyond language, scribe, gathering, distance in the manuscript and page length?

## Method
Paint share (green, blue, red) in a 4 x 3 grid per page; vocabulary similarity weighted towards rare words; 3,043 pairs with the same language and scribe, without pages of the same sheet or facing each other; residualised rank correlation; images permuted inside their stratum (10,000); 200 synthetic Markov-2 texts as a second null. Power was checked first on synthetic text; the first design (323 pairs, 40-word samples) failed the gate and was replaced before anything was measured on the manuscript text.

## Results

| Test | Pairs | r | p | Synthetic text, 95 % band | Link shown |
|---|---|---|---|---|---|
| Primary: paint pattern, across gatherings | 3,043 | −0.045 | 0.18 | −0.071 to 0.067 | no |
| Secondary: colour shares only | 3,043 | −0.031 | 0.32 | −0.051 to 0.059 | no |
| Secondary: paint pattern, inside gatherings | 323 | −0.060 | 0.32 | −0.117 to 0.118 | no |

**Verdict: no link shown.**

Sensitivity of the primary test (synthetic, planted link, 60 runs per point): detected at p < 0.05 in 0 % of runs without a link, 10 % with 2.5 % of each page's words tied to its paint cluster, 73 % with 5 %, 100 % with 10 %.

## Prediction check
1. No link by the primary test: correct.
2. |r| below 0.08: correct (0.045).
3. No secondary test below p 0.05: correct.

## Deviations from the plan
- `scripts/AUDIT.md` (track C) couples frozen human or model image codings with the text. Those codings do not exist yet (only a non-blind pilot of two pages), so the image side here is a script measure of paint. It is not the coded test of the protocol and does not replace it.
- The design was changed once before freezing, after the power gate failed (see `GATE.md`, `power.json`, `power_variants.json`).

## Interpretation (labelled)
Pages that look alike in paint do not use more alike vocabulary. If the text named colours, plant groups or other properties that go with the paint in about a tenth of its words, the test would have seen it. This does not show that the text is unrelated to the drawings.

## Limits
- Paint is not botany: shapes, leaf forms and roots are not measured; brown paint and unpainted drawings are missed (pages with under 0.5 % paint are left out). The paint may be later or by another person than drawing or text.
- Words that name one plant only (a name repeated on its page) create no similarity between pages and cannot be detected by this design.
- Links on a few percent of the words would usually be missed.
- One section, one text measure, one image measure. Layout of the drawing shapes the layout of the text.
- Sittings inside a gathering are not controlled beyond distance and sheet.

## Files
`DESIGN.md`, `GATE.md`, `image_features.py`, `features.json`, `data.py`, `coupling.py`, `power.py`, `power.json`, `power_variants.py`, `power_variants.json`, `freeze.py`, `frozen/`, `run_test.py`, `result.json`, `image_coupling_befunde.md`
