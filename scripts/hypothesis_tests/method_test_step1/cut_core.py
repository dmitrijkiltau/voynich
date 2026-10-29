#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cut_core.py - candidate generation, scoring, collapse and report metrics,
copied verbatim from the project's cut.py (Phase 1, v9.9.7 state as delivered
in the project, 2026-10-10). Only the CLI (main, fmt_*) is left out.
"""
import re

_BASE_PREFIXES = [
    'qo', 'she', 'sho', 'do', 'ol', 'yt', 'op', 'of',
    'ch', 'sh', 'y', 't', 'k', 'd', 'e', 'l', 'o', 'p', 's',
]
_KNOWN_SUFFIXES = ['aiin', 'chy', 'dy', 'ol', 'in', 'ty', 'y', 'm', 'r', 's', 'l']

W_ROOT_KNOWN     = +20
W_PREFIX_DOC     = +15
W_SUFFIX_DOC     = +10
W_RULE_FULFILLED = +10
W_WORD_FAMILY    = +8
W_STARS_MAX      = +5
W_UNCERTAIN      = -15
W_ROOT_UNKNOWN   = -25

MIN_ROOT_LEN = 2

R41_INVENTORY = {
    'op': ('kompositum',   0, 'עַ+פֶּ', 'auf/an der Öffnung von'),
    'of': ('kompositum',   0, 'עַ+פֶּ', 'auf/an der Öffnung von'),
    'd':  ('relativ',      1, 'דְּ',    'von/dessen'),
    'qo': ('konjunktion',  2, 'וְ',     'und/auch'),
    'o':  ('konjunktion',  2, 'עַ',     'auf/bei'),
    'l':  ('praeposition', 3, 'לְ',     'zu/für'),
    'k':  ('komparativ',   4, 'כְּ',     'wie/als'),
}

_CXH_EXPANSION = {'cth': 't', 'ckh': 'k', 'cph': 'p', 'cfh': 'f'}
R41_CXH_INVENTORY = {
    'cth': ('komparativ', 4, 'כְּ+ת/ט', 'wie/als (Bank-Ligatur R66, Galgen t)'),
    'ckh': ('komparativ', 4, 'כְּ+כ',   'wie/als (Bank-Ligatur R66, Galgen k)'),
    'cph': ('komparativ', 4, 'כְּ+פּ',   'wie/als (Bank-Ligatur R66, Galgen p)'),
    'cfh': ('komparativ', 4, 'כְּ+פ/ף', 'wie/als (Bank-Ligatur R66, Galgen f)'),
}
_R41_KOMPARATIV_SLOT = R41_INVENTORY['k'][1]

R41_PREFIX_GLOSS = {eva: (heb, de) for eva, (_kl, _sl, heb, de) in R41_INVENTORY.items()}
R41_PREFIX_GLOSS.update({eva: (heb, de) for eva, (_kl, _sl, heb, de) in R41_CXH_INVENTORY.items()})


def _cxh_step(rest, last_slot):
    if _R41_KOMPARATIV_SLOT <= last_slot:
        return None
    for cxh, gallows in _CXH_EXPANSION.items():
        if rest.startswith(cxh) and len(rest) > len(cxh):
            return cxh, gallows + rest[len(cxh):], _R41_KOMPARATIV_SLOT
    return None


def _r41_slot(eva):
    e = R41_INVENTORY.get(eva)
    return e[1] if e else None


R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy']
R41_SUFFIX_GLOSS = {
    'eedy': ('אֵדִּי', 'von/dessen'),
    'edy':  ('דִּי',  'von/dessen'),
    'ody':  ('דִּי',  'von/dessen'),
    'dy':   ('דִּי',  'von/dessen'),
}

W_CONNECTIVE     = 0
W_ALIAS_RESOLVED = 8


def load_lexicon(lexicon):
    index = {}
    dynamic_prefixes = set()
    for e in lexicon['entries']:
        section = e.get('section') or ''
        if section.startswith('PREF_'):
            dynamic_prefixes.add(section[len('PREF_'):].lower())
        index[e['eva']] = {
            'eva': e['eva'],
            'morph': e.get('morph') or '',
            'heb': e.get('heb') or '',
            'de': e.get('de') or '',
            'rulesApplied': list(e.get('rulesApplied') or []),
            'uncertain': e.get('uncertain') is True,
            'hasRelated': bool(e.get('relatedTo')),
            'relatedTo': e.get('relatedTo'),
            'arrayName': section,
        }
    return index, dynamic_prefixes


def _score(root, prefix, suffix, index, aliases=None):
    score = 0.0
    entry = index.get(root)
    resolved_via = None

    if entry is None and aliases:
        canonical = aliases.get(root)
        if canonical:
            entry = index.get(canonical)
            if entry:
                resolved_via = canonical

    if entry:
        score += W_ROOT_KNOWN
        rules = entry['rulesApplied']
        if rules:
            score += W_RULE_FULFILLED
            score += min(len(rules), 5)
        if entry['hasRelated']:
            score += W_WORD_FAMILY
        if entry['uncertain']:
            score += W_UNCERTAIN
        if resolved_via:
            score += W_ALIAS_RESOLVED
    else:
        score += W_ROOT_UNKNOWN
        rules = []

    if prefix:
        score += W_PREFIX_DOC
    if suffix:
        score += W_SUFFIX_DOC

    return score, (entry['rulesApplied'] if entry else []), entry, resolved_via


_R41_ORDERED = sorted(R41_INVENTORY, key=len, reverse=True)


def _match_prefix_chain(stem):
    if not stem:
        return None
    rest, chain, last_slot = stem, [], -1
    while rest:
        hit = None
        for p in _R41_ORDERED:
            if not rest.startswith(p):
                continue
            slot = R41_INVENTORY[p][1]
            if slot > last_slot:
                hit, hit_slot = p, slot
                break
        if hit is None:
            break
        chain.append(hit)
        last_slot = hit_slot
        rest = rest[len(hit):]
    return chain if (chain and rest == '') else None


_NONR41_PREFIXES = {'y', 't', 'p'}
_CHAIN_STRIP = sorted(set(R41_INVENTORY) | _NONR41_PREFIXES, key=len, reverse=True)
_CHAIN_CAP = 5


def _documented_chains(token):
    stack = [([], token, -1)]
    while stack:
        chain, rest, max_slot = stack.pop()
        if len(chain) >= _CHAIN_CAP:
            continue
        for p in _CHAIN_STRIP:
            if not rest.startswith(p) or len(rest) - len(p) < 1:
                continue
            if p in R41_INVENTORY:
                slot = R41_INVENTORY[p][1]
                if slot <= max_slot:
                    continue
                if p == 'd' and any(c not in ('op', 'of') for c in chain):
                    continue
                new_max = slot
            else:
                new_max = max_slot
            new_chain = chain + [p]
            rem = rest[len(p):]
            if len(new_chain) >= 2 and len(rem) >= MIN_ROOT_LEN:
                yield new_chain, rem
            if rem:
                stack.append((new_chain, rem, new_max))
        cxh_hit = _cxh_step(rest, max_slot)
        if cxh_hit:
            label, rem, slot = cxh_hit
            new_chain = chain + [label]
            if len(new_chain) >= 2 and len(rem) >= MIN_ROOT_LEN:
                yield new_chain, rem
            if rem:
                stack.append((new_chain, rem, slot))


def _connective_candidates(token):
    out = []
    seen = set()
    for suf in R41_RELATIVE_SUFFIXES:
        if not token.endswith(suf) or len(token) <= len(suf):
            continue
        stem = token[:-len(suf)]
        chain = _match_prefix_chain(stem)
        if chain is None:
            continue
        key = (tuple(chain), suf)
        if key in seen:
            continue
        seen.add(key)

        prefix_disp = '-'.join(chain)
        heb = ''.join(R41_PREFIX_GLOSS[p][0] for p in chain) + R41_SUFFIX_GLOSS[suf][0]
        de_parts = [R41_PREFIX_GLOSS[p][1] for p in chain] + [R41_SUFFIX_GLOSS[suf][1]]
        de = '-'.join(de_parts)
        if suf == 'eedy':
            de += ' (e-Variante)'
        morph = f"{prefix_disp}- + Ø + -{suf}  [Konnektiv, wurzellos, R41]"

        out.append({
            'prefix': prefix_disp,
            'root': '',
            'suffix': suf,
            'score': float(W_CONNECTIVE + W_PREFIX_DOC + W_SUFFIX_DOC),
            'rules': ['R41'],
            'lexiconEntry': False,
            'heb': heb,
            'de': de,
            'morph': morph,
            'connective': True,
        })
    return out


def generate_candidates(token, index, prefixes, suffixes, aliases=None):
    seen = set()
    results = []

    def _try(prefix, root, suffix):
        key = (prefix, root, suffix)
        if key in seen:
            return
        if len(root) < MIN_ROOT_LEN and not (
            root in index or (aliases and aliases.get(root) in index)
        ):
            return
        seen.add(key)
        sc, rules, entry, resolved_via = _score(root, prefix, suffix, index, aliases)
        if sc <= 0 and not entry:
            return
        morph_label = (
            entry['morph'] if entry and entry['morph']
            else f"[{prefix}-]{root}[-{suffix}]".replace('[-]', '').replace('[]-', '')
        )
        if resolved_via:
            morph_label = f"{morph_label}  [Alias: {root} → {resolved_via}]"
        results.append({
            'prefix': prefix,
            'root': root,
            'suffix': suffix,
            'score': sc,
            'rules': rules,
            'lexiconEntry': entry is not None,
            'viaAlias': resolved_via,
            'heb': entry.get('heb', '') if entry else '',
            'de': entry.get('de', '') if entry else '',
            'morph': morph_label,
        })

    _try('', token, '')

    for p in prefixes:
        if token.startswith(p) and len(token) > len(p):
            rem = token[len(p):]
            _try(p, rem, '')
            for s in suffixes:
                if rem.endswith(s) and len(rem) > len(s):
                    _try(p, rem[:-len(s)], s)

    cxh_hit = _cxh_step(token, -1)
    if cxh_hit:
        label, rem, _slot = cxh_hit
        if len(rem) >= 1:
            _try(label, rem, '')
            for s in suffixes:
                if rem.endswith(s) and len(rem) > len(s):
                    _try(label, rem[:-len(s)], s)

    for chain, rem in _documented_chains(token):
        disp = '-'.join(chain)
        _try(disp, rem, '')
        for s in suffixes:
            if rem.endswith(s) and len(rem) > len(s):
                _try(disp, rem[:-len(s)], s)

    for s in suffixes:
        if token.endswith(s) and len(token) > len(s):
            _try('', token[:-len(s)], s)

    for cand in _connective_candidates(token):
        key = ('R41', cand['prefix'], cand['suffix'])
        if key in seen:
            continue
        seen.add(key)
        results.append(cand)

    results.sort(key=lambda x: x['score'], reverse=True)
    return results


_PREFIX_ATOMS = {'op', 'of', 'qo', 'd', 'o', 'l', 'k', 'y', 't', 'p'}
_PREFIX_ATOMS_ORD = sorted(_PREFIX_ATOMS, key=len, reverse=True)

_ALLO_TYPES = {'Kurzform', 'Langform', 'Variante', 'Schwesterform'}
_GLOSS_STOP = {
    'der', 'die', 'das', 'dem', 'den', 'und', 'von', 'auf', 'zu', 'für', 'wie',
    'als', 'ein', 'eine', 'im', 'in', 'am', 'bei', 'kurzform', 'basisform',
    'langform', 'variante',
}


def _atomize(p):
    if not p or p in _PREFIX_ATOMS:
        return [p] if p else []
    rest, out = p, []
    while rest:
        for a in _PREFIX_ATOMS_ORD:
            if rest.startswith(a):
                out.append(a)
                rest = rest[len(a):]
                break
        else:
            return [p]
    return out


def _remerge(parts):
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
    if not root:
        return []
    entry = index.get(root)
    if entry is None and aliases:
        entry = index.get(aliases.get(root, ''))
    if entry is None or depth > 3:
        return [root]
    morph = entry.get('morph') or ''
    if '+' not in morph:
        return [entry['eva']]
    parts = []
    for raw in morph.split('+'):
        seg = raw.strip().strip('-').strip()
        if not seg or seg == 'Ø':
            continue
        for a in _atomize(seg):
            if a != entry['eva'] and a in index:
                parts.extend(_expand_root(a, index, aliases, depth + 1))
            else:
                parts.append(a)
    return parts or [entry['eva']]


def morph_chain(cand, index, aliases=None):
    parts = []
    if cand['prefix']:
        for p in cand['prefix'].split('-'):
            parts.extend(_atomize(p))
    parts.extend(_expand_root(cand['root'], index, aliases))
    if cand['suffix']:
        parts.append(cand['suffix'])
    return tuple(_remerge([x for x in parts if x]))


def gloss_tokens(de):
    de = re.sub(r'\([^)]*\)', ' ', de or '')
    return {w for w in re.split(r'[^\wäöüßÄÖÜ]+', de.lower())
            if len(w) > 2 and w not in _GLOSS_STOP}


def collapse_readings(candidates, index, aliases=None, allo_map=None):
    best, order = {}, []
    for c in candidates:
        key = morph_chain(c, index, aliases)
        if allo_map:
            key = tuple(allo_map.get(x, x) for x in key)
        if key not in best:
            best[key] = c
            order.append(key)
        elif c['score'] > best[key]['score']:
            best[key] = c
    out = [best[k] for k in order]
    out.sort(key=lambda x: x['score'], reverse=True)
    return out


def classify(candidates):
    if not candidates:
        return 'OHNE_LESART'
    if len(candidates) == 1:
        return 'EINDEUTIG'
    a, b = candidates[0], candidates[1]
    if a['root'] == '' or b['root'] == '':
        return 'KONNEKTIV_FALLBACK'
    if gloss_tokens(a['de']) & gloss_tokens(b['de']):
        return 'GLOSSENGLEICH'
    return 'ECHT'


def compute_metrics(candidates):
    n = len(candidates)
    if n >= 2:
        top_gap = round(candidates[0]['score'] - candidates[1]['score'], 2)
    elif n == 1:
        top_gap = float(candidates[0]['score'])
    else:
        top_gap = 0.0
    return {'candidateCount': n, 'topGap': top_gap, 'ambiguity': n}


def _median(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0.0


def report_metrics(results, raw_results=None):
    n = len(results)
    readable = [(t, c, m) for t, c, m in results if c]
    nr = len(readable)
    cls = [classify(c) for _, c, _ in results]
    counts = {k: cls.count(k)
              for k in ('EINDEUTIG', 'GLOSSENGLEICH', 'KONNEKTIV_FALLBACK', 'ECHT')}
    exclusive = counts['EINDEUTIG'] + counts['GLOSSENGLEICH'] + counts['KONNEKTIV_FALLBACK']

    rule_freq = {}
    for _, cands, _ in readable:
        for r in cands[0]['rules']:
            rule_freq[r] = rule_freq.get(r, 0) + 1

    out = {
        'tokens': n,
        'readable': nr,
        'coverage': round(nr / n * 100, 1) if n else 0.0,
        'topGapMedianAll': _median([m['topGap'] for _, _, m in results]),
        'topGapMedianReadable': _median([m['topGap'] for _, _, m in readable]),
        'top1QuoteReadable': round(
            sum(1 for _, _, m in readable if m['topGap'] > 20) / nr * 100) if nr else 0,
        'exclusivityRate': round(exclusive / nr * 100) if nr else 0,
        'ambiguityIndex': round(sum(m['candidateCount'] for _, _, m in readable) / nr, 2)
                          if nr else 0.0,
        'topGapMedianAmbiguous': _median(
            [m['topGap'] for (_, c, m), k in zip(results, cls) if k == 'ECHT']),
        'classes': counts,
        'hotspotRules': sorted(rule_freq.items(), key=lambda x: -x[1])[:5],
    }
    if raw_results is not None:
        raw_readable = [(t, c, m) for t, c, m in raw_results if c]
        out['rawTopGapMedianAll'] = _median([m['topGap'] for _, _, m in raw_results])
        out['rawTopGapMedianReadable'] = _median([m['topGap'] for _, _, m in raw_readable])
        out['collapsedAway'] = sum(
            rm['candidateCount'] - cm['candidateCount']
            for (_, _, rm), (_, _, cm) in zip(raw_results, results))
    return out
