#!/usr/bin/env python3
"""Paint features of page images (DESIGN.md section 4). Reads images only, never any transcription.

Writes features.json: per folio the share of pixels classed as green, blue or red paint in a 4 x 3 grid over
the inner part of the photograph (margins cut off to drop the background and neighbouring leaves).
Parchment, brown ink, ochre paint and pale bleed-through fall below the thresholds.

    python3 image_features.py --images <folder> --meta <voynich_folio_meta.json> --out features.json
    python3 image_features.py --images <folder> --mask f002r f009v --out masks.png      # visual check
"""
import argparse, hashlib, json, os, re

import numpy as np
from PIL import Image

COLORS = ['green', 'blue', 'red']
ROWS, COLS = 4, 3
CROP = (0.10, 0.06, 0.90, 0.94)          # inner part of the photograph: left, top, right, bottom
WIDTH = 900                              # working width in pixels
# hue in degrees, minimum saturation, value range
RULES = {'green': ((70, 185), 0.25, (0.15, 0.85)),
         'blue': ((190, 265), 0.22, (0.15, 0.90)),
         'red': ((342, 14), 0.45, (0.15, 0.85))}


def image_path(folder, folio):
    m = re.match(r'f(\d+)([rv]\d*)$', folio)
    if not m:
        return None
    path = os.path.join(folder, f'f{int(m.group(1)):03d}{m.group(2)}.webp')
    return path if os.path.isfile(path) else None


def masks(path):
    """Boolean mask per colour class over the cropped, resized image, and the image itself."""
    im = Image.open(path).convert('RGB')
    w, h = im.size
    im = im.crop((int(CROP[0] * w), int(CROP[1] * h), int(CROP[2] * w), int(CROP[3] * h)))
    im = im.resize((WIDTH, round(WIDTH * im.height / im.width)), Image.LANCZOS)
    hsv = np.asarray(im.convert('HSV'), dtype=np.float32)
    hue, sat, val = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    out = {}
    for name, ((lo, hi), s_min, (v_lo, v_hi)) in RULES.items():
        in_hue = (hue >= lo) & (hue <= hi) if lo < hi else (hue >= lo) | (hue <= hi)
        out[name] = in_hue & (sat >= s_min) & (val >= v_lo) & (val <= v_hi)
    return out, im


def features(path):
    m, _im = masks(path)
    vec = []
    for c in COLORS:
        mask = m[c]
        ys = np.linspace(0, mask.shape[0], ROWS + 1).astype(int)
        xs = np.linspace(0, mask.shape[1], COLS + 1).astype(int)
        vec += [float(mask[ys[i]:ys[i + 1], xs[j]:xs[j + 1]].mean()) for i in range(ROWS) for j in range(COLS)]
    return {'grid': vec, 'share': [float(m[c].mean()) for c in COLORS]}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--images', required=True)
    ap.add_argument('--meta')
    ap.add_argument('--out', required=True)
    ap.add_argument('--mask', nargs='*', help='folios: write a sheet of image and colour masks instead of features')
    args = ap.parse_args()
    if args.mask:
        tiles = []
        for f in args.mask:
            m, im = masks(image_path(args.images, f))
            paint = np.full((im.height, im.width, 3), 235, dtype=np.uint8)
            for c, rgb in zip(COLORS, ((0, 140, 60), (30, 60, 200), (200, 30, 30))):
                paint[m[c]] = rgb
            pair = Image.new('RGB', (im.width * 2, im.height), (0, 0, 0))
            pair.paste(im, (0, 0))
            pair.paste(Image.fromarray(paint), (im.width, 0))
            tiles.append(pair.resize((700, round(700 * pair.height / pair.width))))
        sheet = Image.new('RGB', (700 * len(tiles), max(t.height for t in tiles)), (0, 0, 0))
        for i, t in enumerate(tiles):
            sheet.paste(t, (700 * i, 0))
        sheet.save(args.out)
        return
    meta = json.load(open(args.meta, encoding='utf-8'))['folios']
    out = {}
    for f in meta:
        if f.get('subject') != 'herbal' or f.get('languageClass') not in ('A', 'B'):
            continue
        path = image_path(args.images, f['folio'])
        if path:
            with open(path, 'rb') as fh:
                sha = hashlib.sha256(fh.read()).hexdigest()
            out[f['folio']] = dict(features(path), image_sha256=sha)
    with open(args.out, 'w', encoding='utf-8') as fh:
        json.dump({'colors': COLORS, 'rows': ROWS, 'cols': COLS, 'crop': CROP, 'rules': RULES, 'folios': out}, fh, indent=1)
    print(len(out), 'folios')


if __name__ == '__main__':
    main()
