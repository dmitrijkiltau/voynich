# Pass condition: a coder of a different model (written before it was started)

26.11.2026. One run, C3, with Claude Opus 5.5 on the same ten pages, vocabulary and instructions as C1 and C2.
No human coder is available.

Agreement between unlike models counts as adequate only if, in **both** comparisons (C3 with C1, C3 with C2),
1. at least 80 % of all codes agree (16 variables x 10 pages), and
2. at least 8 variables reach Cohen's kappa 0.6 or more.

Both models come from the same maker, so shared errors remain possible and a pass does not show that the codes
are correct.

## Amendment of 28.11.2026 (written before C3 was started)

C3 is run with an AI model of another maker, chosen by the maintainer, instead of Claude Opus 5.5. Model and
version are taken from the coder's report. Pages, vocabulary and pass condition are unchanged. The instructions
given to the coder are in `C3_instructions.md`: the same vocabulary file as C1 and C2, with a new wrapper text
because this coder works outside the project. If it cannot run `folio_crop.py`, that is recorded as a deviation.
The remark above about the same maker then no longer applies.

## Note of 28.11.2026 (written before any comparison of C3 codes with C1 or C2)

A first attempt (coding agent in VS Code, model not named in its report) was discarded before any comparison: it ran
inside the project and used project images instead of the task folder, so it could reach folio descriptions and the
C1 and C2 sheets, and its sheets did not have the required format. The maintainer deleted its files.

The run that counts as C3 was made with Gemini (Google) from the zipped task folder. Model version not known. All
ten sheets pass the format check and are marked blind. Its file was delivered under another name and renamed to
`C3_batch02.yaml`; the content is unchanged.

Deviation: the enlarged detail views were not completed for all ten pages, because the coder reached its execution
step limit. Its report does not say for which pages they were made. It capped some confidences for this reason;
confidence does not enter the pass condition.

The run is not repeated or refined, whatever the comparison shows.

## Result of 28.11.2026: not passed

File judged: `C3_batch02.yaml` as delivered (SHA-256 `297fffe7d9adbde8e4d4ad7d3c5d71666e547cc8ee499dcb82b43715aac50a3a`).

| Comparison | Codes agreeing (required 80 %) | Variables with kappa 0.6 or more (required 8) |
|---|---|---|
| C3 with C1 | 62 of 160 (39 %) | 0 |
| C3 with C2 | 65 of 160 (41 %) | 0 |

C1 with C2 on the same pages: 146 of 160 (91 %).

### Found after the comparison (exploratory, does not change the result)

The notes of eight sheets describe another page of the set than the one named; only f29v and f53r fit. Each note
fits exactly one page, and the images of the task folder are identical to the project's. Sheet label -> page
described: f31v->f28v, f28v->f27v, f27v->f19r, f19r->f95r2, f95r2->f15r, f15r->f36r, f36r->f40r, f40r->f31v. The
mapping was read from the notes and images by the comparing session (Claude Sonnet 5.5, not a coder), which had
already seen the scores.

With the sheets moved to the pages they describe (temporary copy, delivered file unchanged), the condition is still
not met: 108 of 160 (68 %) with C1 and 113 of 160 (71 %) with C2; 6 and 7 variables reach kappa 0.6. Reaching it in
both comparisons: root_color, stem_count, leaf_color, flower_presence, flower_count_class, plant_height_fraction
(printed as 0.60); with C2 also root_form.

Lowest in both: flower_color, leaf_arrangement, leaf_shape, overpainting, then leaf_margin and flower_form. extras
has kappa 0.00. Whether this comes from the definitions, the model or the missing detail views cannot be separated
with this run.
