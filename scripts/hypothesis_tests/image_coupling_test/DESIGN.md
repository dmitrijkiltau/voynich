# Image and text: do herbal pages with similar paint patterns share more vocabulary?

**Design hash (SHA-256 of `frozen/design.json`):** see `frozen/design.sha256`

**Status:** frozen, not yet measured. Register verdict: undecided.

**Disclosure.** This is not the first measurement of this question on this text. The same statistic, text measure
and pairing rules had been run once with a paint measure that missed much of the pale paint and cut drawings at
the page margin (r −0.045, p 0.18, no link shown); that measure was replaced because of the flaw, seen on the page
images, and the run was removed. The statistic is therefore taken over, not chosen blind. The page frames and the
colour rules of the present measure were set by looking at page images and their colour masks only (frames on all
122 pages; rules tried on twelve of them, then checked on all); no text value per page was computed or viewed for
that. The conversation in which this was designed had seen many aggregate text statistics of the manuscript.

## 1. Question
Do two herbal pages whose drawings are painted similarly (colours and where they sit on the page) also share more vocabulary than other page pairs, beyond language class, scribe, gathering, distance in the manuscript and page length?

## 2. Pages and strata
Herbal folio sides of language A or B with a page image, a known scribe hand, at least 0.5 % detected paint and at least 40 running-text words, in strata (language class, hand, gathering) of at least 4 pages: **112 pages** in 12 strata. Left out of the 122 measured sides: one with almost no detected paint, three without a known hand, six in smaller strata. Five fold-out sides have no single-page image and are not measured.

## 3. Pairs, text measure and nuisance
- Pairs: all pairs of pages with the same language class and hand, **across gatherings**, without pages of the same leaf, the same sheet (bifolio) or facing each other: **3,580 pairs**.
- Text similarity: cosine of the two page vocabularies (running text of the consensus export, stream B), each word type weighted by log(112 / number of pages that contain it).
- Removed from both similarities by regression on ranks: one indicator per pair of strata, the logarithm of the distance in manuscript order, and the sum and difference of the logarithms of the two word counts.

## 4. Image measure
`image_features.py` reads only the page images and the page frames of `page_frames.json` (the parchment page in each photograph). Inside the frame, resized to 900 pixels in width, every channel is divided by the page's median colour, so that colour is judged against the parchment of the same page. A pixel counts as green (hue 70 to 185 degrees, saturation at least 0.13), blue (185 to 260, at least 0.20) or red (340 to 24, at least 0.25) paint if its value lies between 0.12 and 0.97 and at least 5 of its 3 x 3 neighbourhood match. Image feature of a page: the share of each colour in a 4 x 3 grid over the frame. Similarity: cosine of the square-rooted 36 values. Ink, parchment, brown and ochre paint and most bleed-through fall outside the rules. The file records a SHA-256 of every image.

## 5. Statistic and null
- Statistic r: correlation of the two residualised rank vectors.
- Null: the images are permuted among the pages inside their stratum (10,000 permutations, seed 20261126), text and pairs fixed. Two-sided p with +1.
- Second null: 200 synthetic texts (order-2 glyph Markov chain per language class, same word counts per page) with the real images; 95 % band of r.

## 6. Decision rules
- Primary (one test): **a link is shown** if p < 0.05, r > 0 and r lies above the 97.5 % quantile of the synthetic texts. Otherwise **no link shown**.
- Secondary, reported without a verdict: the same with the similarity of the three total colour shares (no layout), and the 36-value similarity with pairs inside one gathering only.
- A link would show that vocabulary varies with paint pattern under these controls. It would not show what the text says, nor that the text describes the plant: painting and writing sittings finer than a gathering remain possible causes.
- Register verdict: undecided.

## 7. Sensitivity (synthetic, `power.json`, 60 runs per point; gate in `GATE.md`, passed)
A share of each page's words taken from a 20-word list tied to the page's paint cluster (8 clusters) is detected at p < 0.05 in: 0 % of runs without a link, 13 % at a share of 0.025, 87 % at 0.05, 100 % at 0.10. "No link shown" therefore speaks against links of about a tenth of the words or more, of this kind; it says little about weaker ones. Without a link the mean r on synthetic text was −0.007.

## 8. Prediction (before the run; informed by the earlier run named above)
1. No link is shown by the primary test.
2. |r| of the primary test is below 0.08.
3. Neither secondary test reaches p < 0.05.

## 9. Limits
- Paint is not botany: the measure sees colours and their placement, not shapes. Brown and ochre paint and drawings without paint are missed, very pale paint can be missed, strong bleed-through and dark stains at page edges can count. The paint may have been added later or by another person than the drawing or the text.
- The page frames were read by hand from the photographs.
- Page layout: where the drawing sits also shapes where the text sits.
- Language class, hand and subject are held fixed by the pairing; sittings inside a gathering are not.
- One section (herbal), one text measure.
