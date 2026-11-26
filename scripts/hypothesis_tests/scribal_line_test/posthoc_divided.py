#!/usr/bin/env python3
"""POST HOC (after seeing result.json; not frozen): how much of the line-end hapax enrichment of the ReM prose
hangs on divided words? Same samples as the `joined` reading of the frozen run; E_last separately for lines whose
last word is divided over the line break and for lines whose last word is complete. Note the selection effect:
words that get divided tend to be long, so the complete line-end words that remain tend to be short."""
import collections, json, os, statistics, sys, xml.etree.ElementTree as ET
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))
import run_test as T
P, REM, M = T.P, T.REM, T.M


def joined_with_flags(path):
    """Lines of rem_lines.read(path, 'joined') plus, per line, whether its last word has parts on a later line."""
    root = ET.parse(path).getroot()
    tokens = list(root.iter('token'))
    order = [d.get('id') for t in tokens for d in t.findall('tok_dipl')]
    position = {d: i for i, d in enumerate(order)}
    ranges = root.find('layoutinfo').findall('line')
    line_of = {}
    for n, line in enumerate(ranges):
        ends = line.get('range').split('..')
        for d in order[position[ends[0]]:position[ends[-1]] + 1]:
            line_of[d] = n
    current = 0
    for d in order:
        if d in line_of:
            current = line_of[d]
        else:
            line_of[d] = min(current + 1, len(ranges) - 1)
    lines = [[] for _ in ranges]
    for t in tokens:
        if t.get('type') == 'punc':
            continue
        parts = [(line_of[d.get('id')], (d.get('utf') or '').strip()) for d in t.findall('tok_dipl')]
        if not parts:
            continue
        word = ''.join(w.rstrip(REM.HYPHENS) for _, w in parts).strip(REM.HYPHENS).lower()
        if any(c.isalpha() for c in word):
            lines[parts[0][0]].append((word, len({n for n, _ in parts}) > 1))
    return [l for l in lines if l]


rows = {}
for i in T.PRIMARY:
    path = os.path.join(T.XML, i + '.xml')
    flagged = joined_with_flags(path)
    words = [[w for w, _ in l] for l in flagged]
    if words != REM.read(path, 'joined'):
        raise SystemExit(f'{i}: lines differ from rem_lines.read')
    sample = M.cut(words, T.SIZE)
    counts = collections.Counter(w for l in sample for w in l)
    overall = sum(1 for c in counts.values() if c == 1) / sum(counts.values())
    ends = {True: [], False: []}
    for l in flagged[:len(sample)]:
        if len(l) >= 2:
            ends[l[-1][1]].append(l[-1][0])
    row = {'share_lines_ending_divided': len(ends[True]) / (len(ends[True]) + len(ends[False]))}
    for flag, name in ((True, 'E_last_divided'), (False, 'E_last_complete')):
        row[name] = sum(counts[w] == 1 for w in ends[flag]) / len(ends[flag]) / overall if ends[flag] else None
    rows[i] = row
frozen = json.load(open(P.in_path(HERE, 'result.json')))
ms = frozen['summary']['E_last']['voynich']
summary = {}
for k in ('share_lines_ending_divided', 'E_last_divided', 'E_last_complete'):
    v = [r[k] for r in rows.values() if r[k] is not None]
    summary[k] = {'min': min(v), 'median': statistics.median(v), 'max': max(v), 'texts': len(v)}
out = {'voynich_E_last': ms, 'summary': summary, 'texts': rows}
json.dump(out, open(P.out_path(HERE, 'posthoc_divided_result.json'), 'w'), indent=1)
for k, s in summary.items():
    print(f"{k:28} median {s['median']:.3f} [{s['min']:.3f};{s['max']:.3f}] n={s['texts']}")
print('voynich E_last', {k: round(v, 3) for k, v in ms.items()})
