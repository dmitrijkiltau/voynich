"""Inputs of the coupling test: page tokens (consensus export, running text), folio metadata, paint features."""
import json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))      # scripts/hypothesis_tests
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', 'mechanism_test')))
import word_order_paths as P
import head_removal as W1
import mech
import coupling as C


def load():
    tokens, _head, info = W1.stream_B()
    if len(tokens) != 38476:
        raise SystemExit(f'stream B has {len(tokens)} tokens, expected 38476 (export 9.16.0)')
    page_tokens, order = {}, []
    for t, x in zip(tokens, info):
        folio = x[0].split('.')[0]
        if folio not in page_tokens:
            page_tokens[folio] = []
            order.append(folio)
        if x[1]:                                                   # running text (P loci)
            page_tokens[folio].append(t)
    meta = {f['folio']: f for f in json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']}
    features = json.load(open(os.path.join(HERE, 'features.json'), encoding='utf-8'))['folios']
    pages, stratum = C.select(features, meta, page_tokens, order)
    i, j, dist = C.pairs(pages, stratum, meta, order)
    return {'page_tokens': page_tokens, 'order': order, 'meta': meta, 'features': features,
            'pages': pages, 'stratum': stratum, 'i': i, 'j': j, 'dist': dist}


def markov_pages(d, rng):
    """Order-2 glyph Markov text with the word counts of the real pages, one chain per language class."""
    if 'chains' not in d:
        d['chains'] = {lang: mech.Chain([w for f in d['pages'] if d['meta'][f]['languageClass'] == lang for w in d['page_tokens'][f]])
                       for lang in ('A', 'B')}
    return {f: [d['chains'][d['meta'][f]['languageClass']].word(rng) for _ in d['page_tokens'][f]] for f in d['pages']}
