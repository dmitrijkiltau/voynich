#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
morphology.py - the prefix/suffix strip inventory of the OP2 analysis.

op2_strip.py, op2_fix.py and op2_ch.py test how much of the positional glyph binding the
documented morphology explains. They need exactly one thing for that: which prefix chains
and which suffixes get stripped from a token. This module holds that inventory.

It is NOT the CUT. The CUT (Candidate Uniqueness Test) scores readings against the
lexicon and lives in scripts/audit_tools/cut.py, a port of the app's cut.utils.js. Its
prefix/suffix lists (grammar.data.js PREFIX_STRIPPING / GRAMMAR_SUFFIXES) differ from
this inventory, on purpose: the published OP2 figures (op2_*.json, /api/slot-grammar)
were measured with the inventory below, which these scripts used to take from an older
cut.py (before that file became a port of the app's CUT). It is kept verbatim so that
those figures stay reproducible. Moving OP2 to the app's lists changes the stripped
roots and therefore the numbers; that is a re-measurement, not a refactor.

Slots (R41, outer -> inner): 0 op-/of-, 1 d-, 2 qo-/o-, 3 l-, 4 k-. A valid chain has
strictly increasing slots (no slot twice, d- only behind op-/of-, R45). y-/t-/p- are not
R41 shells and are transparent for the order. R66: the c-bank clusters cth/ckh/cph/cfh
occupy the comparative slot (4) like k-; the gallows consonant stays the first root
consonant.
"""

# eva -> (class, slot, heb, de)
R41_INVENTORY = {
    'op': ('kompositum',   0, 'עַ+פֶּ', 'auf/an der Öffnung von'),   # R48, outer wrapper
    'of': ('kompositum',   0, 'עַ+פֶּ', 'auf/an der Öffnung von'),   # = op- (weak Pe)
    'd':  ('relativ',      1, 'דְּ',    'von/dessen'),               # R45, outermost inner shell
    'qo': ('konjunktion',  2, 'וְ',     'und/auch'),
    'o':  ('konjunktion',  2, 'עַ',     'auf/bei'),
    'l':  ('praeposition', 3, 'לְ',     'zu/für'),
    'k':  ('komparativ',   4, 'כְּ',     'wie/als'),                 # Kaf comparationis (R33)
}

# R66 c-bank ligature: cluster -> gallows consonant that stays in the root
_CXH_EXPANSION = {'cth': 't', 'ckh': 'k', 'cph': 'p', 'cfh': 'f'}
_R41_KOMPARATIV_SLOT = R41_INVENTORY['k'][1]

# y-/t- (verbal) and p- (nominal) are no R41 shells
_NONR41_PREFIXES = {'y', 't', 'p'}
_CHAIN_STRIP = sorted(set(R41_INVENTORY) | _NONR41_PREFIXES, key=len, reverse=True)
_CHAIN_CAP = 5   # guard against pathological depth

# Suffixes observed across the morph fields of the lexicon, plus the relative suffixes
# of the R41 rootless connective (longest first: 'eedy' before 'edy').
_KNOWN_SUFFIXES = ['aiin', 'chy', 'dy', 'ol', 'in', 'ty', 'y', 'm', 'r', 's', 'l']
R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy']


def _cxh_step(rest, last_slot):
    """
    R66: does `rest` start with a c-bank cluster while the comparative slot (4) is still
    free (slot > last_slot)? Then c+h are consumed as the prefix and the gallows
    consonant is put back in front of the remainder.
    Returns (label, new_rest, slot) or None.
    """
    if _R41_KOMPARATIV_SLOT <= last_slot:
        return None
    for cxh, gallows in _CXH_EXPANSION.items():
        if rest.startswith(cxh) and len(rest) > len(cxh):
            return cxh, gallows + rest[len(cxh):], _R41_KOMPARATIV_SLOT
    return None
