# Image and text: do herbal pages with similar paint patterns share more vocabulary?

**Design hash (SHA-256 of `frozen/design.json`):** see `frozen/design.sha256`

**Status:** frozen, not yet measured. Register verdict: undecided.

**Disclosure.** The observed statistic has not been computed for any design. A first design (Jaccard overlap of 40-word samples, pairs inside one gathering) failed the power gate of `GATE.md` (written before the power run): with a planted link on 10 % of the words it detected it in 18 % of runs (`power.json`). Three variants were then compared on synthetic text only (`power_variants.json`), and V3 below is the one that passes the gate. The colour thresholds and the crop of the images were set by looking at eight page images and their colour masks, and checked on nearest neighbours by image similarity; no text value per page was computed or viewed for that. The conversation in which this was designed had seen many aggregate text statistics of the manuscript.

## 1. Question
Do two herbal pages whose drawings are painted similarly (colours and where they sit on the page) also share more vocabulary than other page pairs, beyond language class, scribe, gathering, distance in the manuscript and page length?

## 2. Pages and strata
Herbal folio sides of language A or B with a page image, a known scribe hand, at least 0.5 % detected paint and at least 40 running-text words: **105 pages**. Stratum = language class, hand, gathering, with at least 4 pages (12 strata, listed in `power.json`). Left out: five sides without a single-page image, pages almost without detected paint (this includes pages painted only in brown, which the colour rules do not capture).

## 3. Pairs, text measure and nuisance
- Pairs: all pairs of pages with the same language class and hand, **across gatherings**, without pages of the same leaf, the same sheet (bifolio) or facing each other: **3,043 pairs**.
- Text similarity: cosine of the two page vocabularies (running text of the consensus export, stream B), each word type weighted by log(105 / number of pages that contain it).
- Removed from both similarities by regression on ranks: one indicator per pair of strata, the logarithm of the distance in manuscript order, and the sum and difference of the logarithms of the two word counts.

## 4. Image measure
`image_features.py` reads only the page images: share of pixels classed as green, blue or red paint (hue, saturation and value rules in `features.json`) in a 4 x 3 grid over the inner 80 % x 88 % of the photograph. Similarity: cosine of the square-rooted 36 values. Ink, parchment, ochre and pale bleed-through fall below the rules. The file records a SHA-256 of every image.

## 5. Statistic and null
- Statistic r: correlation of the two residualised rank vectors.
- Null: the images are permuted among the pages inside their stratum (10,000 permutations, seed 20261126), text and pairs fixed. Two-sided p with +1.
- Second null: 200 synthetic texts (order-2 glyph Markov chain per language class, same word counts per page) with the real images; 95 % band of r.

## 6. Decision rules
- Primary (one test): **a link is shown** if p < 0.05, r > 0 and r lies above the 97.5 % quantile of the synthetic texts. Otherwise **no link shown**.
- Secondary, reported without a verdict: the same with the similarity of the three total colour shares (no layout), and the 36-value similarity with pairs inside one gathering only (variant V2).
- A link would show that vocabulary varies with paint pattern under these controls. It would not show what the text says, nor that the text describes the plant: painting and writing sittings finer than a gathering remain possible causes.
- Register verdict: undecided.

## 7. Sensitivity (synthetic, from `power_variants.json`, 60 runs per point)
A share of each page's words taken from a 20-word list tied to the page's paint cluster (8 clusters) is detected at p < 0.05 in: 0 % of runs without a link, 10 % at a share of 0.025, 73 % at 0.05, 100 % at 0.10. "No link shown" therefore speaks against links of about a tenth of the words or more, of this kind; it says nothing about weaker ones. Without a link the mean r on synthetic text was −0.014.

## 8. Prediction (before the run; the author knows aggregate text results, not this statistic)
1. No link is shown by the primary test.
2. |r| of the primary test is below 0.08.
3. Neither secondary test reaches p < 0.05.

## 9. Limits
- Paint is not botany: the measure sees colours and their placement, not shapes. Brown paint and drawings without paint are missed. The paint may have been added later or by another person than the drawing or the text.
- Page layout: where the drawing sits also shapes where the text sits.
- Language class, hand and subject are held fixed by the pairing; sittings inside a gathering are not.
- One section (herbal), one text measure.
