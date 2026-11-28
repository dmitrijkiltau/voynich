# Image and text: paint patterns and vocabulary of the herbal pages

- Date: 2026-11-28
- Design frozen: `frozen/design.json`, SHA-256 `4138302460c23040aa7fa6576e28e46038b65f4ebd650927c00805369679eb36`; measured once (`result.json`); a second run agrees within a relative tolerance of 1e-9
- Data version: consensus export, API 9.16.0, stream B, running text; page images of `voynich-svelte/static/folios/images`
- Blind to text: page frames and image features from the images alone; see Disclosure in `DESIGN.md`
- Scope: 112 herbal folio sides, language A and B, 12 strata (language, hand, gathering)

## Question
Do herbal pages painted in a similar pattern share more vocabulary than other pairs, beyond language, scribe, gathering, distance in the manuscript and page length?

## Method
Paint share (green, blue, red) in a 4 x 3 grid over the parchment page, colour judged against the parchment of the same page; vocabulary similarity weighted towards rare words; 3,580 pairs with the same language and scribe, without pages of the same sheet or facing each other; residualised rank correlation; images permuted inside their stratum (10,000); 200 synthetic Markov-2 texts as a second null. Power was checked first on synthetic text.

## Results

| Test | Pairs | r | p | Synthetic text, 95 % band | Link shown |
|---|---|---|---|---|---|
| Primary: paint pattern, across gatherings | 3,580 | −0.043 | 0.16 | −0.062 to 0.044 | no |
| Secondary: colour shares only | 3,580 | −0.033 | 0.18 | −0.052 to 0.046 | no |
| Secondary: paint pattern, inside gatherings | 383 | 0.035 | 0.53 | −0.100 to 0.087 | no |

**Verdict: no link shown.**

Sensitivity of the primary test (synthetic, planted link, 60 runs per point): detected at p < 0.05 in 0 % of runs without a link, 13 % with 2.5 % of each page's words tied to its paint cluster, 87 % with 5 %, 100 % with 10 %.

## Prediction check
1. No link by the primary test: correct.
2. |r| below 0.08: correct (0.043).
3. No secondary test below p 0.05: correct.

## Deviations from the plan
- `scripts/AUDIT.md` (track C) couples frozen human or model image codings with the text. Those codings do not exist yet for all pages, so the image side here is a script measure of paint. It is not the coded test of the protocol and does not replace it.

## Interpretation (labelled)
Pages that look alike in paint do not use more alike vocabulary. If the text named colours, plant groups or other properties that go with the paint in about a tenth of its words, the test would have seen it. This does not show that the text is unrelated to the drawings.

## Limits
- The statistic was not chosen blind: see Disclosure in `DESIGN.md`.
- Paint is not botany: shapes, leaf forms and roots are not measured; brown and ochre paint and unpainted drawings are missed (pages with under 0.5 % paint are left out). Very pale paint can be missed, strong bleed-through and dark stains at page edges can count. The paint may be later or by another person than drawing or text.
- The page frames were read by hand from the photographs.
- Words that name one plant only (a name repeated on its page) create no similarity between pages and cannot be detected by this design.
- Links of a few percent of the words or less would often be missed.
- One section, one text measure, one image measure. Layout of the drawing shapes the layout of the text.
- Sittings inside a gathering are not controlled beyond distance and sheet.

## Files
`DESIGN.md`, `GATE.md`, `image_features.py`, `page_frames.json`, `features.json`, `data.py`, `coupling.py`, `power.py`, `power.json`, `freeze.py`, `frozen/`, `run_test.py`, `result.json`, `image_coupling_befunde.md`
