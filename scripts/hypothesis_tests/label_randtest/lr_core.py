"""Kern des Label-Randtests: Daten, Referenzen, Modelle, Statistik, Bootstrap."""
import json, hashlib
import numpy as np
from lr_params import PARAMS

MULTI = ["cth", "ckh", "cph", "cfh", "aiin", "sh", "ch", "ee", "ii", "oo", "ai"]   # wie hapax_name_test.units()
STRATA = ['A', 'B', 'N']
POS = {'init': 0, 'final': 1, 'mid': 2}
SLOT = {'first': 0, 'last': 1}
NC = PARAMS['TOPN'] + 1


def units(word):
    out, i = [], 0
    while i < len(word):
        m = next((u for u in MULTI if word.startswith(u, i)), None)
        out.append(m or word[i])
        i += len(m or word[i])
    return out


def stratum(lang):
    return lang if lang in ('A', 'B') else 'N'


def load(path='frozen/snapshot.json'):
    return json.load(open(path, encoding='utf-8'))


def classes(snap):
    """Klassen je Slot aus den inneren Token aller Referenzzeilen."""
    cf, cl = {}, {}
    for f, d in snap['folios'].items():
        for l in d['loci']:
            if l['class'] == 'text' and l['role'] == 'line' and len(l['tokens']) >= PARAMS['MINLEN']:
                for t in l['tokens'][1:-1]:
                    u = units(t['w'])
                    cf[u[0]] = cf.get(u[0], 0) + 1
                    cl[u[-1]] = cl.get(u[-1], 0) + 1
    top = lambda c: [u for u, _ in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[:PARAMS['TOPN']]]
    return [{u: i for i, u in enumerate(top(cf))}, {u: i for i, u in enumerate(top(cl))}]


def cls(word, slot, CL):
    u = units(word)
    return CL[slot].get(u[0] if slot == 0 else u[-1], NC - 1)


def refs(snap, CL):
    """R[stratum][pos][slot] = Wahrscheinlichkeiten ueber 13 Klassen; zweite Rueckgabe: Zaehler. Stratum N = alle Folios."""
    cnt = np.zeros((3, 3, 2, NC))
    for f, d in snap['folios'].items():
        s = STRATA.index(stratum(d['languageClass']))
        for l in d['loci']:
            if l['class'] == 'text' and l['role'] == 'line' and len(l['tokens']) >= PARAMS['MINLEN']:
                T = l['tokens']
                for i, t in enumerate(T):
                    p = POS['init'] if i == 0 else POS['final'] if i == len(T) - 1 else POS['mid']
                    for sl in (0, 1):
                        c = cls(t['w'], sl, CL)
                        cnt[s, p, sl, c] += 1
                        if s != 2:
                            cnt[2, p, sl, c] += 1
    a = PARAMS['ALPHA_REF']
    R = (cnt + a) / (cnt + a).sum(-1, keepdims=True)
    return R, cnt


def labels(snap, CL, multi=False):
    """Einzelwort-Labels (multi=False) oder mehrteilige Label-Loci (multi=True)."""
    out = []
    folios = sorted(snap['folios'])
    for f in folios:
        d = snap['folios'][f]
        for l in d['loci']:
            if l['class'] != 'label':
                continue
            n = len(l['tokens'])
            if (n == 1) == multi or n == 0:
                continue
            out.append({'folio': f, 'locus': l['id'], 'stratum': STRATA.index(stratum(d['languageClass'])),
                        'words': [t['w'] for t in l['tokens']], 'unc': any(t['u'] for t in l['tokens'])})
    return out


def arrays(labs, CL):
    fol = sorted({x['folio'] for x in labs})
    fi = {f: i for i, f in enumerate(fol)}
    s = np.array([x['stratum'] for x in labs])
    x1 = np.array([cls(x['words'][0], 0, CL) for x in labs])
    x2 = np.array([cls(x['words'][-1], 1, CL) for x in labs])
    fo = np.array([fi[x['folio']] for x in labs])
    return {'s': s, 'x1': x1, 'x2': x2, 'fol': fo, 'fnames': fol}


def folds(fnames, k=None):
    k = k or PARAMS['CV_FOLDS']
    order = sorted(fnames, key=lambda f: hashlib.sha256((PARAMS['CV_SEED'] + f).encode()).hexdigest())
    return {f: i % k for i, f in enumerate(order)}


# ---- Modelle ----------------------------------------------------------------------------------
def fit(cnt, Rs, own, alpha=None, iters=None):
    """cnt[S,13] Zaehler; Rs[S,3,13] Referenzen des Slots. Rueckgabe w (3 oder 4), e (13)."""
    alpha = PARAMS['ALPHA_OWN'] if alpha is None else alpha
    iters = iters or PARAMS['EM_ITERS']
    K = 3 + (1 if own else 0)
    N = cnt.sum()
    w = np.full(K, 1.0 / K)
    e = (cnt.sum(0) + alpha) / (cnt.sum() + NC * alpha)
    if N == 0:
        return w, e
    for _ in range(iters):
        d = np.empty((cnt.shape[0], K, NC))
        d[:, :3, :] = Rs * w[None, :3, None]
        if own:
            d[:, 3, :] = w[3] * e[None, :]
        tot = d.sum(1, keepdims=True)
        g = d / np.maximum(tot, 1e-300)
        gc = g * cnt[:, None, :]
        w = gc.sum((0, 2)) / N
        if own:
            e = (gc[:, 3, :].sum(0) + alpha) / (gc[:, 3, :].sum() + NC * alpha)
    return w, e


def logp(s, x, w, e, Rs, own):
    p = (Rs[s, :3, x] * w[None, :3]).sum(1)
    if own:
        p = p + w[3] * e[x]
    return np.log(p)


def counts(s, x, mask):
    c = np.zeros((3, NC))
    np.add.at(c, (s[mask], x[mask]), 1)
    return c


def cv_gain(A, R, fold_of, weights=None):
    """Je Label G_i = log p_erweitert - log p_Mischung (beide ausserhalb der Stichprobe), Summe beider Slots."""
    g = np.zeros(len(A['s']))
    fl = np.array([fold_of[A['fnames'][i]] for i in A['fol']])
    for k in sorted(set(fl)):
        te = fl == k
        tr = ~te
        if te.sum() == 0 or tr.sum() == 0:
            continue
        for sl, key in ((0, 'x1'), (1, 'x2')):
            Rs = R[:, :, sl, :]
            x = A[key]
            cnt = counts(A['s'], x, tr) if weights is None else counts_w(A['s'], x, tr, weights)
            wm, _ = fit(cnt, Rs, False)
            we, e = fit(cnt, Rs, True)
            g[te] += logp(A['s'][te], x[te], we, e, Rs, True) - logp(A['s'][te], x[te], wm, None, Rs, False)
    return g


def counts_w(s, x, mask, w):
    c = np.zeros((3, NC))
    np.add.at(c, (s[mask], x[mask]), w[mask])
    return c


def edge_diff(A, R, swap=False):
    s, x1, x2 = A['s'], A['x1'], A['x2']
    i1, i2 = (POS['final'], POS['init']) if swap else (POS['init'], POS['final'])
    edge = np.log(R[s, i1, 0, x1]) + np.log(R[s, i2, 1, x2])
    mid = np.log(R[s, POS['mid'], 0, x1]) + np.log(R[s, POS['mid'], 1, x2])
    return edge - mid


def edge_diff_slot(A, R, slot):
    s = A['s']
    if slot == 0:
        return np.log(R[s, POS['init'], 0, A['x1']]) - np.log(R[s, POS['mid'], 0, A['x1']])
    return np.log(R[s, POS['final'], 1, A['x2']]) - np.log(R[s, POS['mid'], 1, A['x2']])


# ---- Bootstrap ------------------------------------------------------------------------------------
def boot(d, fol, nf, nb, rng, w=None):
    w = np.ones(len(d)) if w is None else w
    S = np.bincount(fol, weights=d * w, minlength=nf)
    N = np.bincount(fol, weights=w, minlength=nf)
    idx = rng.integers(0, nf, size=(nb, nf))
    m = S[idx].sum(1) / np.maximum(N[idx].sum(1), 1e-12)
    est = S.sum() / N.sum()
    p_pos = (1 + np.sum(m <= 0)) / (nb + 1)
    p_neg = (1 + np.sum(m >= 0)) / (nb + 1)
    return {'est': float(est), 'p_pos': float(p_pos), 'p_neg': float(p_neg), 'ci': [float(np.percentile(m, 2.5)), float(np.percentile(m, 97.5))]}


def decide(t1, t2):
    return {(False, False): 'M', (False, True): 'R', (True, True): 'ER', (True, False): 'E0'}[(t1, t2)]


def analyze(A, R, nb, rng, fold_of=None, weights=None):
    """Die beiden Entscheidungen T1 (G > 0) und T2 (Delta_E > 0) mit Bootstrap ueber Folios."""
    fold_of = fold_of or folds(A['fnames'])
    g = cv_gain(A, R, fold_of, weights)
    de = edge_diff(A, R)
    nf = len(A['fnames'])
    bg = boot(g, A['fol'], nf, nb, rng, weights)
    be = boot(de, A['fol'], nf, nb, rng, weights)
    a = PARAMS['ALPHA_TEST']
    t1 = bg['p_pos'] <= a
    t2 = be['p_pos'] <= a
    return {'G': bg, 'DeltaE': be, 'T1': bool(t1), 'T2': bool(t2), 'N': bool(be['p_neg'] <= a), 'result': decide(t1, t2)}
