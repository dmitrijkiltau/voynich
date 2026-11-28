#!/usr/bin/env python3
"""Paint features of page images (DESIGN.md section 4). Reads images only, never any transcription.

Writes features.json: per folio the share of pixels classed as green, blue or red paint on the parchment page,
in total and in a 4 x 3 grid. The page frame of every photograph (without background, page edges and strips of
neighbouring pages) is read from page_frames.json. Colour is judged against the parchment of the same page: the
channels are divided by the page's median colour, then classed by hue, saturation and value. Brown ink, ochre
paint and most bleed-through fall outside the rules.

    python3 image_features.py --images <folder> --meta <voynich_folio_meta.json> --out features.json
    python3 image_features.py --images <folder> --mask f002r f009v --out masks.png      # visual check
"""
import argparse, hashlib, json, os, re

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(HERE, 'page_frames.json')    # per folio: left, top, right, bottom as shares of the photograph

COLORS = ['green', 'blue', 'red']
ROWS, COLS = 4, 3
WIDTH = 900                                        # working width of the page frame in pixels
PARCHMENT = 220                                    # value the page's median colour is scaled to
# hue in degrees [from, to), minimum saturation, all after scaling to the parchment
RULES = {'green': ((70, 185), 0.13),
         'blue': ((185, 260), 0.20),
         'red': ((340, 24), 0.25)}
VALUE = (0.12, 0.97)
MAJORITY = 5                                       # a pixel counts if this many of its 3 x 3 neighbourhood match


def image_path(folder, folio):
    m = re.match(r'f(\d+)([rv]\d*)$', folio)
    if not m:
        return None
    path = os.path.join(folder, f'f{int(m.group(1)):03d}{m.group(2)}.webp')
    return path if os.path.isfile(path) else None


def frames():
    with open(FRAMES, encoding='utf-8') as fh:
        return json.load(fh)


def majority(mask):
    """Removes specks and closes pinholes: true where at least MAJORITY of the 3 x 3 neighbourhood is true."""
    p = np.pad(mask.astype(np.uint8), 1)
    h, w = p.shape
    count = sum(p[1 + i:h - 1 + i, 1 + j:w - 1 + j] for i in (-1, 0, 1) for j in (-1, 0, 1))
    return count >= MAJORITY


def masks(path, frame):
    """Boolean mask per colour class over the framed, resized page, and the page image itself."""
    im = Image.open(path).convert('RGB')
    w, h = im.size
    left, top, right, bottom = frame
    im = im.crop((int(left * w), int(top * h), int(right * w), int(bottom * h)))
    im = im.resize((WIDTH, round(WIDTH * im.height / im.width)), Image.LANCZOS)
    rgb = np.asarray(im, dtype=np.float64)
    parchment = np.median(rgb.reshape(-1, 3), axis=0)
    scaled = np.clip(rgb / parchment * PARCHMENT, 0, 255).round().astype(np.uint8)
    hsv = np.asarray(Image.fromarray(scaled).convert('HSV'), dtype=np.float32)
    hue, sat, val = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    painted = (val >= VALUE[0]) & (val <= VALUE[1])
    out = {}
    for name, ((lo, hi), s_min) in RULES.items():
        in_hue = (hue >= lo) & (hue < hi) if lo < hi else (hue >= lo) | (hue < hi)
        out[name] = majority(in_hue & (sat >= s_min) & painted)
    return out, im


def features(path, frame):
    m, _im = masks(path, frame)
    vec = []
    for c in COLORS:
        mask = m[c]
        ys = np.linspace(0, mask.shape[0], ROWS + 1).astype(int)
        xs = np.linspace(0, mask.shape[1], COLS + 1).astype(int)
        vec += [float(mask[ys[i]:ys[i + 1], xs[j]:xs[j + 1]].mean()) for i in range(ROWS) for j in range(COLS)]
    return {'frame': frame, 'grid': vec, 'share': [float(m[c].mean()) for c in COLORS]}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--images', required=True)
    ap.add_argument('--meta')
    ap.add_argument('--out', required=True)
    ap.add_argument('--mask', nargs='*', help='folios: write a sheet of page and colour masks instead of features')
    args = ap.parse_args()
    framed = frames()
    if args.mask:
        tiles = []
        for f in args.mask:
            m, im = masks(image_path(args.images, f), framed[f])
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
            if f['folio'] not in framed:
                raise SystemExit(f'{f["folio"]}: no page frame')
            with open(path, 'rb') as fh:
                sha = hashlib.sha256(fh.read()).hexdigest()
            out[f['folio']] = dict(features(path, framed[f['folio']]), image_sha256=sha)
    with open(args.out, 'w', encoding='utf-8') as fh:
        json.dump({'colors': COLORS, 'rows': ROWS, 'cols': COLS, 'width': WIDTH, 'rules': RULES, 'value': VALUE,
                   'majority': MAJORITY, 'folios': out}, fh, indent=1)
    print(len(out), 'folios')


if __name__ == '__main__':
    main()
