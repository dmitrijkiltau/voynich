# C3 report (as returned by the coder, passed on by the maintainer)

## 1. Model, version and environment

Model: Gemini (exact build/version identifier is not exposed in the runtime environment).

Tool / App: Gemini collaborator interface with Python code execution (ds_python_interpreter).

## 2. How images were viewed

Extracted voynich-c3-coder.zip into the local workspace and viewed the full page images (f31v, f15r, f27v, f95r2, f29v, f53r, f19r, f36r, f28v, f40r).

Automated detail crops (folio_crop.py) could not be completed across all ten pages because the execution step limit was reached before generating and inspecting individual zoomed crops for every page.

## 3. Factors affecting independence

The pages belong to the Voynich manuscript herbal section, which is recognizable from the script and drawing style, though no external sources, transcriptions, or plant identifications were consulted or used; coding followed only the visual appearance on the page images.

Because individual zoomed detail crops were not completed for all ten folios prior to hitting the step limit, confidence is capped at 2 or 1 where fine detail verification was cut short.

## 4. Variables and definitions hard to apply

`leaf_count_class` and `leaf_arrangement` on drawings with overlapping foliage, dense clusters, or ambiguous leaf-versus-bract/pod boundaries (such as f40r, f53r and f95r2).

`flower_form` and `flower_color` when drawings combine multiple distinct structures or show small or partially shaded blossoms or closed capsules (f15r, f40r, f95r2).

`root_form` when a drawn root blends characteristics of a swelling or base and branching or fibrous strands (f15r, f19r, f28v, f40r).
