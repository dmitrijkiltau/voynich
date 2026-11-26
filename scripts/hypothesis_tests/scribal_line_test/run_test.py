#!/usr/bin/env python3
"""Line measures of the manuscript against Middle High German prose (DESIGN.md, design.sha256). Run once."""
import hashlib, json, os, random, re, statistics, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))      # scripts/hypothesis_tests
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'section_replication_test', 'replication_contrasts'))
import word_order_paths as P
import head_removal as W1                                          # stream B
import rem_lines as REM                                            # scripts/zipf_validation
import expect
import measures as M

XML = os.path.join(P.CORPORA, 'rem', 'extracted', 'ReM-v2.1_coraxml', 'cora-xml')
PRIMARY = ('M214 M214Y M302 M318 M322 M324 M329 M332 M337 M339 M340 M358 M402 M404 M405 M407 M410 M411 M506 '
           'M508 M513 M520').split()
EXCLUDED = ['M188', 'M188Y', 'M242', 'M244']
MODES = ['as_written', 'joined']
SIZE, STRIDE, SCRAMBLES = 11000, 2750, 20


def sha(path):
    with open(path, 'rb') as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    if sha(os.path.join(HERE, 'DESIGN.md')) != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    text = open(os.path.join(HERE, 'DESIGN.md'), encoding='utf-8').read()
    code = {'rem_lines.py': REM.__file__, 'measures.py': M.__file__, 'expect.py': expect.__file__}
    for name, path in code.items():
        pinned = re.search(re.escape(name) + r'`\)?[^`]*\(?SHA-256 `([0-9a-f]{64})`', text)
        if not pinned or pinned.group(1) != sha(path):
            raise SystemExit(f'{name} differs from the hash pinned in DESIGN.md, run aborted')
    h = hashlib.sha256()
    for i in sorted(PRIMARY + EXCLUDED):
        with open(os.path.join(XML, i + '.xml'), 'rb') as fh:
            h.update(fh.read())
    if h.hexdigest() != re.search(r'Korpus `([0-9a-f]{64})`', text).group(1):
        raise SystemExit('the ReM files differ from the corpus hash pinned in DESIGN.md, run aborted')
    return want


def windows(lines, starts_paragraph, size=SIZE, stride=STRIDE):
    """Overlapping samples of whole lines, one per `stride` words: [(first line, sample, paragraph-start indices)]."""
    before, c = [], 0
    for l in lines:
        before.append(c)
        c += len(l)
    out, k = [], 0
    while True:
        start = next((i for i, b in enumerate(before) if b >= k * stride), None)
        if start is None or c - before[start] < size:
            return out
        sample = M.cut(lines[start:], size)
        out.append((start, sample, {i for i in range(len(sample)) if starts_paragraph[start + i]}))
        k += 1


def side(values, lo, hi):
    return 'above' if min(values) > hi else 'below' if max(values) < lo else 'inside'


def verdict(sides):
    a, b = sides['as_written'], sides['joined']
    if a == b:
        return 'inside' if a == 'inside' else 'outside'
    return 'outside in one mode only' if 'inside' in (a, b) else 'outside on opposite sides'


def voynich_lines():
    tokens, _head, info = W1.stream_B()
    if len(tokens) != 38476:
        raise SystemExit(f'stream B has {len(tokens)} tokens, expected 38476 (export 9.16.0)')
    lines, para, last = [], [], None
    for t, (loc, is_p, _k, _n, para_first) in zip(tokens, info):
        if not is_p:
            continue
        if loc != last:
            lines.append([])
            para.append(bool(para_first))
            last = loc
        lines[-1].append(t)
    return lines, para


def main():
    design = check_design()
    texts = {}
    for i in PRIMARY + EXCLUDED:
        path = os.path.join(XML, i + '.xml')
        h = REM.header(path)
        texts[i] = {'title': h.get('title'), 'topic': h.get('topic'), 'time': h.get('time'), 'primary': i in PRIMARY}
        for mode in MODES:
            sample = M.cut(REM.read(path, mode), SIZE)
            texts[i][mode] = dict(M.measure(sample, expect), lines=len(sample), words=sum(map(len, sample)))
    lines, para = voynich_lines()
    voy = []
    for start, sample, skip in windows(lines, para):
        values = M.measure(sample, expect, frozenset(skip))
        values['E_first_all'] = M.hapax_enrichment(sample)['E_first']
        voy.append(dict(values, start_line=start, lines=len(sample), words=sum(map(len, sample))))
    first = M.cut(lines, SIZE)
    runs = []
    for seed in range(SCRAMBLES):
        words = [w for l in first for w in l]
        random.Random(seed).shuffle(words)
        it = iter(words)
        runs.append(M.measure([[next(it) for _ in l] for l in first], expect))
    scrambled = {k: statistics.mean(r[k] for r in runs) for k in M.KEYS}

    summary = {}
    for k in M.KEYS:
        v = [w[k] for w in voy]
        row = {'voynich': {'min': min(v), 'median': statistics.median(v), 'max': max(v)}}
        for label, ids in (('primary', PRIMARY), ('all', PRIMARY + EXCLUDED)):
            sides, per = {}, {}
            for mode in MODES:
                n = [texts[i][mode][k] for i in ids]
                sides[mode] = side(v, min(n), max(n))
                per[mode] = {'min': min(n), 'median': statistics.median(n), 'max': max(n), 'side': sides[mode],
                             'texts_above_voynich_median': sum(x > row['voynich']['median'] for x in n), 'texts': len(n)}
            row[label] = dict(per, verdict=verdict(sides))
        summary[k] = row
    out = {'design_sha256': design, 'sample_words': SIZE, 'summary': summary, 'voynich_windows': voy,
           'scrambled_voynich': scrambled, 'texts': texts}
    json.dump(out, open(P.out_path(HERE, 'result.json'), 'w'), indent=1, ensure_ascii=False)
    print('voynich windows', len(voy), 'scrambled', {k: round(x, 3) for k, x in scrambled.items()})
    for k, row in summary.items():
        v = row['voynich']
        print(f"{k:8} voynich {v['median']:.3f} [{v['min']:.3f};{v['max']:.3f}]  " + '  '.join(
            f"{m}: {row['primary'][m]['median']:.3f} [{row['primary'][m]['min']:.3f};{row['primary'][m]['max']:.3f}] {row['primary'][m]['side']}"
            for m in MODES) + f"  => {row['primary']['verdict']} (all 26: {row['all']['verdict']})")
    print('E_first_all voynich', [round(w['E_first_all'], 3) for w in voy])


if __name__ == '__main__':
    main()
