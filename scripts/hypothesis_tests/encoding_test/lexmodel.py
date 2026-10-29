"""Lexicon-calibrated Hebrew -> EVA transducer.

Learns, from the project's own lexicon (eva <-> heb pairs), which EVA string
each Hebrew unit (letter + vowel class + word position) is written as.
Hard-EM / Viterbi alignment, initialised from the /api/mapping table encoder.
Encoding is deterministic (argmax) by default - the most favourable case for a
LOW H2 - or sampled (homophonic variety) with sample=True.
"""
import math
import random
import re
import sys
import os
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heb2eva import units, encode as table_encode, DAGESH, SHIN_DOT, SIN_DOT, HOLAM, HOLAM_VAV, \
    PATACH, QAMATS, SEGOL, TSERE, HIRIQ, SHVA, QUBBUTS, HATAF_PATACH, HATAF_SEGOL, HATAF_QAMATS, QAMATS_Q

MAXK = 4
EVA_CHARS = 'abcdefghiklmnopqrstxyz'


def vclass(M):
    if HOLAM in M or HOLAM_VAV in M or HATAF_QAMATS in M or QAMATS_Q in M: return 'o'
    if PATACH in M or QAMATS in M or HATAF_PATACH in M: return 'a'
    if TSERE in M: return 'ee'
    if SEGOL in M or HATAF_SEGOL in M: return 'e'
    if HIRIQ in M: return 'i'
    if QUBBUTS in M: return 'u'
    if SHVA in M: return 'shva'
    return '-'


def heb_units(word, vocalized=True):
    us = units(word)
    out = []
    n = len(us)
    for i, (L, M) in enumerate(us):
        lab = L
        if L in 'בכפ' and DAGESH in M and vocalized: lab = L + '+'
        if L == 'ש' and vocalized:
            lab = 'שׂ' if SIN_DOT in M else 'שׁ'
        v = vclass(M) if vocalized else '-'
        if L == 'ו' and vocalized and DAGESH in M and v == '-': v = 'u'
        pos = 'I' if i == 0 else ('F' if i == n - 1 else 'M')
        out.append((lab, v, pos))
    return out


def base_logp(s):
    # length prior: short strings preferred, 22-letter EVA alphabet
    return -1.0 * len(s) - len(s) * math.log(len(EVA_CHARS)) - (2.0 if len(s) == 0 else 0.0)


class Model:
    def __init__(self, beta=2.0):
        self.beta = beta
        self.c3 = defaultdict(Counter)   # (L,V,pos) -> s
        self.c2 = defaultdict(Counter)   # (L,V)
        self.c1 = defaultdict(Counter)   # L
        self.cand = defaultdict(set)

    def fit_counts(self, alignments):
        self.c3.clear(); self.c2.clear(); self.c1.clear(); self.cand.clear()
        for al in alignments:
            for (L, V, P), s in al:
                self.c3[(L, V, P)][s] += 1
                self.c2[(L, V)][s] += 1
                self.c1[L][s] += 1
                self.cand[L].add(s)

    def logp(self, u, s):
        L, V, P = u
        b = self.beta
        c1 = self.c1.get(L, Counter()); n1 = sum(c1.values())
        p1 = (c1[s] + b * math.exp(base_logp(s))) / (n1 + b)
        c2 = self.c2.get((L, V), Counter()); n2 = sum(c2.values())
        p2 = (c2[s] + b * p1) / (n2 + b)
        c3 = self.c3.get((L, V, P), Counter()); n3 = sum(c3.values())
        p3 = (c3[s] + b * p2) / (n3 + b)
        return math.log(p3)


def viterbi(us, eva, cost):
    n, m = len(us), len(eva)
    INF = float('inf')
    D = [[INF] * (m + 1) for _ in range(n + 1)]
    B = [[None] * (m + 1) for _ in range(n + 1)]
    D[0][0] = 0.0
    for i in range(n):
        for j in range(m + 1):
            if D[i][j] == INF: continue
            for k in range(0, MAXK + 1):
                if j + k > m: break
                s = eva[j:j + k]
                c = D[i][j] + cost(us[i], s)
                if c < D[i + 1][j + k]:
                    D[i + 1][j + k] = c; B[i + 1][j + k] = (j, s)
    if D[n][m] == INF: return None
    al, j = [], m
    for i in range(n, 0, -1):
        pj, s = B[i][j]
        al.append((us[i - 1], s)); j = pj
    return list(reversed(al))


def table_unit_out(word, vocalized):
    """Per-unit output of the strict table encoder, for initialisation."""
    return None


def guess(u):
    L, V, _ = u
    base = {'א': '', 'ע': 'o', 'ה': 'h', 'ח': 'ch', 'כ': 'ch', 'כ+': 'ch', 'ב': 'b', 'ב+': 'b',
            'פ': 'f', 'פ+': 'p', 'שׁ': 'sh', 'שׂ': 's', 'ש': 'sh', 'ו': 'y', 'י': 'i', 'ט': 't',
            'ת': 't', 'ג': 'g', 'ד': 'd', 'ז': 's', 'ל': 'l', 'מ': 'm', 'נ': 'n', 'ס': 's',
            'צ': 's', 'ק': 'q', 'ר': 'r'}.get(L, '')
    vv = {'a': 'a', 'e': 'e', 'ee': 'ee', 'i': 'i', 'o': 'o', 'u': '', 'shva': '', '-': ''}[V]
    return base + vv


def train(pairs, vocalized=True, iters=8):
    data = [(heb_units(h, vocalized), ev) for ev, h in pairs]
    data = [(u, e) for u, e in data if u]

    def cost0(u, s):
        g = guess(u)
        # cheap distance: length diff + mismatch count on common prefix
        d = abs(len(g) - len(s)) + sum(1 for a, b in zip(g, s) if a != b)
        return d + 0.1 * len(s)

    model = Model()
    als = [a for a in (viterbi(u, e, cost0) for u, e in data) if a]
    for _ in range(iters):
        model.fit_counts(als)
        new = [a for a in (viterbi(u, e, lambda uu, ss: -model.logp(uu, ss)) for u, e in data) if a]
        if new == als: break
        als = new
    model.fit_counts(als)
    return model, als


def encode(model, word, vocalized=True, sample=False, rng=None):
    out = []
    for u in heb_units(word, vocalized):
        L = u[0]
        if L not in model.cand:
            out.append(guess(u)); continue
        cands = model.cand[L]
        if sample:
            ws = [(s, math.exp(model.logp(u, s))) for s in cands]
            tot = sum(w for _, w in ws)
            r = (rng or random).random() * tot
            for s, w in ws:
                r -= w
                if r <= 0: break
            out.append(s)
        else:
            out.append(max(cands, key=lambda s: model.logp(u, s)))
    return ''.join(out)
