#!/usr/bin/env python3
"""Weg 4 runner (DESIGN.md). Run once."""
import collections, json, math, os, random, sys
sys.path.insert(0, "/mnt/project"); sys.path.insert(0, "/home/claude/valscripts/zipf_validation"); sys.path.insert(0, "/home/claude/work")
import zipf_reference as zr, reference_texts as rt
import weg1_head_removal as W1
HERE = os.path.dirname(os.path.abspath(__file__)); COR = "/home/claude/refcorp"
GL = sorted(['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai'], key=len, reverse=True)
def gsplit(w):
    out, i = [], 0
    while i < len(w):
        for g in GL:
            if w.startswith(g, i): out.append(g); i += len(g); break
        else: out.append(w[i]); i += 1
    return out
def MI(pairs):
    n = len(pairs)
    if n == 0: return 0.0
    j = collections.Counter(pairs); a = collections.Counter(x for x, _ in pairs); b = collections.Counter(y for _, y in pairs)
    return sum(c / n * math.log2(c * n / (a[x] * b[y])) for (x, y), c in j.items())
PAIRINGS = {'l1-f2': (1, 0), 'l1-l2': (1, 1), 'f1-f2': (0, 0), 'f1-l2': (0, 1)}   # index: 0 = first unit, 1 = last unit
def stats(lines_tokens, unitf, keep=None):
    """lines_tokens: list of token lists. Returns {pairing: I} over adjacent pairs inside lines (optionally filtered)."""
    pr = {k: [] for k in PAIRINGS}
    for toks in lines_tokens:
        for w1, w2 in zip(toks, toks[1:]):
            if keep and not (keep(w1) and keep(w2)): continue
            u1, u2 = unitf(w1), unitf(w2)
            for k, (i, j) in PAIRINGS.items(): pr[k].append((u1[i], u2[j]))
    return {k: MI(v) for k, v in pr.items()}
def null(lines_tokens, unitf, keep, draws, seed):
    rng = random.Random(seed); acc = {k: [] for k in PAIRINGS}
    for _ in range(draws):
        sh = []
        for t in lines_tokens:
            u = t[:]; rng.shuffle(u); sh.append(u)
        s = stats(sh, unitf, keep)
        for k in acc: acc[k].append(s[k])
    return acc
def q(v, p): s = sorted(v); return s[min(len(s) - 1, int(p * len(s)))]
def analyse(lines_tokens, unitf, keep, draws=200, seed=42):
    obs = stats(lines_tokens, unitf, keep); nl = null(lines_tokens, unitf, keep, draws, seed); out = {}
    for k in PAIRINGS:
        m = sum(nl[k]) / draws; sd = (sum((x - m) ** 2 for x in nl[k]) / draws) ** 0.5
        out[k] = {'obs': obs[k], 'null_mean': m, 'null_q975': q(nl[k], 0.975), 'excess': obs[k] - m, 'z': (obs[k] - m) / sd if sd else None, 'R': obs[k] > q(nl[k], 0.975)}
    return out
def unit_ms(w):
    u = gsplit(w); return (u[0], u[-1])
def unit_chars(w): return (w[0], w[-1])
def to_lines(tokens, n=8): return [tokens[i:i + n] for i in range(0, len(tokens) - n + 1, n)]
SOURCES = {'wlc': (zr.wlc_books, 'wlc'), 'mishnah': (zr.mishnah_tractates, 'mishnah'), 'mishnehTorah': (rt.sefaria_parts, 'mishneh_torah'),
 'onkelos': (rt.sefaria_parts, 'onkelos'), 'arabic': (rt.arabic_parts, 'arabic'), 'judeoArabic': (lambda p: rt.sefaria_parts(p, judeo_arabic=True), 'judeo_arabic'),
 'dante': (lambda p: rt.italian_parts(p, 'verse'), 'italian/dante_commedia.txt'), 'boccaccio': (lambda p: rt.italian_parts(p, 'prose'), 'italian/boccaccio_decameron.txt'),
 'caesar': (lambda p: rt.latin_tei_parts([p]), 'latin/caesar_bellum_gallicum.xml'), 'vergil': (lambda p: rt.latin_tei_parts([p]), 'latin/vergil_aeneis.xml'),
 'gesta': (lambda p: rt.latin_script_parts([p]), 'latin_medieval/gesta_romanorum.txt'), 'hawaiian': (rt.hawaiian_parts, 'hawaiian/haw1868_vpl.txt'),
 'greek': (rt.greek_parts, 'greek/dioscorides_materia_medica.xml')}
def main():
    tb, _h, lines = W1.stream_B()
    byloc = collections.OrderedDict()
    for t, l in zip(tb, lines): byloc.setdefault(l[0], []).append(t)
    L = [v for v in byloc.values() if len(v) >= 2]
    cnt = collections.Counter(tb); rare = lambda w: cnt[w] <= 10
    res = {'design_sha256': open(os.path.join(HERE, 'design.sha256')).read().split()[0], 'lines': len(L), 'tokens_in_lines': sum(map(len, L)),
           'manuscript_all': analyse(L, unit_ms, None), 'manuscript_rare': analyse(L, unit_ms, rare)}
    nat = {}
    for key, (loader, rel) in SOURCES.items():
        toks = [w for part in loader(os.path.join(COR, rel)) for w in part][:30000]
        nat[key] = analyse(to_lines(toks), unit_chars, None, draws=50)
    nb = [w for p in rt.naibbe_parts(COR + '/naibbe/nathist_ciphertext.txt') for w in p][:30000]
    nat['naibbe'] = analyse(to_lines(nb), unit_ms, None, draws=50)
    res['natural'] = nat
    res['context'] = {k: {'min': min(nat[t][k]['excess'] for t in nat if t != 'naibbe'), 'max': max(nat[t][k]['excess'] for t in nat if t != 'naibbe'),
                          'manuscript': res['manuscript_all'][k]['excess']} for k in PAIRINGS}
    json.dump(res, open(os.path.join(HERE, 'result.json'), 'w'), indent=1)
    print('lines', len(L), 'tokens', res['tokens_in_lines'])
    for name in ('manuscript_all', 'manuscript_rare'):
        print(name)
        for k, v in res[name].items(): print(f"  {k:6} obs {v['obs']:.4f} null {v['null_mean']:.4f} q975 {v['null_q975']:.4f} excess {v['excess']:+.4f} z {v['z']:.1f} R={v['R']}")
    print('context (excess bits) manuscript vs natural range')
    for k, v in res['context'].items(): print(f"  {k:6} ms {v['manuscript']:+.4f} nat [{v['min']:+.4f}, {v['max']:+.4f}] naibbe {nat['naibbe'][k]['excess']:+.4f}")
main()
