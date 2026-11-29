# TODO

Open work only. Finished work is in the reports, the test register and git; binding decisions are in `AGENTS.md`. Folder names refer to `scripts/hypothesis_tests/`.

## Word order and repeats

- [ ] Test echo or local copy against the repeats left beyond the line vocabulary in Language A and hand 1 (`replication_contrasts/`, 33 to 43 % of the excess, narrowly above 0). Fix the rule beforehand; only new text or a held-out split is independent.
- [ ] Find a new kind of mechanism for the word-order information (G3, G4): no copy, line-vocabulary, coupling or edge model reaches more than half.
- [ ] Fit a better line-order model with several parameters (across lines, more data); the simple lift models close 36 to 44 % of the gap.
- [ ] Explain why folios and sections have a vocabulary of their own.
- [ ] Test codes below word level that are still open: homophonic or stateful syllable codes, a cipher keeping its table choice over several words (each needs its own design).

## Generator

- [ ] Find an edge rule that hits all four values. A hybrid (layer at paragraph start, separate source at line end) was thought of after the result and needs another text or split.
- [ ] Find the component that makes Zipf α too high (1.04 vs 0.98, held-out half).
- [ ] Explain why per-section coupling overshoots the herbal boundary information and undershoots the biological `y → q` share (check smoothing weight and A/B mix).

## Controls and confounders

- [ ] Add a second scribal-line language (Latin or Old Norse, ideally 15th century, paragraph starts marked); the line-start result is narrow.
- [ ] Measure `y → q` in cosmology, zodiac, stars and hands 3 to 5 (54 % of Language B has no section or only "text only").
- [ ] Separate language class from hand; needs pages with one factor changed.
- [ ] Correct for multiple comparisons across the post-hoc findings (Weg 1 to 7 apply none).

## Image against text

- [ ] Code all 112 remaining sides (about 4.4 million tokens, two AI runs) only if unlike readers agree well enough; the Gemini check failed (39 and 41 %, 80 % required). Then freeze the coupling test before joining codes and text.
- [ ] Build a script measure of drawing shape and separate drawing from writing.
- [ ] Design a test that sees page-specific words, e.g. labels and paragraph first words against repeated plants.
- [ ] Test whether the head token is linked to the illustration (needs plant features, `audit_data/image_coding/`).

## App

- [ ] After the next consensus export, compare the live line-edge hapax rows (`/api/hapax`) with the report values and document differences from the stream (all certain tokens vs. stream B).
