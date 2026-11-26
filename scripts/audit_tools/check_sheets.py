#!/usr/bin/env python3
"""Validate image-coding sheets (scripts/AUDIT.md track A) and compare two coder runs.

Standard library only: reads the flat sheet template of AUDIT.md 3.2 (no general YAML parser) and takes
the allowed values from the vocabulary table of AUDIT.md 3.3.

  python3 check_sheets.py C1_batch01.yaml                      # validate
  python3 check_sheets.py C1_batch01.yaml C2_batch01.yaml      # validate both and compare

Exit code 1 if a sheet is invalid.
"""
import os
import re
import sys

AUDIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'AUDIT.md')
HEADER = ['folio', 'coder', 'module', 'blind', 'data_version', 'date']
# ordered classes get linearly weighted kappa (AUDIT.md 3.1.7)
ORDERED = {
    'stem_count': ['none_visible', 'one', 'two', 'three_or_more'],
    'leaf_count_class': ['1_3', '4_8', '9_20', 'over_20'],
    'flower_count_class': ['0', '1', '2_3', '4_plus'],
    'plant_height_fraction': ['under_50', '50_80', 'over_80'],
    'overpainting': ['none', 'partial', 'extensive'],
}
CODE_RE = re.compile(r'^  (\w+): \{value: (.*), confidence: (\S+?)\}\s*$')


def vocabulary(path=AUDIT):
    """{variable: [allowed values]} in table order, from the module `herbal` table."""
    text = open(path, encoding='utf-8').read()
    table = text[text.index('### 3.3 Vocabulary'):text.index('### 3.4')]
    out = {}
    for line in table.split('\n'):
        m = re.match(r'^\| `(\w+)` \| (.*) \|$', line)
        if m:
            out[m.group(1)] = re.findall(r'`([^`]+)`', re.sub(r'\([^()]*\)', '', m.group(2)))
    return out


def parse(path):
    """List of sheets: {'head': {...}, 'codes': {var: (raw value, confidence)}, 'order': [...], 'bad': [...]}."""
    sheets = []
    for doc in re.split(r'(?m)^---\s*$', open(path, encoding='utf-8').read()):
        if not doc.strip():
            continue
        head, codes, order, bad, section = {}, {}, [], [], None
        for line in doc.split('\n'):
            if not line.strip():
                continue
            m = CODE_RE.match(line)
            if section == 'codes' and m:
                codes[m.group(1)] = (m.group(2), m.group(3))
                order.append(m.group(1))
                continue
            m = re.match(r'^(\w+):\s*(.*)$', line)
            if m:
                section = m.group(1)
                if section != 'codes':
                    head[section] = m.group(2).strip().strip('"')
            elif section == 'notes' and line.startswith(' '):
                head['notes'] = (head['notes'] + ' ' + line.strip()).strip()
            else:
                bad.append(line)
        sheets.append({'head': head, 'codes': codes, 'order': order, 'bad': bad})
    return sheets


def values(raw):
    """The quoted string, or list of quoted strings, of a value; None if not written that way."""
    if raw.startswith('['):
        items = [x.strip() for x in raw.strip('[]').split(',') if x.strip()]
        if not items or any(not re.fullmatch(r'"[^"]*"', x) for x in items):
            return None
        return [x[1:-1] for x in items]
    return raw[1:-1] if re.fullmatch(r'"[^"]*"', raw) else None


def validate(sheet, vocab):
    errors = [f'unreadable line: {line!r}' for line in sheet['bad']]
    head = sheet['head']
    errors += [f'missing key {k}' for k in HEADER if not head.get(k)]
    errors += [f'unknown key {k}' for k in head if k not in HEADER + ['notes']]
    if head.get('blind') not in ('confirmed', 'broken'):
        errors.append(f'blind must be confirmed or broken, is {head.get("blind")!r}')
    missing = [v for v in vocab if v not in sheet['codes']]
    errors += [f'missing variable {v}' for v in missing]
    errors += [f'unknown variable {v}' for v in sheet['codes'] if v not in vocab]
    if not missing and sheet['order'] != list(vocab):
        errors.append('variables are not in template order')
    for var, (raw, conf) in sheet['codes'].items():
        if var not in vocab:
            continue
        v = values(raw)
        if v is None:
            errors.append(f'{var}: value is not a double-quoted string: {raw}')
            continue
        if isinstance(v, list) != (var == 'extras'):
            errors.append(f'{var}: {"must" if var == "extras" else "must not"} be a list')
            continue
        errors += [f'{var}: {x!r} not in the vocabulary' for x in (v if isinstance(v, list) else [v]) if x not in vocab[var]]
        if conf not in ('1', '2', '3'):
            errors.append(f'{var}: confidence {conf}')
    return errors


def kappa(a, b, order=None):
    """Cohen's kappa; linearly weighted when `order` lists the classes. None if there is no variation."""
    classes = order or sorted(set(a) | set(b))
    k, n = len(classes), len(a)
    if k < 2:
        return None
    idx = {c: i for i, c in enumerate(classes)}

    def cost(i, j):
        return abs(i - j) / (k - 1) if order else float(i != j)

    seen = sum(cost(idx[x], idx[y]) for x, y in zip(a, b)) / n
    expected = sum(cost(idx[x], idx[y]) for x in a for y in b) / (n * n)
    return None if expected == 0 else 1 - seen / expected


def key_of(var, raw):
    v = values(raw)
    return '+'.join(sorted(v)) if isinstance(v, list) else v


def main(paths):
    vocab = vocabulary()
    batches, ok = [], True
    for path in paths:
        sheets = parse(path)
        batches.append({s['head'].get('folio'): s for s in sheets})
        n_bad = 0
        for s in sheets:
            errors = validate(s, vocab)
            n_bad += bool(errors)
            for e in errors:
                print(f'{path} {s["head"].get("folio")}: {e}')
        print(f'{path}: {len(sheets) - n_bad} of {len(sheets)} sheets valid; blind: '
              + ', '.join(f'{f} {s["head"].get("blind")}' for f, s in batches[-1].items()))
        ok = ok and n_bad == 0
    if len(batches) == 2 and ok:
        a, b = batches
        folios = [f for f in a if f in b]
        print(f'\nAgreement on {len(folios)} folios ({", ".join(folios)}). Kappa on very few sheets is not meaningful.')
        print('| Variable | agree | kappa | disagreements (folio: first / second, confidences) |\n|---|---|---|---|')
        total = 0
        for var in vocab:
            x = [key_of(var, a[f]['codes'][var][0]) for f in folios]
            y = [key_of(var, b[f]['codes'][var][0]) for f in folios]
            agree = sum(p == q for p, q in zip(x, y))
            total += agree
            order = ORDERED.get(var)
            # `unclear` has no place on an ordered scale: weighted kappa leaves those folios out
            both = [(p, q) for p, q in zip(x, y) if not order or (p in order and q in order)]
            k = kappa([p for p, _ in both], [q for _, q in both], order) if both else None
            diff = '; '.join(f'{f}: {p} / {q} ({a[f]["codes"][var][1]}/{b[f]["codes"][var][1]})'
                             for f, p, q in zip(folios, x, y) if p != q)
            print(f'| {var} | {agree}/{len(folios)} | {"-" if k is None else f"{k:.2f}"} | {diff} |')
        print(f'\nTotal: {total} of {len(folios) * len(vocab)} codes agree ({100 * total / (len(folios) * len(vocab)):.0f} %).')
    return 0 if ok else 1


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1:]))
