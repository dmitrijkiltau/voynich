# Pure-Python reimplementation of the Naibbe cipher, version 1 (naibbe.py,
# 52-card deck, RESPACING 17, unigram-collision check), parametrised by
# alphabet so the identical procedure can encrypt Hebrew.
#
# Based on: Greshko, Michael A. (2025). The Naibbe cipher: a substitution
# cipher that encrypts Latin and Italian as Voynich Manuscript-like
# ciphertext. Cryptologia. https://doi.org/10.1080/01611194.2025.2566408
# Tables: references/naibbe_tables.csv from github.com/greshko/naibbe-cipher
# (modified MIT licence, Copyright (c) 2025 Michael A. Greshko).
import csv
import random
import unicodedata

TABLES = ['alpha', 'beta1', 'beta2', 'beta3', 'gamma1', 'gamma2']
CARD_WEIGHTS_52 = {'alpha': 20, 'beta1': 8, 'beta2': 8, 'beta3': 8, 'gamma1': 4, 'gamma2': 4}
RESPACING = 17
LATIN_ALPHABET = list('abcdefghilmnopqrstuvxyz')   # 23 letters actually present in the tables


def load_tables(path):
    rows = csv.DictReader(open(path, encoding='utf-8-sig'))
    out = {}
    for r in rows:
        state, table, letter = r['code'].split('_')
        out[(state, table, letter)] = r['glyphs']
    return out


def remap_tables(tables, letter_map):
    """letter_map: new_letter -> latin_letter whose glyph strings it takes over."""
    out = {}
    for (state, table, latin), g in tables.items():
        for new, lat in letter_map.items():
            if lat == latin:
                out[(state, table, new)] = g
    return out


def clean_latin(text):
    """Greshko's clean_line()."""
    normalized = unicodedata.normalize('NFD', text)
    no_diacritics = ''.join(c for c in normalized if unicodedata.category(c) != 'Mn')
    repl = {'æ': 'ae', 'Æ': 'ae', 'œ': 'oe', 'Œ': 'oe', 'ð': 'd', 'Ð': 'd', 'þ': 'th',
            'Þ': 'th', 'ł': 'l', 'Ł': 'l', 'ß': 'ss', 'ø': 'o', 'Ø': 'o'}
    replaced = ''.join(repl.get(c, c) for c in no_diacritics)
    cleaned = ''.join(c for c in replaced if c.isalpha()).upper()
    cleaned = cleaned.replace('W', 'UU').replace('J', 'I').replace('K', 'C')
    return cleaned.lower()


class Naibbe:
    def __init__(self, tables, seed):
        self.t = tables
        self.rng = random.Random(seed)
        self.unigram_glyphs = {g for (s, _, _), g in tables.items() if s == 'unigram'}
        self.retries = 0

    def _deck(self):
        d = []
        for t, n in CARD_WEIGHTS_52.items():
            d.extend([t] * n)
        self.rng.shuffle(d)
        return d

    def respace(self, text):
        i, out = 0, []
        while i < len(text):
            if i == len(text) - 1 or self.rng.random() < RESPACING / 36:
                out.append(text[i]); i += 1
            else:
                out.append(text[i:i + 2]); i += 2
        return out

    def encrypt_line(self, text):
        ngrams = self.respace(text)
        deck, k = self._deck(), 0
        out = []

        def draw():
            nonlocal deck, k
            if k >= len(deck):
                deck, k = self._deck(), 0
            c = deck[k]; k += 1
            return c

        for tok in ngrams:
            if len(tok) == 1:
                out.append(self.t[('unigram', draw(), tok)])
            else:
                while True:
                    p = self.t[('prefix', draw(), tok[0])]
                    s = self.t[('suffix', draw(), tok[1])]
                    if p + s not in self.unigram_glyphs:
                        out.append(p + s); break
                    self.retries += 1
        return ngrams, out
