# Task: code the drawings on ten manuscript pages

You are an independent coder. For each of ten photographed pages you describe what is drawn, using a fixed list
of values. Your result is one file, `C3_batch02.yaml`, plus a short report, `C3_report.md`.

## Rules that keep your coding independent

1. Use only the files in this folder. Do not open other folders, search the web, or look up the manuscript, these
   pages or their plants.
2. Do not read, transcribe or interpret the writing on the pages. Do not identify plants.
3. If you recognise the manuscript, or remember descriptions or identifications of these pages, do not use them.
   Code only what you see.
4. If a transcription, a plant identification, a description of a page by somebody else, or anybody else's coding
   comes into view, set `blind: broken` on the affected sheets and say in `notes` what you saw.
5. Work out every code yourself. Do not ask for hints about any page.

## Files

| File | Content |
|---|---|
| `vocabulary_used.md` | the procedure, the sheet template, the variables with their allowed values and the rules. Follow it exactly. |
| `f31v.webp` and the other images | one photograph per page, named by its page id |
| `folio_crop.py` | optional helper that cuts and enlarges parts of an image |

## Pages, in this order

`f31v`, `f15r`, `f27v`, `f95r2`, `f29v`, `f53r`, `f19r`, `f36r`, `f28v`, `f40r`

- A photograph can show edges of neighbouring pages. They are not coded.
- `f95r2` is one panel of a fold-out and has been cut out for you. Judge heights against this panel.

## Looking at the images

View each whole page first, then every plant part (root, stem, leaves, flowers or fruits) in an enlarged detail.
If you can run Python (it needs Pillow), run this inside this folder:

```bash
mkdir -p crops
export VOYNICH_BLIND=1
python3 folio_crop.py f31v.webp --grid --out crops/f31v_grid.jpg
python3 folio_crop.py f31v.webp --box 0.1 0.6 0.9 1.0 --scale 2 --sharpen --out crops/f31v_root.jpg
```

The grid image shows coordinates from 0 to 1; `--box` takes left, top, right, bottom in those coordinates. The
comments inside the script are in German and mention other file locations; the two commands above are all you need.
If you cannot run code, enlarge the images in whatever way you can and say so in the report.

## Filling in the sheets

Where `vocabulary_used.md` refers to files you do not have, use these values:

- `coder: C3`
- `module: herbal`
- `data_version: "Voynich consensus export · API 9.16.0 · 2026-11-15"` (copy exactly)
- `date`: today, as `YYYY-MM-DD`
- `folio`: the page id as listed above

`C3_batch02.yaml` holds ten sheets, separated by lines containing only `---`. The codes in the template of
`vocabulary_used.md` are syntax examples, not a reading of any page.

Check before you hand in:

- ten sheets, in the order above;
- every sheet has all 16 variables, in the order of the template;
- every value is in double quotes and is one of the values listed for that variable; `extras` is a list;
- `confidence` is 1, 2 or 3;
- no keys other than those in the template; `notes` is optional, in English and purely descriptive.

If a drawing does not fit any value, use `unclear` (or the value the vocabulary gives for such cases) and describe
the difficulty in the report. Do not invent values and do not change the rules.

## Report `C3_report.md`

A few lines each:

1. Your model name and exact version, and the tool or app you ran in.
2. How you viewed the images (script, built-in zoom, whole image only).
3. Anything that could affect your independence, including recognising a page.
4. Variables or definitions that were hard to apply.
