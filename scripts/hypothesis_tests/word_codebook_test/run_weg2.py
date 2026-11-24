#!/usr/bin/env python3
"""Weg 2 runner (see DESIGN.md, sha256 in design.sha256). Run once."""
import collections, glob, hashlib, json, math, os, random, sys
sys.path.insert(0, "/mnt/project"); sys.path.insert(0, "/home/claude/valscripts/zipf_validation"); sys.path.insert(0, "/home/claude/work")
import zipf_reference as zr, reference_texts as rt
import weg1_head_removal as W1

HERE = os.path.dirname(os.path.abspath(__file__)); COR = "/home/claude/refcorp"; N = 30000
SOURCES = {
 'wlc': (zr.wlc_books, 'wlc'), 'mishnah': (zr.mishnah_tractates, 'mishnah'), 'mishnehTorah': (rt.sefaria_parts, 'mishneh_torah'),
 'onkelos': (rt.sefaria_parts, 'onkelos'), 'arabic': (rt.arabic_parts, 'arabic'),
 'judeoArabic': (lambda p: rt.sefaria_parts(p, judeo_arabic=True), 'judeo_arabic'),
 'dante': (lambda p: rt.italian_parts(p, 'verse'), 'italian/dante_commedia.txt'),
 'boccaccio': (lambda p: rt.italian_parts(p, 'prose'), 'italian/boccaccio_decameron.txt'),
 'caesar': (lambda p: rt.latin_tei_parts([p]), 'latin/caesar_bellum_gallicum.xml'),
 'vergil': (lambda p: rt.latin_tei_parts([p]), 'latin/vergil_aeneis.xml'),
 'gesta': (lambda p: rt.latin_script_parts([p]), 'latin_medieval/gesta_romanorum.txt'),
 'hawaiian': (rt.hawaiian_parts, 'hawaiian/haw1868_vpl.txt'),
 'greek': (rt.greek_parts, 'greek/dioscorides_materia_medica.xml')}

def H(counter, n):
    return -sum(c / n * math.log2(c / n) for c in counter.values())

def metrics(t):
    n = len(t); pairs = list(zip(t, t[1:])); pc = collections.Counter(pairs); fc = collections.Counter(a for a, _ in pairs)
    m = len(pairs)
    rep1 = sum(1 for a, b in pairs if a == b) / m
    win = collections.Counter(); near = 0
    for i, w in enumerate(t):
        if win[w] > 0: near += 1
        win[w] += 1
        if i >= 10: win[t[i - 10]] -= 1
    seen, xs, ys, cp = set(), [], [], 500
    for i, w in enumerate(t, 1):
        seen.add(w)
        if i >= cp:
            xs.append(math.log(i)); ys.append(math.log(len(seen))); cp = int(cp * 1.25) + 1
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    heaps = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    z = zr.zipf_stats(t)
    return {'rep1': rep1, 'near10': near / n, 'bigr': len(pc) / m, 'hcond': H(pc, m) - H(fc, m), 'heaps': heaps,
            'alpha': z['alpha'], 'hapax': z['hapax'] / z['types']}

def with_gaps(t, seeds=range(10)):
    base = metrics(t); acc = {k: [] for k in ('rep1', 'bigr', 'hcond')}
    for s in seeds:
        u = t[:]; random.Random(s).shuffle(u); m = metrics(u)
        for k in acc: acc[k].append(m[k])
    for k, g in (('rep1', 'G1'), ('bigr', 'G3'), ('hcond', 'G4')):
        base[g] = base[k] - sum(acc[k]) / len(acc[k])
    return base, {k: sum(v) / len(v) for k, v in acc.items()}

def median(xs):
    s = sorted(xs); n = len(s); return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2

def natural(key):
    loader, rel = SOURCES[key]; p = os.path.join(COR, rel)
    toks = [w for part in loader(p) for w in part]
    tiles = [toks[i:i + N] for i in range(0, len(toks) - N + 1, N)]
    if not tiles: return None
    rows = [with_gaps(t)[0] for t in tiles]
    return {k: median([r[k] for r in rows]) for k in rows[0]} | {'tokens': len(toks), 'tiles': len(tiles)}

def main():
    tb, _hb, _l = W1.stream_B()
    ms, shuf = with_gaps(tb[:N]); ms['tokens'] = len(tb)
    sens = [with_gaps(tb[i:i + N])[0] for i in range(0, len(tb) - N + 1, 2000)]
    nat = {k: natural(k) for k in SOURCES}; nat = {k: v for k, v in nat.items() if v}
    nb_parts = rt.naibbe_parts(COR + '/naibbe/nathist_ciphertext.txt'); nb = [w for p in nb_parts for w in p]
    naibbe = with_gaps(nb[:N])[0]; naibbe['tokens'] = len(nb)
    shuffled_ms = {**{k: shuf[k] for k in shuf}}
    keys = ['rep1', 'near10', 'bigr', 'hcond', 'heaps', 'G1', 'G3', 'G4']
    table = {}
    for k in keys:
        v = [nat[x][k] for x in nat]; lo, hi = min(v), max(v)
        # shuffled manuscript: level metrics from shuffle means; gaps are 0 by construction
        sh = 0.0 if k.startswith('G') else (shuf.get(k) if k in shuf else None)
        inside = lambda x: x is not None and lo <= x <= hi
        table[k] = {'manuscript': ms[k], 'natural_min': lo, 'natural_max': hi, 'inside': inside(ms[k]),
                    'naibbe': naibbe[k], 'naibbe_inside': inside(naibbe[k]),
                    'shuffled_ms': sh, 'shuffled_inside': (inside(sh) if sh is not None else None),
                    'sensitivity': [min(s[k] for s in sens), max(s[k] for s in sens)],
                    'discriminating': (not inside(naibbe[k])) or (sh is not None and not inside(sh)),
                    'natural_texts_below': sorted(x for x in nat if nat[x][k] < ms[k]),
                    'natural_texts_above': sorted(x for x in nat if nat[x][k] > ms[k])}
    out = {'design_sha256': open(os.path.join(HERE, 'design.sha256')).read().split()[0],
           'manuscript': ms, 'naibbe': naibbe, 'natural': nat, 'table': table,
           'control_hapax_alpha': {'manuscript': [ms['hapax'], ms['alpha']]}}
    json.dump(out, open(os.path.join(HERE, 'result.json'), 'w'), indent=1)
    for k in keys:
        t = table[k]
        print(f"{k:7} ms {t['manuscript']:.4f} nat [{t['natural_min']:.4f}, {t['natural_max']:.4f}] inside={t['inside']} "
              f"naibbe {t['naibbe']:.4f} ({t['naibbe_inside']}) shuffled {t['shuffled_ms']} ({t['shuffled_inside']}) discr={t['discriminating']}")
    print('hapax/alpha ms', round(ms['hapax'], 4), ms['alpha'], '(frozen test: 0.677 / 1.005)')
    print('natural texts used:', sorted(nat))

main()
