"""Do pages with similar paint patterns share more vocabulary? (DESIGN.md sections 3 to 5)

Pure computation: page selection, pair set, similarities, residualised rank correlation, permutation null.
The image side comes from features.json (image_features.py, no transcription involved).
"""
import collections, random, re

import numpy as np

SAMPLE, SAMPLES = 40, 100          # equal-size token samples per page
MIN_PAINT = 0.005                  # pages with less detected paint are left out
MIN_STRATUM = 4


def leaf_side(folio):
    m = re.match(r'f(\d+)([rv])', folio)
    return int(m.group(1)), m.group(2)


def related(a, b, meta):
    """Same leaf, same bifolio (same sheet) or facing pages (verso n, recto n+1)."""
    (la, sa), (lb, sb) = leaf_side(a), leaf_side(b)
    facing = (sa == 'v' and sb == 'r' and lb == la + 1) or (sb == 'v' and sa == 'r' and la == lb + 1)
    return la == lb or facing or meta[a]['bifolio']['id'] == meta[b]['bifolio']['id']


def select(features, meta, page_tokens, order):
    """Pages in manuscript order with image, known hand, enough paint and text, in strata of at least 4."""
    pages = [f for f in order if f in features and meta[f].get('writerHand') is not None
             and sum(features[f]['share']) >= MIN_PAINT and len(page_tokens.get(f, [])) >= SAMPLE]
    strata = collections.defaultdict(list)
    for f in pages:
        strata[(meta[f]['languageClass'], meta[f]['writerHand'], meta[f]['q'])].append(f)
    kept = [f for f in pages if len(strata[(meta[f]['languageClass'], meta[f]['writerHand'], meta[f]['q'])]) >= MIN_STRATUM]
    stratum = [(meta[f]['languageClass'], meta[f]['writerHand'], meta[f]['q']) for f in kept]
    return kept, stratum


def pairs(pages, stratum, meta, order):
    """Index arrays of all pairs inside a stratum that are not related, and their distance in manuscript order."""
    pos = {f: k for k, f in enumerate(order)}
    out = [(i, j) for i in range(len(pages)) for j in range(i + 1, len(pages))
           if stratum[i] == stratum[j] and not related(pages[i], pages[j], meta)]
    i, j = np.array([p[0] for p in out]), np.array([p[1] for p in out])
    dist = np.array([abs(pos[pages[a]] - pos[pages[b]]) for a, b in out], dtype=float)
    return i, j, dist


def image_matrix(features, pages, key):
    """Cosine similarity of the square-rooted paint shares (`grid`: 36 values, `share`: 3)."""
    v = np.sqrt(np.array([features[f][key] for f in pages]))
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    return v @ v.T


def text_similarity(page_tokens, pages, i, j, seed=0):
    """Mean Jaccard overlap of the word types of equal-size random samples of two pages."""
    sets = []
    for k, f in enumerate(pages):
        rng = random.Random(seed * 100003 + k)
        sets.append([set(rng.sample(page_tokens[f], SAMPLE)) for _ in range(SAMPLES)])
    return np.array([np.mean([len(a & b) / len(a | b) for a, b in zip(sets[x], sets[y])]) for x, y in zip(i, j)])


def idf_similarity(page_tokens, pages, i, j):
    """Cosine of the page vocabularies, each word type weighted by log(pages / pages that contain it)."""
    sets = [set(page_tokens[f]) for f in pages]
    df = collections.Counter(w for s in sets for w in s)
    words = {w: k for k, w in enumerate(sorted(w for w, n in df.items() if n > 1))}
    m = np.zeros((len(pages), len(words)))
    own = np.zeros(len(pages))
    for r, s in enumerate(sets):
        for w in s:
            weight = np.log(len(pages) / df[w])
            own[r] += weight ** 2
            if w in words:
                m[r, words[w]] = weight
    m /= np.sqrt(own)[:, None]
    return np.einsum('ij,ij->i', m[i], m[j])


def length_terms(page_tokens, pages, i, j):
    """Nuisance columns for measures on whole pages: sum and difference of the log word counts of a pair."""
    n = np.log([len(page_tokens[f]) for f in pages])
    return np.column_stack([n[i] + n[j], np.abs(n[i] - n[j])])


def ranks(v):
    order = np.argsort(v, kind='stable')
    r = np.empty(len(v))
    r[order] = np.arange(len(v), dtype=float)
    _, inverse = np.unique(v, return_inverse=True)
    return (np.bincount(inverse, weights=r) / np.bincount(inverse))[inverse]


def design_basis(stratum, i, j, dist, extra=None):
    """Orthonormal basis of the nuisance terms: one indicator per pair of strata (per stratum for pairs inside
    one), log distance in manuscript order, and `extra` columns."""
    combo = [tuple(sorted((stratum[a], stratum[b]))) for a, b in zip(i, j)]
    keys = {k: n for n, k in enumerate(sorted(set(combo)))}
    x = np.zeros((len(i), len(keys)))
    for row, k in enumerate(combo):
        x[row, keys[k]] = 1
    cols = [x, np.log(dist)[:, None]] + ([extra] if extra is not None else [])
    u, s, _ = np.linalg.svd(np.column_stack(cols), full_matrices=False)
    return u[:, s > s[0] * 1e-10]


def residual(v, q):
    return v - q @ (q.T @ v)


def statistic(image_values, text_residual, q):
    a = residual(ranks(image_values), q)
    return float(a @ text_residual / (np.linalg.norm(a) * np.linalg.norm(text_residual)))


def permutations(stratum, n, seed):
    """n permutations of page indices that move images only inside their stratum."""
    rng = np.random.default_rng(seed)
    groups = collections.defaultdict(list)
    for k, s in enumerate(stratum):
        groups[s].append(k)
    for _ in range(n):
        p = np.arange(len(stratum))
        for g in groups.values():
            p[g] = rng.permutation(g)
        yield p


def test(sim, text, stratum, i, j, dist, n, seed, observed=True, extra=None):
    """Permutation test. With observed=False only the null distribution is computed."""
    q = design_basis(stratum, i, j, dist, extra)
    t = residual(ranks(text), q)
    null = np.array([statistic(sim[p[i], p[j]], t, q) for p in permutations(stratum, n, seed)])
    out = {'null_abs_q95': float(np.quantile(np.abs(null), 0.95)), 'null_mean': float(null.mean()), 'null_sd': float(null.std())}
    if observed:
        r = statistic(sim[i, j], t, q)
        out.update(r=r, p=float((np.sum(np.abs(null) >= abs(r) - 1e-12) + 1) / (n + 1)))
    return out
