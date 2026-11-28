#!/usr/bin/env python3
"""Write the field `imageAnalysis` into the folio JSONs from the committed image data.

    python3 scripts/image_analysis/write_folio_fields.py            # compare, exit 1 if a folio is out of date
    python3 scripts/image_analysis/write_folio_fields.py --write    # update the folio JSONs

Sources (read only):
- `paint`: scripts/hypothesis_tests/image_coupling_test/features.json (the measured page frame and the share of
  green, blue and red paint on it, in total and in a grid, measured by image_features.py inside the frozen test
  package).
- `coding`: the coder batch files listed in CODING_BATCHES (scripts/AUDIT.md track A), validated with
  scripts/audit_tools/check_sheets.py. Every run is written as coded; nothing is merged or adjudicated.

The script owns the field: it is rebuilt from the sources and removed from folios that have no data.
Standard library only.
"""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts/audit_tools'))
import check_sheets  # noqa: E402

FOLIOS = ROOT / 'voynich-svelte/src/lib/folios'
IMAGES = ROOT / 'voynich-svelte/static/folios/images'
FEATURES = ROOT / 'scripts/hypothesis_tests/image_coupling_test/features.json'

FIELD = 'imageAnalysis'
# The field goes in front of the first of these keys (FOLIO_FIELD_ORDER in scripts/import-audit.js).
FOLLOWING_KEYS = ('analysis', 'iconographic', 'archive', 'transcriptions', 'overlays')
DECIMALS = 4

# Coder batches to publish: (path below the repository root, model of the run). None yet: C1 and C2 of
# audit_data/image_coding/agreement_2026-11-26/ stay unpublished until the run of a different model on the same
# pages is done, so that its coder cannot see them (GATE_cross_model.md).
CODING_BATCHES = []
VOCABULARY = 'herbal 2026-11-26'          # AUDIT.md 3.3, date of the last vocabulary change


def json_name(folio):
    """'f2r' -> 'f002r.json'."""
    m = re.fullmatch(r'f(\d+)(.*)', folio)
    return f'f{int(m[1]):03d}{m[2]}.json' if m else f'{folio}.json'


def number(x):
    """Rounded, and an int where integral, so that Python writes it the way JavaScript would."""
    x = round(x, DECIMALS)
    return int(x) if x == int(x) else x


def paint_fields():
    """{file name: paint object} from features.json; fails if a page image changed since the measurement."""
    data = json.loads(FEATURES.read_text(encoding='utf-8'))
    colors, rows, cols = data['colors'], data['rows'], data['cols']
    out, stale = {}, []
    for folio, f in data['folios'].items():
        name = json_name(folio)
        image = IMAGES / name.replace('.json', '.webp')
        if not image.is_file() or hashlib.sha256(image.read_bytes()).hexdigest() != f['image_sha256']:
            stale.append(folio)
            continue
        grid = {}
        for c, color in enumerate(colors):
            start = c * rows * cols
            grid[color] = [[number(v) for v in f['grid'][start + r * cols:start + (r + 1) * cols]]
                           for r in range(rows)]
        out[name] = {
            'frame': [number(v) for v in f['frame']],
            'share': {color: number(v) for color, v in zip(colors, f['share'])},
            'grid': grid,
            'imageSha256': f['image_sha256'],
        }
    if stale:
        sys.exit(f'page image missing or changed since the paint measurement: {", ".join(stale)}')
    return out


def coding_fields():
    """{file name: coding object} from the listed batches; fails on an invalid sheet."""
    vocab = check_sheets.vocabulary() if CODING_BATCHES else {}
    out, errors = {}, []
    for path, model in CODING_BATCHES:
        for sheet in check_sheets.parse(ROOT / path):
            head = sheet['head']
            found = check_sheets.validate(sheet, vocab)
            if head.get('blind') != 'confirmed':
                found.append('run is not blind')
            if found:
                errors += [f'{path} {head.get("folio")}: {e}' for e in found]
                continue
            run = {
                'coder': head['coder'],
                'model': model,
                'date': head['date'],
                'codes': {var: {'value': check_sheets.values(raw), 'confidence': int(conf)}
                          for var, (raw, conf) in sheet['codes'].items()},
            }
            if head.get('notes'):
                run['notes'] = head['notes']
            coding = out.setdefault(json_name(head['folio']), {'vocabulary': VOCABULARY, 'runs': []})
            coding['runs'].append(run)
    if errors:
        sys.exit('\n'.join(errors))
    for coding in out.values():
        coding['runs'].sort(key=lambda r: r['coder'])
    return out


def with_field(folio, value):
    """The folio object with `value` as its image analysis (removed if None), other keys in their order."""
    out = {k: v for k, v in folio.items() if k != FIELD}
    if value is None:
        return out
    keys = list(out)
    at = next((i for i, k in enumerate(keys) if k in FOLLOWING_KEYS), len(keys))
    keys.insert(at, FIELD)
    return {k: value if k == FIELD else out[k] for k in keys}


def dump(folio, newline):
    return json.dumps(folio, indent=2, ensure_ascii=False) + newline


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--write', action='store_true', help='update the folio JSONs')
    args = ap.parse_args()

    paint, coding = paint_fields(), coding_fields()
    unknown = sorted(n for n in set(paint) | set(coding) if not (FOLIOS / n).is_file())
    if unknown:
        sys.exit(f'image data without a folio JSON: {", ".join(unknown)}')

    changed = []
    for path in sorted(FOLIOS.glob('*.json')):
        text = path.read_text(encoding='utf-8')
        folio = json.loads(text)
        value = {}
        if path.name in paint:
            value['paint'] = paint[path.name]
        if path.name in coding:
            value['coding'] = coding[path.name]
        new = with_field(folio, value or None)
        if new == folio:
            continue
        newline = '\n' if text.endswith('\n') else ''
        # Only the field may change: refuse a file whose formatting would not survive rewriting.
        if dump(folio, newline) != text:
            sys.exit(f'{path.name}: formatting differs from the writer, not rewriting it')
        changed.append(path.name)
        if args.write:
            path.write_text(dump(new, newline), encoding='utf-8')

    print(f'{len(paint)} folios with paint measure, {len(coding)} with codes; '
          f'{len(changed)} files {"updated" if args.write else "out of date"}')
    if changed and not args.write:
        print(' '.join(changed))
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
