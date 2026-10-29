"""RECONSTRUCTED (28.10.2026) - original toolkit not available in this session.
Only the functions used by naibbe_he/metrics.py and freeze2.py. Verified against
stored Test 1 per-seed results (see recon/verify_test1.py)."""
import math
from collections import Counter

def _ent(c):
    n = sum(c.values()); return -sum(v / n * math.log2(v / n) for v in c.values())

def h1_h2(words):
    """Character unigram entropy H1 and conditional bigram entropy H2 = H(c_i|c_{i-1}),
    bigrams counted within words only (no word separator)."""
    uni = Counter(c for w in words for c in w)
    bi = Counter(p for w in words for p in zip(w, w[1:]))
    ctx = Counter()
    for (a, _b), v in bi.items(): ctx[a] += v
    return {'H1': round(_ent(uni), 3), 'H2': round(_ent(bi) - _ent(ctx), 3),
            'n_chars': sum(uni.values()), 'n_words': len(words)}

import os, re, unicodedata
import xml.etree.ElementTree as ET
_NS = '{http://www.bibletechnologies.net/2003/OSIS/namespace}'

def _strip(word, keep_niqqud):
    out = []
    for c in unicodedata.normalize('NFD', word):
        if 'א' <= c <= 'ת': out.append(c)
        elif keep_niqqud and ('ְ' <= c <= 'ּ' or c in 'ׇׁׂ'): out.append(c)
    return ''.join(out)

def wlc_words(directory, lang='H'):
    """Words of every *.xml book in `directory` (morphhb OSIS), in order.
    lang: keep <w> whose morph starts with this code ('H' Hebrew; 'A' Aramaic skipped).
    Qere readings (<w> inside <note>) are INCLUDED next to the ketiv (this reproduces
    the frozen Test 2 design hash e4d92f8f...; 16 places in Genesis).
    Returns (full, niqqud_only, consonants_only)."""
    variant = os.environ.get('WLC_VARIANT', 'lang_qere')
    full, niq, unv = [], [], []
    for fn in sorted(os.listdir(directory)):
        if not fn.endswith('.xml'): continue
        root = ET.parse(os.path.join(directory, fn)).getroot()
        notes = {id(w) for n in root.iter(_NS + 'note') for w in n.iter(_NS + 'w')}
        for w in root.iter(_NS + 'w'):
            if 'noqere' in variant and id(w) in notes: continue
            if variant.startswith('lang') and not (w.get('morph') or '').startswith(lang): continue
            t = (w.text or '').replace('/', '')
            full.append(t); niq.append(_strip(t, True)); unv.append(_strip(t, False))
    return full, niq, unv
