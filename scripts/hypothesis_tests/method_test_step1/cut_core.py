#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cut_core.py - candidate generation, scoring, reading collapse and aggregate metrics of
the CUT (Phase 1), the library part of scripts/audit_tools/cut.py without the CLI,
lexicon_source and sampling. That file is a port of the app's cut.utils.js
(/api/cut) and the same tokens give the same candidates and figures; keep this copy in
step with it (cut_parity.py in audit_tools checks the original against the API).

load_lexicon() needs the ENRICHED lexicon (GET /api/lexicon, not raw=true).
"""
import re
from decimal import Decimal, ROUND_HALF_UP

# ---------------------------------------------------------------------------
# Inventory (mirrors grammar.data.js: PREFIX_STRIPPING / GRAMMAR_SUFFIXES)
# ---------------------------------------------------------------------------
# PREFIX_STRIPPING: every mechanical surface form, longest first (stable order).
PREFIXES = ['op', 'of', 'qo', 'ol', 'd', 'o', 'l', 'k', 'c', 'p', 'y', 't']
# GRAMMAR_SUFFIXES without the leading '-', longest first (stable order).
SUFFIXES = ['aiin', 'dam', 'dal', 'ody', 'aly', 'ary', 'edy', 'dy', 't']
# lexicon.meta.js AUTO_DERIVED_RULES: rules derived automatically, excluded from the hotspots.
AUTO_DERIVED_RULES = {
    'R1', 'R2', 'R6', 'R7', 'R8', 'R9', 'R10', 'R11', 'R14', 'R15', 'R17', 'R19', 'R24',
    'R34', 'R38', 'R41', 'R43', 'R52a', 'R58', 'R60',
}

MIN_ROOT_LEN = 2

W_ROOT_KNOWN = 20
W_ROOT_UNKNOWN = -25
W_STARS_MULT = 4
W_RULES_MULT = 2
W_WORD_FAMILY = 8
W_CANDIDATE = -15
W_UNCERTAIN = -15
W_PREFIX_DOC = 15
W_SUFFIX_DOC = 10
W_CONNECTIVE = 0
W_ALIAS_RESOLVED = 8

# ---------------------------------------------------------------------------
# R41: rootless connective formula (prefix chain + genitive/relative suffix)
# ---------------------------------------------------------------------------
R41_PREFIX_GLOSS = {
    'qok': ('וְכְּ', 'und wie'),
    'qod': ('וְדְּ', 'und von'),
    'qo':  ('וְ', 'und/auch'),
    'o':   ('עַ', 'auf/bei'),
    'l':   ('לְ', 'zu/für'),
    'k':   ('כְּ', 'wie/als'),
    'd':   ('דְּ', 'von/aus'),
    'op':  ('עַ+פֶּ', 'auf/an dem Mund von'),
    'of':  ('עַ+פֶּ', 'auf/an dem Mund von'),
}
R41_HIERARCHY_ORDER = ['d', 'o', 'qo', 'qod', 'l', 'k', 'qok', 'op', 'of']
R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy']
R41_SUFFIX_GLOSS = {
    'eedy': ('אֵדִּי', 'von/dessen (e-Variante)'),
    'edy':  ('דִּי', 'von/dessen'),
    'ody':  ('דִּי', 'von/dessen'),
    'dy':   ('דִּي', 'von/dessen'),
}
# length-descending, stable over the insertion order above (as in the app)
_R41_ORDERED = sorted(R41_PREFIX_GLOSS, key=len, reverse=True)


# ---------------------------------------------------------------------------
# JavaScript semantics the app's figures depend on
# ---------------------------------------------------------------------------

def _truthy(v):
    """JS truthiness: objects and arrays are always truthy, even when empty."""
    return not (v is None or v is False or v == 0 or v == '')


def _to_fixed(x, digits):
    """Number.prototype.toFixed on the exact double (ties round up); Python's round() does not."""
    return float(Decimal(x).quantize(Decimal(1).scaleb(-digits), rounding=ROUND_HALF_UP))


def _median(xs):
    xs = sorted(xs)
    if not xs:
        return 0
    mid = len(xs) // 2
    return xs[mid] if len(xs) % 2 else (xs[mid - 1] + xs[mid]) / 2


# ---------------------------------------------------------------------------
# Lexicon
# ---------------------------------------------------------------------------

def load_lexicon(lexicon):
    """
    Index of a lexicon_source.load() result: {eva: entry}. Needs the enriched lexicon
    (`candidate`/`confidenceStars` are computed at build time in src/lib/index.js);
    on raw=true data the score would silently differ from the app, so refuse it.
    """
    entries = lexicon['entries']
    if any('candidate' not in e for e in entries):
        raise ValueError(
            'lexicon is not enriched (no `candidate` field). CUT needs GET /api/lexicon without '
            'raw=true: python3 lexicon_source.py --save --full')
    return {e['eva']: e for e in entries}


# ---------------------------------------------------------------------------
# Scoring
# ---------------------------------------------------------------------------

def score_candidate(entry, has_prefix, has_suffix, via_alias=False):
    score = 0
    if entry:
        score += W_ROOT_KNOWN
        score += (entry.get('confidenceStars') or 0) * W_STARS_MULT
        score += min(len(entry.get('rulesApplied') or []), 5) * W_RULES_MULT
        if _truthy(entry.get('relatedTo')):
            score += W_WORD_FAMILY
        if _truthy(entry.get('candidate')):
            score += W_CANDIDATE
        if _truthy(entry.get('uncertain')):
            score += W_UNCERTAIN
        if via_alias:
            score += W_ALIAS_RESOLVED
    else:
        score += W_ROOT_UNKNOWN
    if has_prefix:
        score += W_PREFIX_DOC
    if has_suffix:
        score += W_SUFFIX_DOC
    return score


# ---------------------------------------------------------------------------
# Candidate generation
# ---------------------------------------------------------------------------

def _match_prefix_chain(stem):
    """Consume `stem` completely as 1-2 R41 prefixes in valid hierarchy order, else None."""
    if not stem:
        return None
    if stem in R41_PREFIX_GLOSS:
        return [stem]
    for p1 in _R41_ORDERED:
        if not stem.startswith(p1):
            continue
        rest = stem[len(p1):]
        if not rest or rest not in R41_PREFIX_GLOSS:
            continue
        i1 = R41_HIERARCHY_ORDER.index(p1) if p1 in R41_HIERARCHY_ORDER else -1
        i2 = R41_HIERARCHY_ORDER.index(rest) if rest in R41_HIERARCHY_ORDER else -1
        if i1 >= 0 and i2 >= 0 and i1 <= i2:
            return [p1, rest]
    return None


def _connective_candidates(token):
    """R41 rootless connective: token == prefix chain (<= 2 layers) + relative suffix."""
    out, seen = [], set()
    for suf in R41_RELATIVE_SUFFIXES:
        if not token.endswith(suf) or len(token) <= len(suf):
            continue
        chain = _match_prefix_chain(token[:-len(suf)])
        if not chain:
            continue
        key = (tuple(chain), suf)
        if key in seen:
            continue
        seen.add(key)
        heb = ''.join(R41_PREFIX_GLOSS[p][0] for p in chain) + R41_SUFFIX_GLOSS[suf][0]
        de = '-'.join([R41_PREFIX_GLOSS[p][1] for p in chain] + [R41_SUFFIX_GLOSS[suf][1]])
        out.append({
            'prefix': '-'.join(chain), 'root': '', 'suffix': suf,
            'score': W_CONNECTIVE + W_PREFIX_DOC + W_SUFFIX_DOC,
            'entry': False, 'rules': ['R41'], 'heb': heb, 'de': de, 'connective': True,
        })
    return out


def generate_candidates(token, index, aliases, prefixes=PREFIXES, suffixes=SUFFIXES):
    """
    All readings of `token`, score-descending. Candidate:
    {prefix, root, suffix, score, entry (lexicon entry, False for the R41 connective),
     viaAlias, connective?, rules?, heb?, de?}
    """
    seen, results = set(), []

    def try_candidate(prefix, root, suffix):
        key = (prefix, root, suffix)
        if key in seen or len(root) < MIN_ROOT_LEN:
            return
        seen.add(key)
        entry = index.get(root)
        via_alias = None
        if entry is None:
            canonical = aliases.get(root)
            if canonical:
                entry = index.get(canonical)
                if entry is not None:
                    via_alias = canonical
        score = score_candidate(entry, bool(prefix), bool(suffix), bool(via_alias))
        if score <= 0 and entry is None:
            return
        results.append({'prefix': prefix, 'root': root, 'suffix': suffix, 'score': score,
                        'entry': entry, 'viaAlias': via_alias})

    try_candidate('', token, '')
    for p in prefixes:
        if token.startswith(p) and len(token) > len(p):
            rem = token[len(p):]
            try_candidate(p, rem, '')
            for s in suffixes:
                if rem.endswith(s) and len(rem) > len(s):
                    try_candidate(p, rem[:-len(s)], s)
    for s in suffixes:
        if token.endswith(s) and len(token) > len(s):
            try_candidate('', token[:-len(s)], s)

    # R41 rootless connective: runs independent of MIN_ROOT_LEN, there is no root slot.
    for cand in _connective_candidates(token):
        key = ('R41', cand['prefix'], cand['suffix'])
        if key in seen:
            continue
        seen.add(key)
        results.append(cand)

    results.sort(key=lambda c: c['score'], reverse=True)
    return results


def compute_metrics(candidates):
    n = len(candidates)
    if n >= 2:
        top_gap = _to_fixed(candidates[0]['score'] - candidates[1]['score'], 2)
        top_gap = int(top_gap) if top_gap == int(top_gap) else top_gap
    elif n == 1:
        top_gap = candidates[0]['score']
    else:
        top_gap = 0
    return {'candidateCount': n, 'topGap': top_gap}


# ---------------------------------------------------------------------------
# Reading collapse
#
# Two derivations that resolve to the same morpheme chain are a bookkeeping duplicate,
# not a competing reading: `l-` + `chedy` (morph "k- + dy") == `lchedy` (morph "l- + k- +
# dy"); `op-chey` re-merges with `o-p-chey`. Mechanical, morph-field driven; declared
# allomorphy (relatedTo) is a judgment call and is not part of the CUT.
# ---------------------------------------------------------------------------
_PREFIX_ATOMS = ['op', 'of', 'qo', 'd', 'o', 'l', 'k', 'y', 't', 'p']
_PREFIX_ATOMS_ORD = sorted(_PREFIX_ATOMS, key=len, reverse=True)

_GLOSS_STOP = {
    'der', 'die', 'das', 'dem', 'den', 'und', 'von', 'auf', 'zu', 'für', 'wie',
    'als', 'ein', 'eine', 'im', 'in', 'am', 'bei', 'kurzform', 'basisform',
    'langform', 'variante',
}


def _atomize(p):
    """'ol' -> ['o','l'], 'yt' -> ['y','t']; unrecognized strings pass through unchanged."""
    if not p:
        return []
    if p in _PREFIX_ATOMS:
        return [p]
    rest, out = p, []
    while rest:
        atom = next((a for a in _PREFIX_ATOMS_ORD if rest.startswith(a)), None)
        if atom is None:
            return [p]
        out.append(atom)
        rest = rest[len(atom):]
    return out


def _remerge(parts):
    """Re-merge o+p / o+f into the R41 shell op-/of- (slot 0, R48)."""
    out, i = [], 0
    while i < len(parts):
        if i + 1 < len(parts) and parts[i] == 'o' and parts[i + 1] in ('p', 'f'):
            out.append('o' + parts[i + 1])
            i += 2
        else:
            out.append(parts[i])
            i += 1
    return out


def _expand_root(root, index, aliases, depth=0):
    """Resolve a root recursively via its `morph` field into single morphemes."""
    if not root:
        return []
    entry = index.get(root)
    if entry is None:
        entry = index.get(aliases.get(root, ''))
    if entry is None or depth > 3:
        return [root]
    morph = entry.get('morph') or ''
    if '+' not in morph:
        return [entry['eva']]
    parts = []
    for raw in morph.split('+'):
        seg = re.sub(r'^-+|-+$', '', raw.strip())
        if not seg or seg == 'Ø':
            continue
        for a in _atomize(seg):
            if a != entry['eva'] and a in index:
                parts.extend(_expand_root(a, index, aliases, depth + 1))
            else:
                parts.append(a)
    return parts or [entry['eva']]


def morph_chain(cand, index, aliases):
    """Canonical morpheme chain of a candidate; equal chains are the same reading."""
    parts = _atomize(cand['prefix']) + _expand_root(cand['root'], index, aliases)
    if cand['suffix']:
        parts.append(cand['suffix'])
    return '·'.join(_remerge([x for x in parts if x]))


def gloss_tokens(de):
    """Content words of a gloss (bracketed asides dropped), for the same-gloss check."""
    cleaned = re.sub(r'\([^)]*\)', ' ', de or '')
    words = re.split(r'[^A-Za-z0-9_äöüßÄÖÜ]+', cleaned.lower())
    return {w for w in words if len(w) > 2 and w not in _GLOSS_STOP}


def collapse_readings(candidates, index, aliases):
    """One reading per morpheme chain (highest score wins); stays score-descending."""
    best, order = {}, []
    for c in candidates:
        key = morph_chain(c, index, aliases)
        if key not in best:
            best[key] = c
            order.append(key)
        elif c['score'] > best[key]['score']:
            best[key] = c
    return sorted((best[k] for k in order), key=lambda c: c['score'], reverse=True)


def classify(candidates):
    """
    Residual ambiguity of an (already collapsed) candidate list:
      OHNE_LESART        no candidate (a coverage problem, not ambiguity)
      EINDEUTIG          exactly one reading
      GLOSSENGLEICH      two readings with overlapping meaning
      KONNEKTIV_FALLBACK the R41 rootless connective competes with a lexical root
      ECHT               competing readings with different meaning
    """
    if not candidates:
        return 'OHNE_LESART'
    if len(candidates) == 1:
        return 'EINDEUTIG'
    a, b = candidates[0], candidates[1]
    if a['root'] == '' or b['root'] == '':
        return 'KONNEKTIV_FALLBACK'
    if gloss_tokens(_gloss(a)) & gloss_tokens(_gloss(b)):
        return 'GLOSSENGLEICH'
    return 'ECHT'


def _gloss(cand):
    """German gloss of a candidate: the lexicon entry's, else the connective's own."""
    entry = cand['entry']
    if entry and entry.get('de') is not None:
        return entry['de']
    return cand.get('de') or ''


# ---------------------------------------------------------------------------
# Aggregate metrics (the /api/cut phase1 fields)
# ---------------------------------------------------------------------------

def score_sampled_tokens(tokens, index, aliases):
    """
    Phase 1 over an already drawn token list. Returns the fields of /api/cut `phase1`
    plus `perToken` (uncollapsed candidates) and `perTokenCollapsed`.
    """
    per_token = []
    for token in tokens:
        cands = generate_candidates(token, index, aliases)
        per_token.append({'token': token, 'candidates': cands, 'metrics': compute_metrics(cands)})
    n = len(per_token)

    gaps = [t['metrics']['topGap'] for t in per_token]
    top1_quote = sum(1 for g in gaps if g > 20) / n * 100 if n else 0
    ambiguity = sum(t['metrics']['candidateCount'] for t in per_token) / n if n else 0

    rule_freq = {}
    for t in per_token:
        winner = t['candidates'][0]['entry'] if t['candidates'] else None
        for r in (winner.get('rulesApplied') or []) if winner else []:
            if r not in AUTO_DERIVED_RULES:
                rule_freq[r] = rule_freq.get(r, 0) + 1
    hotspots = [{'id': r, 'count': c} for r, c in sorted(rule_freq.items(), key=lambda x: -x[1])[:5]]

    classes = {'OHNE_LESART': 0, 'EINDEUTIG': 0, 'GLOSSENGLEICH': 0, 'KONNEKTIV_FALLBACK': 0, 'ECHT': 0}
    readable_gaps, readable_counts, exclusive = [], [], 0
    collapsed_per_token = []
    for t in per_token:
        collapsed = collapse_readings(t['candidates'], index, aliases)
        collapsed_per_token.append({'token': t['token'], 'candidates': collapsed,
                                    'metrics': compute_metrics(collapsed)})
        cls = classify(collapsed)
        classes[cls] += 1
        if cls == 'OHNE_LESART':
            continue
        if cls != 'ECHT':
            exclusive += 1
        m = compute_metrics(collapsed)
        readable_gaps.append(m['topGap'])
        readable_counts.append(m['candidateCount'])
    nr = len(readable_gaps)

    return {
        'perToken': per_token,
        'perTokenCollapsed': collapsed_per_token,
        'sampleSize': n,
        'distinctTypeCount': len(set(tokens)),
        'topGapMedian': _to_fixed(_median(gaps), 1),
        'top1Quote': _to_fixed(top1_quote, 0),
        'ambiguityIndex': _to_fixed(ambiguity, 1),
        'hotspotRules': hotspots,
        'coverage': _to_fixed(nr / n * 100, 0) if n else 0,
        'readableSampleSize': nr,
        'exclusivityRate': _to_fixed(exclusive / nr * 100, 0) if nr else 0,
        'topGapMedianCollapsed': _to_fixed(_median(readable_gaps), 1),
        'top1QuoteCollapsed': _to_fixed(sum(1 for g in readable_gaps if g > 20) / nr * 100, 0) if nr else 0,
        'ambiguityIndexCollapsed': _to_fixed(sum(readable_counts) / nr, 1) if nr else 0,
        'classes': classes,
    }


def _cand_fields(c):
    """(heb, de, rules) of a candidate, from its lexicon entry or the connective itself."""
    e = c['entry']
    if e:
        return e.get('heb') or '', e.get('de') or '', e.get('rulesApplied') or []
    return c.get('heb', ''), c.get('de', ''), c.get('rules', [])
