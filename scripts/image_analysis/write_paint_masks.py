#!/usr/bin/env python3
"""Write the paint masks of the folio viewer: which image points the paint measure counts.

    python3 scripts/image_analysis/write_paint_masks.py            # compare, exit 1 if a mask is out of date
    python3 scripts/image_analysis/write_paint_masks.py --write    # write the masks, remove orphaned ones

One transparent PNG per page of the paint measure, in voynich-svelte/static/folios/paint/. It covers the measured
page of the photograph at the working resolution and marks every point counted as green, blue or red paint.
The classes come from image_features.masks() of the frozen test package (imported, not copied), and the shares
of every mask must equal features.json, so a mask shows exactly what was counted. Display only: no analysis
reads these files. Needs Pillow and numpy.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PACKAGE = ROOT / 'scripts/hypothesis_tests/image_coupling_test'
sys.path.insert(0, str(PACKAGE))
import image_features  # noqa: E402

IMAGES = ROOT / 'voynich-svelte/static/folios/images'
OUT = ROOT / 'voynich-svelte/static/folios/paint'
# Highlight colours, brighter than the paint they mark. Index 0 of the palette is transparent.
HIGHLIGHT = {'green': (0, 190, 0), 'blue': (0, 70, 255), 'red': (255, 0, 0)}
TOLERANCE = 1e-9


def mask_image(path, frame, shares):
    """Palette image of the colour classes of one page; fails if its shares differ from the measured ones."""
    classes, _image = image_features.masks(path, frame)
    indexed = np.zeros(next(iter(classes.values())).shape, dtype=np.uint8)
    for index, color in enumerate(image_features.COLORS, start=1):
        found = float(classes[color].mean())
        if abs(found - shares[index - 1]) > TOLERANCE:
            sys.exit(f'{path.name}: {color} share {found} differs from features.json ({shares[index - 1]}); '
                     'changed image or image library')
        indexed[classes[color]] = index
    out = Image.fromarray(indexed)
    out.putpalette([0, 0, 0] + [v for color in image_features.COLORS for v in HIGHLIGHT[color]])
    out.info['transparency'] = 0
    return out


def unchanged(path, image):
    if not path.is_file():
        return False
    with Image.open(path) as old:
        return old.size == image.size and old.convert('RGBA').tobytes() == image.convert('RGBA').tobytes()


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--write', action='store_true', help='write the masks')
    args = ap.parse_args()

    features = json.loads((PACKAGE / 'features.json').read_text(encoding='utf-8'))['folios']
    if args.write:
        OUT.mkdir(parents=True, exist_ok=True)

    names, changed = set(), []
    for folio, measured in features.items():
        source = Path(image_features.image_path(str(IMAGES), folio) or '')
        if not source.is_file():
            sys.exit(f'{folio}: page image missing')
        name = f'{source.stem}.png'
        names.add(name)
        image = mask_image(source, measured['frame'], measured['share'])
        if not unchanged(OUT / name, image):
            changed.append(name)
            if args.write:
                image.save(OUT / name, optimize=True)

    orphaned = sorted(p.name for p in OUT.glob('*.png') if p.name not in names)
    if args.write:
        for name in orphaned:
            (OUT / name).unlink()
    print(f'{len(names)} masks; {len(changed)} {"written" if args.write else "out of date"}, '
          f'{len(orphaned)} {"removed" if args.write else "orphaned"}')
    if not args.write and (changed or orphaned):
        print(' '.join(changed + orphaned))
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
