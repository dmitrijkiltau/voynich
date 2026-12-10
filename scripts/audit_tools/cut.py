#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cut.py - Candidate Uniqueness Test (CUT), Phase 1: lexicon CUT.

Python port of the app's CUT (voynich-svelte/src/lib/components/sections/validierung/
cut.utils.js, served by /api/cut). Same prefix/suffix lists, scoring weights, R41
rootless connective, reading collapse and aggregate metrics, so the same tokens give the
same candidates and the same figures. cut_parity.py checks exactly that against /api/cut
and fails on any drift; after a change to cut.utils.js, grammar.data.js or the
scoring, update this file and rerun it.

For an EVA token it generates every reading via prefix/suffix stripping against the
lexicon, scores them, and reports the dominant candidate together with the ambiguity
metrics (TopGap, candidateCount). The aggregate report separates coverage (tokens with
at least one reading) from exclusivity (after readings with an identical morpheme chain
are collapsed, see collapse_readings).

The scoring reads confidenceStars, rulesApplied and candidate of the ENRICHED lexicon
(GET /api/lexicon, not raw=true), see lexicon_source.py.

Usage:
  python3 cut.py <token...>              # analyze specific tokens
  python3 cut.py --sample N              # N tokens drawn from the corpus base (view all)
  python3 cut.py --app-sample SRC        # exactly the tokens of an /api/cut response (URL or JSON file)
  python3 cut.py --seed S                # deterministic sample (default: 42)
  python3 cut.py --collapse              # show the collapsed readings per token
  python3 cut.py --json                  # machine-readable JSON output
  python3 cut.py --report                # aggregate metrics, same fields as /api/cut phase1
  python3 cut.py --seeds K               # stability run over K seeds (aggregate metrics only)
  python3 cut.py --dump-ambiguous        # list the competing readings individually
  python3 cut.py --lexicon SRC           # enriched lexicon URL or saved JSON response

Environment:
  VOYNICH_LEXICON  lexicon URL or saved JSON response (see lexicon_source.py)
  VOYNICH_DATA     directory with voynich_corpus.tsv for --sample (see corpus.py)
"""
import re, sys, json, argparse, urllib.request
from decimal import Decimal, ROUND_HALF_UP
import lexicon_source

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
    (`candidate`/`confidenceStars` are computed at build time in src/lib/components/sections/archive/model.js);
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


# ---------------------------------------------------------------------------
# Sampling (mirrors buildSamplePool / seededSample / createRng)
# ---------------------------------------------------------------------------

def create_rng(seed):
    """mulberry32, bit-identical to createRng() in random-text.utils.js."""
    mask = 0xFFFFFFFF
    s = seed & mask

    def imul(a, b):
        return (a * b) & mask

    def rng():
        nonlocal s
        s = (s + 0x6D2B79F5) & mask
        t = imul(s ^ (s >> 15), 1 | s)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & mask) ^ t
        return ((t ^ (t >> 14)) & mask) / 4294967296

    return rng


def seeded_sample(pool, n, rng):
    """Partial Fisher-Yates with an injected RNG, same draw order as the app."""
    arr = list(pool)
    take = min(n, len(arr))
    for i in range(take):
        j = i + int(rng() * (len(arr) - i))
        arr[i], arr[j] = arr[j], arr[i]
    return arr[:take]


def build_sample_pool(loci):
    """
    One pool entry per majority-agreed occurrence (agreed/total > 0.5), counted once per
    locus line and word, grouped by word in order of first appearance, like TOKEN_INDEX.
    Frequency-weighted: common tokens are drawn more often. `loci`: corpus.load('all').
    """
    counts = {}
    for loc in loci:
        toks = loc['tokens']
        seen = set()
        for t in toks:
            w = t['word']
            if w in seen:
                continue
            seen.add(w)
            counts.setdefault(w, 0)
            if t['agreed'] is not None and t['agreed'] / t['total'] > 0.5:
                counts[w] += 1
    return [w for w, n in counts.items() for _ in range(n)]


def load_cut_response(source):
    """An /api/cut response from a URL or a saved JSON file."""
    if re.match(r'https?://', source):
        req = urllib.request.Request(source, headers={'User-Agent': 'voynich-audit-tools'})
        with urllib.request.urlopen(req, timeout=120) as r:
            payload = json.load(r)
    else:
        with open(source, encoding='utf-8') as f:
            payload = json.load(f)
    return payload


# ---------------------------------------------------------------------------
# Formatting
# ---------------------------------------------------------------------------

def _cand_fields(c):
    """(heb, de, rules) of a candidate, from its lexicon entry or the connective itself."""
    e = c['entry']
    if e:
        return e.get('heb') or '', e.get('de') or '', e.get('rulesApplied') or []
    return c.get('heb', ''), c.get('de', ''), c.get('rules', [])


def fmt_human(token, candidates, metrics):
    lines = [f'\n=== CUT: {token} ===',
             f'  candidates: {metrics["candidateCount"]}  TopGap: {metrics["topGap"]}']
    for i, c in enumerate(candidates[:10]):
        heb, de, rules = _cand_fields(c)
        lex = 'R41' if c.get('connective') else ('★' if c['entry'] else ' ')
        pre = f'[{c["prefix"]}-]' if c['prefix'] else ''
        suf = f'[-{c["suffix"]}]' if c['suffix'] else ''
        root = c['root'] if c['root'] else 'Ø'
        de = de[:44] + '…' if len(de) > 44 else de
        line = f'  #{i+1:2d} {lex:>3s} {pre}{root}{suf:<22s}  {c["score"]:6.1f}' + (f'  {heb}' if heb else '')
        if de:
            line += f'  ({de})'
        if c.get('viaAlias'):
            line += f'  [alias → {c["viaAlias"]}]'
        lines.append(line)
        if rules:
            lines.append(f'        rules: {", ".join(rules)}')
    return '\n'.join(lines)


def fmt_json(token, candidates, metrics):
    out = []
    for c in candidates:
        heb, de, rules = _cand_fields(c)
        out.append({
            'prefix': c['prefix'], 'root': c['root'], 'suffix': c['suffix'], 'score': c['score'],
            'entry': bool(c['entry']), 'connective': bool(c.get('connective')),
            'viaAlias': c.get('viaAlias'), 'heb': heb, 'de': de, 'rules': rules,
        })
    return {'token': token, 'candidates': out, 'metrics': metrics}


def _show(c):
    return (f'[{c["prefix"]}-]' if c['prefix'] else '') + (c['root'] or 'Ø') + \
           (f'[-{c["suffix"]}]' if c['suffix'] else '')


def print_report(r):
    print('\n=== REPORT (/api/cut phase1 fields) ===')
    print(f'  tokens analyzed:          {r["sampleSize"]}  ({r["distinctTypeCount"]} distinct)')
    print(f'  coverage (>= 1 reading):  {r["readableSampleSize"]}/{r["sampleSize"]} = {r["coverage"]:.0f} %')
    print(f'  --- raw, over all tokens ---')
    print(f'  TopGap median:            {r["topGapMedian"]:.1f}')
    print(f'  top-1 quote (> 20 pt):    {r["top1Quote"]:.0f} %')
    print(f'  ambiguity index:          {r["ambiguityIndex"]}')
    print(f'  --- collapsed, readable tokens only ---')
    print(f'  TopGap median:            {r["topGapMedianCollapsed"]:.1f}   (OP5 target: > 20)')
    print(f'  top-1 quote (> 20 pt):    {r["top1QuoteCollapsed"]:.0f} %')
    print(f'  exclusivity rate:         {r["exclusivityRate"]:.0f} %   (OP5 target: >= 80)')
    print(f'  ambiguity index:          {r["ambiguityIndexCollapsed"]}')
    c = r['classes']
    print(f'  unambiguous {c["EINDEUTIG"]} · same gloss {c["GLOSSENGLEICH"]} · '
          f'connective fallback {c["KONNEKTIV_FALLBACK"]} · competing {c["ECHT"]} · no reading {c["OHNE_LESART"]}')
    if r['hotspotRules']:
        print('  hotspot rules:            ' + ', '.join(f'{h["id"]}({h["count"]})' for h in r['hotspotRules']))


def print_stability(runs):
    """Spread of the key figures over several seeds."""
    print(f'\n=== STABILITY over {len(runs)} seeds ===')
    for key, label in [('topGapMedian', 'TopGap median (raw)'),
                       ('topGapMedianCollapsed', 'TopGap median (collapsed)'),
                       ('exclusivityRate', 'exclusivity rate %'),
                       ('coverage', 'coverage %')]:
        vs = [x[key] for x in runs]
        print(f'  {label:<28} min {min(vs):.0f} / median {_median(vs):.0f} / max {max(vs):.0f}'
              f'   spread {max(vs) - min(vs):.0f}')


def print_ambiguous(per_token_collapsed):
    print('\n--- competing readings ---')
    seen = set()
    for t in per_token_collapsed:
        if classify(t['candidates']) != 'ECHT' or t['token'] in seen:
            continue
        seen.add(t['token'])
        a, b = t['candidates'][0], t['candidates'][1]
        print(f'  {t["token"]:<12} TopGap {t["metrics"]["topGap"]:>5}  '
              f'{_show(a):<20} {_gloss(a)[:30]:<32} || {_show(b):<20} {_gloss(b)[:30]}')


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser(
        description='Candidate Uniqueness Test (CUT), Phase 1: lexicon CUT (port of the app).',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=('Examples:\n'
                '  %(prog)s choly daiin chor\n'
                '  %(prog)s --sample 1000 --seed 42 --report\n'
                '  %(prog)s --app-sample https://voynich.kiltau.com/api/cut?sampleSize=1000 --report\n'
                '  %(prog)s --json choly daiin\n'),
    )
    ap.add_argument('tokens', nargs='*', help='EVA tokens to analyze')
    ap.add_argument('--sample', type=int, metavar='N',
                    help='draw N tokens from the corpus base (voynich_corpus.tsv, view all)')
    ap.add_argument('--app-sample', metavar='SRC', dest='app_sample',
                    help='analyze exactly the tokens of an /api/cut response (URL or JSON file); '
                         'the consensus export lacks the label loci, so --sample draws a different sample')
    ap.add_argument('--seed', type=int, default=42, metavar='S',
                    help='seed for --sample (default 42; without a fixed seed no CUT figure is reproducible)')
    ap.add_argument('--collapse', action='store_true',
                    help='show the collapsed readings per token (aggregates always report both)')
    ap.add_argument('--seeds', type=int, metavar='K',
                    help='stability run over K seeds (1..K), aggregate metrics only; needs --sample')
    ap.add_argument('--dump-ambiguous', action='store_true', dest='dump_ambiguous',
                    help='list the competing readings individually')
    ap.add_argument('--json', action='store_true', dest='as_json',
                    help='machine-readable JSON output (one object per token, array if multiple)')
    ap.add_argument('--report', action='store_true', help='print the aggregate report')
    lexicon_source.add_argument(ap, full=True)
    a = ap.parse_args()

    if not a.tokens and not a.sample and not a.app_sample:
        ap.print_help()
        sys.exit(0)
    if a.seeds and not a.sample:
        print('Error: --seeds needs --sample N.', file=sys.stderr)
        sys.exit(1)

    try:
        lexicon = lexicon_source.load(a.lexicon)
        index = load_lexicon(lexicon)
    except Exception as exc:
        print(f'Error: lexicon could not be loaded from {a.lexicon}: {exc}', file=sys.stderr)
        print('Use --lexicon URL|PATH or set VOYNICH_LEXICON.', file=sys.stderr)
        sys.exit(1)
    aliases = lexicon['aliases']
    print(f'[CUT] lexicon loaded: {len(index)} entries, {len(aliases)} aliases  |  {a.lexicon} (v{lexicon["version"]})',
          file=sys.stderr)

    pool = None
    if a.sample:
        import corpus
        pool = build_sample_pool(corpus.load('all'))

    def draw(seed):
        return seeded_sample(pool, a.sample, create_rng(seed))

    if a.seeds:
        runs = [score_sampled_tokens(draw(s), index, aliases) for s in range(1, a.seeds + 1)]
        print_stability(runs)
        return

    tokens = list(a.tokens)
    if a.app_sample:
        payload = load_cut_response(a.app_sample)
        app_version = payload.get('version')
        if app_version and app_version != lexicon['version']:
            print(f'Warning: /api/cut is v{app_version}, lexicon is v{lexicon["version"]}: figures may differ.',
                  file=sys.stderr)
        sampled = [t['token'] for t in payload['phase1']['perToken']]
        tokens += sampled
        print(f'[CUT] app sample: {len(sampled)} tokens.', file=sys.stderr)
    if pool:
        sampled = draw(a.seed)
        tokens += sampled
        print(f'[CUT] sample: {len(sampled)} tokens from the consensus export (seed {a.seed}).', file=sys.stderr)
    if not tokens:
        print('No tokens given.', file=sys.stderr)
        sys.exit(1)

    res = score_sampled_tokens(tokens, index, aliases)
    rows = res['perTokenCollapsed'] if a.collapse else res['perToken']
    if a.as_json:
        out = [fmt_json(t['token'], t['candidates'], t['metrics']) for t in rows]
        print(json.dumps(out[0] if len(out) == 1 else out, ensure_ascii=False, indent=2))
    else:
        for t in rows:
            print(fmt_human(t['token'], t['candidates'], t['metrics']))

    if a.report:
        print_report(res)
    if a.dump_ambiguous:
        print_ambiguous(res['perTokenCollapsed'])


if __name__ == '__main__':
    main()
