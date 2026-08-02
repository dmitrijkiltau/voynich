#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cut.py - Candidate Uniqueness Test (CUT), Phase 1: Lexikon-CUT.

For a given EVA token, generates all plausible readings via prefix/suffix
stripping + lexicon lookup, scores them, and reports the dominant candidate
together with ambiguity metrics (TopGap, candidateCount).

Phase 1 requires only the project lexicon (lexicon.data.js).
Phase 2 (generative CUT) additionally requires a grapheme table EVA → Hebrew;
see audit.txt §3 for the architecture.

R41-Präfixinventar (v9.9.3, OP14): eigenständig in Python gepflegt (R41_INVENTORY),
BEWUSST getrennt von prefix-inventory-data.js der Svelte-App — cut.py bleibt ein
unabhängiger Prüfer, dessen Urteil der Konsistenztest gegen die App abgleicht.

Lesarten-Kollaps (v9.9.7, OP5): Mehrere Ableitungen, die auf DIESELBE Morphemkette
hinauslaufen (l-+chedy vs. lchedy; op-chey vs. o-p-chey), sind eine Lesart und keine
Mehrdeutigkeit. `--collapse` fasst sie vor der Messung zusammen; der Report weist
Abdeckung, Exklusivität und Restambiguität getrennt aus, statt sie in einem
TopGap-Median zu vermischen.

Usage:
  python3 cut.py <token...>              # analyze specific tokens
  python3 cut.py --sample N             # N random H-layer corpus tokens
  python3 cut.py --seed S               # deterministic sample (default: 42)
  python3 cut.py --collapse             # Lesarten-Kollaps vor der Messung (OP5)
  python3 cut.py --json                 # machine-readable JSON output
  python3 cut.py --report               # aggregate metrics (TopGap median, hotspot rules)
  python3 cut.py --seeds K              # Stabilitätslauf über K Seeds (nur Kennzahlen)
  python3 cut.py --dump-ambiguous       # Restambiguität einzeln auflisten
  python3 cut.py --lexicon PATH         # override lexicon.data.js path

Environment:
  VOYNICH_LEXICON  path to lexicon.data.js (overrides default auto-detection)
  VOYNICH_CORPUS   corpus root for --sample (default: /mnt/project, see stolfi.py)
"""
import os, re, sys, json, random, argparse
from pathlib import Path

# ---------------------------------------------------------------------------
# Path resolution
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
_DEFAULT_LEXICON = (
    SCRIPT_DIR / '..' / '..' / 'voynich-svelte' / 'src' / 'lib'
    / 'components' / 'sections' / 'lexicon' / 'lexicon.data.js'
).resolve()
DEFAULT_LEXICON = os.environ.get('VOYNICH_LEXICON', str(_DEFAULT_LEXICON))

# ---------------------------------------------------------------------------
# Prefix / suffix catalogs
# Prefixes are derived from PREF_* array names in the lexicon; this list is
# the fallback and is merged with whatever the parser finds dynamically.
# Sorted longest-first so greedy matching tries the most specific prefix first.
# ---------------------------------------------------------------------------
_BASE_PREFIXES = [
    # qok-/qod- BEWUSST entfernt (OP14, v9.9.3): sie sind keine eigenen Morpheme,
    # sondern leiten sich als qo-k- bzw. qo-d- über die R41-Chain (unten) ab.
    # op-/of- als einschalige R41-Schalen (Slot 0) ergänzt — es gibt keine
    # PREF_OP-Sektion, aus der der Parser sie dynamisch zöge.
    'qo', 'she', 'sho', 'do', 'ol', 'yt', 'op', 'of',
    'ch', 'sh', 'y', 't', 'k', 'd', 'e', 'l', 'o', 'p', 's',
]

# Common suffixes observed across morph fields in the lexicon.
_KNOWN_SUFFIXES = ['aiin', 'chy', 'dy', 'ol', 'in', 'ty', 'y', 'm', 'r', 's', 'l']

# ---------------------------------------------------------------------------
# Scoring weights (calibration values from audit.txt §3 — adjust after Phase 1)
# ---------------------------------------------------------------------------
W_ROOT_KNOWN     = +20
W_PREFIX_DOC     = +15
W_SUFFIX_DOC     = +10
W_RULE_FULFILLED = +10   # awarded if rulesApplied has ≥1 entry
W_WORD_FAMILY    = +8    # awarded if relatedTo is set
W_STARS_MAX      = +5    # star proxy: min(len(rulesApplied), 5) points
W_UNCERTAIN      = -15   # uncertain: true in lexicon entry
W_ROOT_UNKNOWN   = -25   # root not found anywhere in lexicon

MIN_ROOT_LEN = 2          # roots shorter than this are implausible

# ---------------------------------------------------------------------------
# R41 — Präfix-Inventar (OP14, v9.9.3).
#
# EIGENSTÄNDIG hier in Python gepflegt und BEWUSST getrennt vom
# prefix-inventory-data.js der Svelte-App. cut.py ist ein unabhängiger Prüfer:
# eine zweite, separat gepflegte Inventarliste ist genau das, was den
# Konsistenztest (inventory_consistency.py) aussagekräftig macht — eine geteilte
# Datei würde den Abgleich zirkulär machen. Divergenz zwischen beiden wird vom
# Test LAUT gemeldet, nicht mehr still übersehen (das frühere, gedriftete
# R41_HIERARCHY_ORDER/R41_MAX_PREFIX_LAYERS war der Anlass für OP14).
#
# Struktur:  eva -> (klasse, slot, heb, de)
#   slot   0 = ÄUSSERSTE Schale, aufsteigend zur Basis. Eine gültige Kette hat
#          STRENG steigende Slots (außen -> innen); das erzwingt zugleich, dass
#          keine Slot-Klasse doppelt besetzt wird und dass d- (Relativ) nur von
#          op-/of- (Wrapper) überholt werden darf (= R41 (b)/(c), R45).
#   Nur R41-Schalen stehen hier. p-/y-/t- sind KEINE R41-Schalen (Verbal R3/R4
#   bzw. Pe-Nominal/OP-A) und werden vom allgemeinen Präfix-Stripper behandelt,
#   nicht von dieser Tabelle.
# ---------------------------------------------------------------------------
R41_INVENTORY = {
    # eva    (klasse,          slot, heb,       de)
    'op': ('kompositum',   0, 'עַ+פֶּ', 'auf/an der Öffnung von'),  # R48, äußerer Wrapper
    'of': ('kompositum',   0, 'עַ+פֶּ', 'auf/an der Öffnung von'),  # = op- (Pe schwach)
    'd':  ('relativ',      1, 'דְּ',    'von/dessen'),              # R45, äußerste innere Schale
    'qo': ('konjunktion',  2, 'וְ',     'und/auch'),
    'o':  ('konjunktion',  2, 'עַ',     'auf/bei'),
    'l':  ('praeposition', 3, 'לְ',     'zu/für'),
    'k':  ('komparativ',   4, 'כְּ',     'wie/als'),                # Kaf comparationis (R33), eigener Slot
}

# qok-/qod- sind NICHT eingetragen: qok- = qo-(2)+k-(4), qod- = qo-(2)+d-(1)
# leiten sich über die Slot-Ordnung ab (s. _r41_chain / _match_prefix_chain).

# ---------------------------------------------------------------------------
# R66 — c-Bank-Ligatur (v9.9.6, live bestätigt: /api/rules/R66, confidenceStars 4).
#
# cth/ckh/cph/cfh basisinitial (wortinitial ODER unmittelbar nach vollständiger
# R41-Kette) = derselbe Komparativ-Slot wie k- (Slot 4), NICHT als eigener
# R41_INVENTORY-Flachstring behandelbar: anders als op/of/d/qo/o/l/k (1:1-
# Buchstabenverbrauch) verbraucht das Cluster 3 Zeichen (c,X,h), gibt aber nur
# 2 davon (c,h) als Präfix aus — der Galgenkonsonant X bleibt ERSTER
# Wurzelkonsonant und wird nach dem Stripping vor den Rest zurückgesetzt.
# Eigene Struktur, eigene Helper (_cxh_step) statt Aufnahme in R41_INVENTORY/
# _R41_ORDERED, sonst würde generisches len(p)-Stripping den Galgenkonsonanten
# verschlucken. heb-Werte identisch zu /api/mapping?group=compound (v9.9.6).
# ---------------------------------------------------------------------------
_CXH_EXPANSION = {'cth': 't', 'ckh': 'k', 'cph': 'p', 'cfh': 'f'}
R41_CXH_INVENTORY = {
    'cth': ('komparativ', 4, 'כְּ+ת/ט', 'wie/als (Bank-Ligatur R66, Galgen t)'),
    'ckh': ('komparativ', 4, 'כְּ+כ',   'wie/als (Bank-Ligatur R66, Galgen k)'),
    'cph': ('komparativ', 4, 'כְּ+פּ',   'wie/als (Bank-Ligatur R66, Galgen p)'),
    'cfh': ('komparativ', 4, 'כְּ+פ/ף', 'wie/als (Bank-Ligatur R66, Galgen f)'),
}
_R41_KOMPARATIV_SLOT = R41_INVENTORY['k'][1]   # = 4; zentrale Slot-Konstante statt Magic Number

# eva -> (heb, de), abgeleitet aus R41_INVENTORY (Anzeige der Konnektiv-Lesart).
R41_PREFIX_GLOSS = {eva: (heb, de) for eva, (_kl, _sl, heb, de) in R41_INVENTORY.items()}
R41_PREFIX_GLOSS.update({eva: (heb, de) for eva, (_kl, _sl, heb, de) in R41_CXH_INVENTORY.items()})


def _cxh_step(rest, last_slot):
    """
    R66: prüft, ob `rest` mit einem basisinitialen c-Bank-Cluster beginnt UND
    der Komparativ-Slot (4) an dieser Stelle noch frei ist (slot > last_slot,
    identische Slot-Disziplin wie die R41-Kette). Falls ja: c+h werden als
    Präfix verbraucht, der Galgenkonsonant wird vor den Rest zurückgesetzt.
    Returns (label, neuer_rest, slot=4) oder None.
    """
    if _R41_KOMPARATIV_SLOT <= last_slot:
        return None
    for cxh, gallows in _CXH_EXPANSION.items():
        if rest.startswith(cxh) and len(rest) > len(cxh):
            return cxh, gallows + rest[len(cxh):], _R41_KOMPARATIV_SLOT
    return None

def _r41_slot(eva):
    """R41-Slot einer Präfix-eva, oder None wenn keine R41-Schale."""
    e = R41_INVENTORY.get(eva)
    return e[1] if e else None

# Längste zuerst: 'eedy' vor 'edy', sonst matcht 'edy' fälschlich innerhalb
# von 'eedy' und lässt ein 'e' als Wurzelrest übrig (qokeedy -> 'qoke' statt 'qok').
R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy']
R41_SUFFIX_GLOSS = {
    'eedy': ('אֵדִּי', 'von/dessen'),   # e-Variante von -edy
    'edy':  ('דִּי',  'von/dessen'),
    'ody':  ('דִּי',  'von/dessen'),
    'dy':   ('דִּי',  'von/dessen'),
}

W_CONNECTIVE     = 0    # R41-Nullwurzel-Konnektiv: reines Auffangnetz — trägt selbst
                         # keinen Bonus, lebt nur vom generellen Präfix-/Suffix-Bonus;
                         # muss unter JEDER Lesart mit echter (auch aliasierter) Wurzel liegen
W_ALIAS_RESOLVED = 8    # Bonus wenn die Wurzel über LEXICON_ALIASES auf einen
                         # etablierten Eintrag zurückgeführt wird (v9.7.10+)

# ---------------------------------------------------------------------------
# Lexicon parser
# ---------------------------------------------------------------------------
# Regex for JS object literals that contain eva: "..." (allows multi-line).
# Allows ONE level of nested {...} (e.g. relatedTo: { type: "...", eva: "..." }) —
# without this, any entry containing a nested object silently vanishes from the
# index (affected 87 entries incl. 'chy', 'chey'-siblings, 'al', 'ar', ... as of
# v9.7.10 lexicon.data.js).
_ENTRY_RE     = re.compile(
    r'\{((?:[^{}]|\{[^{}]*\})*?eva:\s*"[^"]*"(?:[^{}]|\{[^{}]*\})*)\}', re.S
)
_EVA_RE       = re.compile(r'eva:\s*"([^"]+)"')
_MORPH_RE     = re.compile(r'morph:\s*"([^"]*)"')
_HEB_RE       = re.compile(r'heb:\s*"([^"]*)"')
_DE_RE        = re.compile(r'de:\s*"([^"]*)"')
_RULES_RE     = re.compile(r'rulesApplied:\s*\[([^\]]*)\]')
_RELATED_RE   = re.compile(r'relatedTo\s*:')
_UNCERTAIN_RE = re.compile(r'\buncertain\s*:\s*true')
_ARRAY_RE     = re.compile(r'export const (\w+)\s*=\s*\[', re.S)
# LEXICON_ALIASES is an object literal, not an array: export const LEXICON_ALIASES = ({ k: "v", ... });
_ALIAS_BLOCK_RE = re.compile(r'export const LEXICON_ALIASES\s*=.*?\(\{(.*?)\}\)', re.S)
_ALIAS_PAIR_RE  = re.compile(r'(\w+)\s*:\s*"([^"]+)"')


def _parse_rule_ids(raw):
    """Parse ["R3", "R8", ...] body → list of rule id strings."""
    return [r.strip().strip('"\'') for r in raw.split(',') if r.strip().strip('"\'')]


def load_aliases(path):
    """
    Parse the LEXICON_ALIASES object block (alias-eva -> canonical-eva).
    Returns dict {aliasEva: canonicalEva}, or {} if the block is absent
    (older lexicon.data.js versions without v9.7.10+ alias support).
    """
    src = Path(path).read_text(encoding='utf-8')
    m = _ALIAS_BLOCK_RE.search(src)
    if not m:
        return {}
    return {a: c for a, c in _ALIAS_PAIR_RE.findall(m.group(1))}


def load_lexicon(path):
    """
    Parse lexicon.data.js.
    Returns (index, dynamic_prefixes) where:
      index            – dict {eva: entry_dict}
      dynamic_prefixes – set of lowercase prefix strings from PREF_* array names
    Each entry_dict has: eva, morph, rulesApplied, uncertain, hasRelated, arrayName
    """
    src = Path(path).read_text(encoding='utf-8')

    # Record array start positions so we know which array each entry belongs to.
    array_spans = []
    for m in _ARRAY_RE.finditer(src):
        array_spans.append((m.start(), m.group(1)))
    array_spans.append((len(src), '__END__'))

    index = {}
    dynamic_prefixes = set()

    for i, (arr_start, arr_name) in enumerate(array_spans[:-1]):
        arr_end = array_spans[i + 1][0]
        segment = src[arr_start:arr_end]

        if arr_name.startswith('PREF_'):
            # e.g. PREF_Y → prefix 'y'
            dynamic_prefixes.add(arr_name[len('PREF_'):].lower())

        for em in _ENTRY_RE.finditer(segment):
            body = em.group(1)
            eva_m = _EVA_RE.search(body)
            if not eva_m:
                continue
            eva = eva_m.group(1)
            if eva in index:
                continue  # first occurrence wins (dedup)
            morph_m = _MORPH_RE.search(body)
            heb_m   = _HEB_RE.search(body)
            de_m    = _DE_RE.search(body)
            rules_m = _RULES_RE.search(body)
            index[eva] = {
                'eva': eva,
                'morph': morph_m.group(1) if morph_m else '',
                'heb': heb_m.group(1) if heb_m else '',
                'de': de_m.group(1) if de_m else '',
                'rulesApplied': _parse_rule_ids(rules_m.group(1)) if rules_m else [],
                'uncertain': bool(_UNCERTAIN_RE.search(body)),
                'hasRelated': bool(_RELATED_RE.search(body)),
                'arrayName': arr_name,
            }

    return index, dynamic_prefixes


# ---------------------------------------------------------------------------
# Scoring
# ---------------------------------------------------------------------------

def _score(root, prefix, suffix, index, aliases=None):
    """
    Score a single decomposition (prefix + root + suffix).
    If `root` isn't a direct index hit, fall back to LEXICON_ALIASES
    (v9.7.10+): root -> canonical eva -> index entry. This is what lets
    e.g. 'qokedy' resolve via qo- + kedy(alias of chedy) instead of
    falling back to the R41 nullroot-connective reading.
    Returns (score: float, rules: list[str], entry_or_None, resolvedVia).
    """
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
            score += min(len(rules), 5)   # star proxy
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


# ---------------------------------------------------------------------------
# R41 — Wurzellose Konnektivformel: Kandidatenerzeugung
# ---------------------------------------------------------------------------

_R41_ORDERED = sorted(R41_INVENTORY, key=len, reverse=True)  # längste zuerst


def _match_prefix_chain(stem):
    """
    Consume `stem` COMPLETELY as a valid R41-shell chain (nothing left over),
    greedily longest-first, enforcing strictly increasing slots (outer->inner).
    Returns the matched prefix-eva list (e.g. ['qo', 'k']) or None.

    Slot-Logik (v9.9.3) ersetzt die frühere feste R41_HIERARCHY_ORDER-Liste:
    strikt steigende Slots verbieten automatisch Doppelbesetzung (o+qo, beide
    Slot 2) und erzwingen d- außen (Slot 1, nur von op-/of- Slot 0 überholbar).
    qok-/qod- fallen so als qo-k-/qo-d- heraus, ohne Eigen-Eintrag.
    """
    if not stem:
        return None
    rest, chain, last_slot = stem, [], -1
    while rest:
        hit = None
        for p in _R41_ORDERED:
            if not rest.startswith(p):
                continue
            slot = R41_INVENTORY[p][1]
            if slot > last_slot:               # strikt steigend
                hit, hit_slot = p, slot
                break
        if hit is None:
            # R66: c-Bank-Cluster wuerde hier einen Galgenkonsonanten in `rest`
            # zuruecklassen -> fuer die wurzellose Konnektiv-Formel (die einen
            # LEEREN Rest nach der Kette voraussetzt) strukturell nie passend.
            # Bewusst NICHT versucht (anders als in _documented_chains).
            break
        chain.append(hit)
        last_slot = hit_slot
        rest = rest[len(hit):]
    return chain if (chain and rest == '') else None


_NONR41_PREFIXES = {'y', 't', 'p'}   # y-/t- (Verbal R3/R4) + p- (Pe-Nominal/OP-A):
                                     # KEINE R41-Schalen, für die R41-Ordnung transparent.
                                     # Deckt genau die Nicht-R41-Präfixe der App-Präfixliste
                                     # v9.9.3 ab (op/of/qo/d/o/l/k + p/y/t).
_CHAIN_STRIP = sorted(set(R41_INVENTORY) | _NONR41_PREFIXES, key=len, reverse=True)
_CHAIN_CAP = 5                  # Sicherung gegen pathologische Tiefe


def _documented_chains(token):
    """
    Generator: yield (chain, remainder) for every prefix of `token` that is a
    valid sequence of AT LEAST TWO documented prefixes, remainder >= MIN_ROOT_LEN.

    R41-Schalen (op/of, d, qo, o, l, k) müssen slot-gültig sein: strikt steigende
    Slots (verbietet Doppelbesetzung UND Reihenfolgeverstoß), d- nur als äußerste
    Schale bzw. hinter op-/of- (R45). Nicht-R41-Präfixe y-/t- (Verbal) und p-
    (Nominal) sind für die R41-Ordnung TRANSPARENT und dürfen an beliebiger Stelle
    stehen — App-Modell v9.9.3: o-t-, t-o-l-, o-y-t-, qo-p- sind alle gültig
    (otochor -> o-t-ochor, qopchedy -> qo-p-chedy; beides fand die frühere
    R41-only-Kette nicht: OP14-Divergenz). Einschalige Präfixe bleiben dem
    Single-Prefix-Loop überlassen; das Scoring wählt danach.
    """
    stack = [([], token, -1)]   # (chain, rest, max_r41_slot)
    while stack:
        chain, rest, max_slot = stack.pop()
        if len(chain) >= _CHAIN_CAP:
            continue
        for p in _CHAIN_STRIP:
            if not rest.startswith(p) or len(rest) - len(p) < 1:
                continue
            if p in R41_INVENTORY:
                slot = R41_INVENTORY[p][1]
                if slot <= max_slot:                        # (a) Ordnung / (b) Doppelbesetzung
                    continue
                if p == 'd' and any(c not in ('op', 'of') for c in chain):
                    continue                                # (c)/R45: d- nur äußerste (nach op/of)
                new_max = slot
            else:                                           # Verbal y-/t-: transparent
                new_max = max_slot
            new_chain = chain + [p]
            rem = rest[len(p):]
            if len(new_chain) >= 2 and len(rem) >= MIN_ROOT_LEN:
                yield new_chain, rem
            if rem:
                stack.append((new_chain, rem, new_max))
        # R66: c-Bank-Cluster als zusätzlicher (nicht-flacher) Kettenschritt —
        # separat von _CHAIN_STRIP, da _cxh_step den Galgenkonsonanten anders
        # als ein simples len(p)-Stripping vor den Rest zurücksetzt.
        cxh_hit = _cxh_step(rest, max_slot)
        if cxh_hit:
            label, rem, slot = cxh_hit
            new_chain = chain + [label]
            if len(new_chain) >= 2 and len(rem) >= MIN_ROOT_LEN:
                yield new_chain, rem
            if rem:
                stack.append((new_chain, rem, slot))


def _connective_candidates(token):
    """
    R41 Nullwurzel-Konnektiv (v9.7.10, Slot-Logik v9.9.3): token == vollständige
    R41-Schalenkette (slot-gültig, beliebige Tiefe) + Relativ-/Genitiv-Suffix,
    mit leerem Rest dazwischen. Siehe R41.notes.
    Returns a list of candidate dicts (same shape as generate_candidates'
    normal path) — zero or one entry (one reading per matching suffix cut).
    """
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

        prefix_disp = '-'.join(chain)   # z.B. 'o-k' — fmt_human ergänzt den [..-]-Rahmen selbst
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


# ---------------------------------------------------------------------------
# Candidate generation
# ---------------------------------------------------------------------------

def generate_candidates(token, index, prefixes, suffixes, aliases=None):
    """
    For an EVA token, return a sorted list of candidate decompositions.
    Each candidate: {prefix, root, suffix, score, rules, lexiconEntry, heb, de, morph}
    """
    seen = set()
    results = []

    def _try(prefix, root, suffix):
        key = (prefix, root, suffix)
        if key in seen:
            return
        # MIN_ROOT_LEN filtert implausibel kurze WURZELN nach Präfixabtrennung.
        # Ein Rest, der SELBST ein (auch aliasierter) Lexikoneintrag ist, bleibt
        # aber immer Kandidat — sonst fehlen kurze Einträge wie 's' (248x) / 'd'.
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

    # (a) Direct full-token match
    _try('', token, '')

    # (b) Prefix stripping  ±  (d) prefix + suffix
    for p in prefixes:
        if token.startswith(p) and len(token) > len(p):
            rem = token[len(p):]
            _try(p, rem, '')
            for s in suffixes:
                if rem.endswith(s) and len(rem) > len(s):
                    _try(p, rem[:-len(s)], s)

    # (b'') R66 — c-Bank-Ligatur als EINZIGER Präfixschritt (kein Prefix davor):
    # cth/ckh/cph/cfh wortinitial = Komparativ-Slot wie k-, Galgenkonsonant
    # bleibt erster Wurzelkonsonant (_cxh_step setzt ihn vor `rem` zurück).
    # _documented_chains verlangt >=2 Kettenglieder, deckt den Einzelschritt
    # also NICHT ab — deshalb hier separat, analog zum einfachen Präfix-Loop (b).
    cxh_hit = _cxh_step(token, -1)
    if cxh_hit:
        label, rem, _slot = cxh_hit
        if len(rem) >= 1:
            _try(label, rem, '')
            for s in suffixes:
                if rem.endswith(s) and len(rem) > len(s):
                    _try(label, rem[:-len(s)], s)

    # (b') Dokumentierte Mehrpräfix-Kette (OP14, v9.9.3): R41-Schalen (slot-
    # gültig) plus transparente Verbalpräfixe y-/t-, z.B. qo-k-, o-l-k-, o-t-,
    # t-o-l-, vor einer Wurzel. Schließt die gemischte R41+Verbal-Lücke
    # (otochor -> o-t-ochor). Display-Präfix ist die gefügte Kette ('o-t').
    for chain, rem in _documented_chains(token):
        disp = '-'.join(chain)
        _try(disp, rem, '')
        for s in suffixes:
            if rem.endswith(s) and len(rem) > len(s):
                _try(disp, rem[:-len(s)], s)

    # (c) Suffix stripping only
    for s in suffixes:
        if token.endswith(s) and len(token) > len(s):
            _try('', token[:-len(s)], s)

    # (e) R41 Nullwurzel-Konnektiv — Präfixkette + Relativ-/Genitiv-Suffix,
    # kein Rest. Läuft unabhängig von MIN_ROOT_LEN, da hier bewusst kein
    # Wurzel-Slot existiert (s. R41.notes).
    for cand in _connective_candidates(token):
        key = ('R41', cand['prefix'], cand['suffix'])
        if key in seen:
            continue
        seen.add(key)
        results.append(cand)

    results.sort(key=lambda x: x['score'], reverse=True)
    return results


# ---------------------------------------------------------------------------
# Lesarten-Kollaps (OP5, v9.9.7)
#
# Der TopGap misst bisher die Exklusivität der ABLEITUNG, nicht die der LESART.
# Zwei Ableitungen, die dieselbe Morphemkette ergeben, sind aber keine
# Mehrdeutigkeit, sondern eine Doppelbuchung:
#   l- + chedy ("k- + dy")          == lchedy ("l- + k- + dy")
#   op-chey (Schale, Slot 0)        == o-p-chey (o + transparentes p)
# Ohne Kollaps erzeugen solche Paare kleine oder sogar 0er-TopGaps und drücken
# den Median, ohne dass eine echte Lesartenkonkurrenz vorliegt.
#
# Stufe 1 (mechanisch): Morphemketten-Identität, abgeleitet aus dem morph-Feld.
# Stufe 2 (Ermessen):   deklarierte Allomorphie (relatedTo Kurzform/Langform/
#                       Variante/Schwesterform) MIT Glossenüberlappung.
# Stufe 2 wird nur mit --allomorphs zugeschaltet und bleibt in der Ausgabe
# getrennt ausgewiesen.
# ---------------------------------------------------------------------------
_PREFIX_ATOMS = {'op', 'of', 'qo', 'd', 'o', 'l', 'k', 'y', 't', 'p'}
_PREFIX_ATOMS_ORD = sorted(_PREFIX_ATOMS, key=len, reverse=True)

_REL_RE = re.compile(
    r'eva:\s*"([^"]+)"(?:[^{}]|\{[^{}]*\})*?relatedTo:\s*\{\s*type:\s*"([^"]+)",'
    r'\s*eva:\s*"([^"]+)"'
)
_ALLO_TYPES = {'Kurzform', 'Langform', 'Variante', 'Schwesterform'}
_GLOSS_STOP = {
    'der', 'die', 'das', 'dem', 'den', 'und', 'von', 'auf', 'zu', 'für', 'wie',
    'als', 'ein', 'eine', 'im', 'in', 'am', 'bei', 'kurzform', 'basisform',
    'langform', 'variante',
}


def _atomize(p):
    """'ol' -> ['o','l'], 'yt' -> ['y','t']; 'she'/'ch' bleiben unzerlegt."""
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
            return [p]          # nicht vollständig zerlegbar -> unverändert
    return out


def _remerge(parts):
    """o+p / o+f wieder zur R41-Schale op-/of- zusammenziehen (Slot 0, R48).
    Ohne diesen Schritt konkurrieren 'op-chey' und 'o-p-chey' als zwei
    Ableitungen derselben Lesart (TopGap 0)."""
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
    """Wurzel über ihr morph-Feld rekursiv in Einzelmorpheme auflösen."""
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
    """Kanonische Morphemkette eines Kandidaten (Stufe 1)."""
    parts = []
    if cand['prefix']:
        for p in cand['prefix'].split('-'):
            parts.extend(_atomize(p))
    parts.extend(_expand_root(cand['root'], index, aliases))
    if cand['suffix']:
        parts.append(cand['suffix'])
    return tuple(_remerge([x for x in parts if x]))


def gloss_tokens(de):
    """Inhaltswörter einer Glosse (Klammerzusätze entfallen)."""
    de = re.sub(r'\([^)]*\)', ' ', de or '')
    return {w for w in re.split(r'[^\wäöüßÄÖÜ]+', de.lower())
            if len(w) > 2 and w not in _GLOSS_STOP}


def load_allomorphs(path, index):
    """
    Stufe 2: relatedTo-Paare vom Typ Kurzform/Langform/Variante/Schwesterform,
    die ZUSÄTZLICH eine Glossenüberlappung zeigen (ar/or, al/ol, d/dy).
    Returns dict {eva: kanonischer Repräsentant}.
    """
    src = Path(path).read_text(encoding='utf-8')
    pairs = []
    for eva, typ, other in _REL_RE.findall(src):
        if typ not in _ALLO_TYPES:
            continue
        e1, e2 = index.get(eva), index.get(other)
        if e1 and e2 and (gloss_tokens(e1['de']) & gloss_tokens(e2['de'])):
            pairs.append((eva, other))

    parent = {}

    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in pairs:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[max(ra, rb)] = min(ra, rb)
    return {k: find(k) for k in list(parent)}


def collapse_readings(candidates, index, aliases=None, allo_map=None):
    """
    Kandidaten mit identischer Morphemkette zu EINER Lesart zusammenfassen
    (der höchstbewertete Vertreter gewinnt). Reihenfolge bleibt scoreabsteigend.
    """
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
    """
    Restambiguität einordnen (nach Kollaps):
      OHNE_LESART        – kein Kandidat (Abdeckungsproblem, NICHT Mehrdeutigkeit)
      EINDEUTIG          – genau eine Lesart
      GLOSSENGLEICH      – zwei Lesarten, überlappende Bedeutung
      KONNEKTIV_FALLBACK – R41-Nullwurzel konkurriert mit lexikalischer Wurzel
      ECHT               – konkurrierende Lesarten mit verschiedener Bedeutung
    """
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


# ---------------------------------------------------------------------------
# Metrics
# ---------------------------------------------------------------------------

def compute_metrics(candidates):
    n = len(candidates)
    if n >= 2:
        top_gap = round(candidates[0]['score'] - candidates[1]['score'], 2)
    elif n == 1:
        top_gap = float(candidates[0]['score'])
    else:
        top_gap = 0.0
    return {'candidateCount': n, 'topGap': top_gap, 'ambiguity': n}


# ---------------------------------------------------------------------------
# Formatting
# ---------------------------------------------------------------------------

def fmt_human(token, candidates, metrics):
    lines = [f'\n=== CUT: {token} ===',
             f'  Kandidaten: {metrics["candidateCount"]}  '
             f'TopGap: {metrics["topGap"]}  '
             f'Ambiguität: {metrics["ambiguity"]}']
    for i, c in enumerate(candidates[:10]):
        lex  = 'R41' if c.get('connective') else ('★' if c['lexiconEntry'] else ' ')
        pre  = f'[{c["prefix"]}-]' if c['prefix'] else ''
        suf  = f'[-{c["suffix"]}]' if c['suffix'] else ''
        root = c['root'] if c['root'] else 'Ø'
        de   = c['de'][:44] + '…' if len(c['de']) > 44 else c['de']
        heb  = f'  {c["heb"]}' if c['heb'] else ''
        line = (f'  #{i+1:2d} {lex:>3s} {pre}{root}{suf:<22s}'
                f'  {c["score"]:6.1f}{heb}')
        if de:
            line += f'  ({de})'
        if c.get('viaAlias'):
            line += f'  [Alias → {c["viaAlias"]}]'
        lines.append(line)
        if c['rules']:
            lines.append(f'        Regeln: {", ".join(c["rules"])}')
    return '\n'.join(lines)


def fmt_json(token, candidates, metrics):
    return {
        'eva': token,
        'candidates': [
            {
                'word': c['morph'],
                'root': c['root'],
                'prefix': c['prefix'],
                'suffix': c['suffix'],
                'score': round(c['score'], 2),
                'rules': c['rules'],
                'lexiconEntry': c['lexiconEntry'],
                'connective': c.get('connective', False),
                'viaAlias': c.get('viaAlias'),
                'heb': c['heb'],
                'de': c['de'],
            }
            for c in candidates
        ],
        'metrics': metrics,
    }


# ---------------------------------------------------------------------------
# Aggregate report
# ---------------------------------------------------------------------------

def _median(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0.0


def report_metrics(results, raw_results=None):
    """
    Kennzahlen für OP5, GETRENNT nach Abdeckung und Exklusivität.

    Tokens ohne jede Lesart gingen früher mit TopGap 0 in den Median ein und
    wurden damit als maximal mehrdeutig gewertet, obwohl sie überhaupt keine
    konkurrierende Lesart erzeugen. Das ist ein Abdeckungsproblem und wird hier
    nicht mehr in die Exklusivitätskennzahl verrechnet.

    `raw_results` (optional): dieselben Tokens OHNE Lesarten-Kollaps. Nur damit
    lässt sich die frühere Kennzahl echt danebenstellen — der Median über die
    bereits kollabierten Kandidaten ist NICHT der Altwert und darf auch nicht
    so beschriftet werden.
    """
    n = len(results)
    readable = [(t, c, m) for t, c, m in results if c]
    nr = len(readable)
    # Pro VORKOMMEN klassifizieren, nicht pro Typ — Mehrfachbelege eines Tokens
    # sind eigene Sample-Ziehungen und dürfen nicht zusammenfallen.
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


def print_report(results, collapsed=False, raw_results=None):
    r = report_metrics(results, raw_results)
    mode = 'nach Lesarten-Kollaps' if collapsed else 'OHNE Kollaps (--collapse empfohlen)'
    print(f'\n=== REPORT ({mode}) ===')
    print(f'  Tokens analysiert:        {r["tokens"]}')
    print(f'  Abdeckung (≥1 Lesart):    {r["readable"]}/{r["tokens"]} = {r["coverage"]:.0f} %')
    print(f'  ohne Lesart:              {r["tokens"] - r["readable"]}'
          f'  (Abdeckungsproblem, nicht Mehrdeutigkeit)')
    print('  --- Exklusivität (nur analysierbare Tokens) ---')
    print(f'  TopGap-Median:            {r["topGapMedianReadable"]:.1f}   (Ziel OP5: > 20)')
    print(f'  Top-1-Quote (>20 Pt):     {r["top1QuoteReadable"]} %')
    print(f'  Exklusivitätsquote:       {r["exclusivityRate"]} %   (Ziel OP5: ≥ 80)')
    print(f'  Ambiguitätsindex:         {r["ambiguityIndex"]}')
    c = r['classes']
    print(f'  davon eindeutig {c["EINDEUTIG"]} · glossengleich {c["GLOSSENGLEICH"]} · '
          f'Konnektiv-Fallback {c["KONNEKTIV_FALLBACK"]} · echt konkurrierend {c["ECHT"]}')
    print(f'  TopGap-Median nur echt:   {r["topGapMedianAmbiguous"]:.1f}')
    if 'rawTopGapMedianAll' in r:
        print('  --- Altkennzahl zum Vergleich (ohne Kollaps, alle Tokens) ---')
        print(f'  TopGap-Median alt:        {r["rawTopGapMedianAll"]:.1f}'
              f'   (analysierbar, ohne Kollaps: {r["rawTopGapMedianReadable"]:.1f})')
        print(f'  redundante Ableitungen entfernt: {r["collapsedAway"]}')
    else:
        print(f'  Median über alle Tokens inkl. der ohne Lesart: '
              f'{r["topGapMedianAll"]:.1f}  (nicht maßgeblich)')
    if r['hotspotRules']:
        print('  Hotspot-Regeln:           ' +
              ', '.join(f'{k}({v})' for k, v in r['hotspotRules']))


def print_stability(runs):
    """Streuung der Kennzahlen über mehrere Seeds — Reproduzierbarkeitsnachweis."""
    def span(key):
        vs = [x[key] for x in runs]
        return min(vs), _median(vs), max(vs), max(vs) - min(vs)
    print(f'\n=== STABILITÄT über {len(runs)} Seeds ===')
    keys = [('topGapMedianReadable', 'TopGap-Median (analysierbar)'),
            ('exclusivityRate',      'Exklusivitätsquote %'),
            ('coverage',             'Abdeckung %')]
    if 'rawTopGapMedianAll' in runs[0]:
        keys.insert(0, ('rawTopGapMedianAll', 'TopGap-Median alt (ohne Kollaps)'))
    else:
        keys.insert(0, ('topGapMedianAll', 'TopGap-Median (alle Tokens)'))
    for key, label in keys:
        lo, md, hi, sp = span(key)
        print(f'  {label:<30} min {lo:.0f} / median {md:.0f} / max {hi:.0f}   Spanne {sp:.0f}')


def print_ambiguous(results):
    print('\n--- echt konkurrierende Lesarten ---')
    seen = set()
    for token, cands, m in results:
        if classify(cands) != 'ECHT' or token in seen:
            continue
        seen.add(token)
        a, b = cands[0], cands[1]
        def f(c):
            return (f'[{c["prefix"]}-]' if c['prefix'] else '') + (c['root'] or 'Ø') + \
                   (f'[-{c["suffix"]}]' if c['suffix'] else '')
        print(f'  {token:<12} TopGap {m["topGap"]:>5}  '
              f'{f(a):<20} {a["de"][:30]:<32} || {f(b):<20} {b["de"][:30]}')


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    ap = argparse.ArgumentParser(
        description=(
            'Candidate Uniqueness Test (CUT) — Phase 1: Lexikon-CUT.\n'
            'Generates and scores all plausible readings for EVA tokens.'
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=(
            'Examples:\n'
            '  %(prog)s choly daiin chor\n'
            '  %(prog)s --sample 30 --report\n'
            '  %(prog)s --json choly daiin\n'
            '  %(prog)s --lexicon /path/to/lexicon.data.js chor\n'
        ),
    )
    ap.add_argument('tokens', nargs='*', help='EVA tokens to analyze')
    ap.add_argument('--sample', type=int, metavar='N',
                    help='sample N random H-layer tokens from corpus (requires stolfi.py + corpus)')
    ap.add_argument('--seed', type=int, default=42, metavar='S',
                    help='Seed für --sample (Default 42; ohne festen Seed ist keine '
                         'CUT-Zahl reproduzierbar oder zitierfähig)')
    ap.add_argument('--collapse', action='store_true',
                    help='Lesarten-Kollaps: Ableitungen mit identischer Morphemkette '
                         'zu einer Lesart zusammenfassen (OP5)')
    ap.add_argument('--allomorphs', action='store_true',
                    help='Kollaps-Stufe 2: zusätzlich deklarierte Allomorphie '
                         '(relatedTo Kurzform/Variante) zusammenfassen — Ermessensschritt')
    ap.add_argument('--seeds', type=int, metavar='K',
                    help='Stabilitätslauf über K Seeds (1..K), nur Kennzahlen')
    ap.add_argument('--dump-ambiguous', action='store_true', dest='dump_ambiguous',
                    help='echt konkurrierende Lesarten einzeln auflisten')
    ap.add_argument('--json', action='store_true', dest='as_json',
                    help='machine-readable JSON output (one object per token, array if multiple)')
    ap.add_argument('--report', action='store_true',
                    help='print aggregate report after token analysis')
    ap.add_argument('--lexicon', default=DEFAULT_LEXICON,
                    help=f'path to lexicon.data.js (default: {DEFAULT_LEXICON})')
    a = ap.parse_args()

    if not a.tokens and not a.sample:
        ap.print_help()
        sys.exit(0)
    if a.seeds and not a.sample:
        print('Error: --seeds benötigt --sample N.', file=sys.stderr)
        sys.exit(1)

    # Load lexicon
    if not os.path.exists(a.lexicon):
        print(f'Error: lexicon not found at {a.lexicon}', file=sys.stderr)
        print('Use --lexicon PATH or set VOYNICH_LEXICON.', file=sys.stderr)
        sys.exit(1)
    index, dyn_prefixes = load_lexicon(a.lexicon)
    aliases = load_aliases(a.lexicon)
    print(f'[CUT] Lexikon geladen: {len(index)} Einträge, {len(aliases)} Aliase  |  {a.lexicon}', file=sys.stderr)

    # Merge prefix lists; sort longest-first
    all_prefix_set = set(_BASE_PREFIXES) | dyn_prefixes
    prefixes = sorted(all_prefix_set, key=len, reverse=True)
    suffixes = sorted(_KNOWN_SUFFIXES, key=len, reverse=True)

    allo_map = load_allomorphs(a.lexicon, index) if a.allomorphs else None
    if allo_map:
        print(f'[CUT] Allomorphie-Kollaps (Stufe 2): {len(allo_map)} Formen.', file=sys.stderr)

    # Corpus-Pool für --sample (einmal laden, auch für den Stabilitätslauf)
    pool = None
    if a.sample:
        try:
            import stolfi
            pool = []
            for path in stolfi.corpus_files():
                for _, _, tr, text in stolfi.iter_locus_lines(path):
                    if tr == 'H':
                        pool.extend(t for t in stolfi.tokenize(text) if stolfi.is_certain(t))
        except ImportError:
            print('Warning: stolfi.py nicht gefunden — --sample übersprungen.', file=sys.stderr)

    def _sample(seed):
        """Deterministische Stichprobe — eigener Random-State, kein globaler Seed."""
        return random.Random(seed).sample(pool, min(a.sample, len(pool)))

    def _analyze(tokens):
        """Returns (results, raw_results). raw_results ist None ohne --collapse."""
        out, raw = [], []
        for token in tokens:
            cands = generate_candidates(token, index, prefixes, suffixes, aliases)
            if a.collapse:
                raw.append((token, cands, compute_metrics(cands)))
                cands = collapse_readings(cands, index, aliases, allo_map)
            out.append((token, cands, compute_metrics(cands)))
        return out, (raw if a.collapse else None)

    # Stabilitätslauf: nur Kennzahlen über K Seeds
    if a.seeds:
        if not pool:
            sys.exit(1)
        runs = [report_metrics(*_analyze(_sample(s))) for s in range(1, a.seeds + 1)]
        print_stability(runs)
        return

    # Collect tokens
    tokens = list(a.tokens)
    if pool:
        sample = _sample(a.seed)
        tokens += sample
        print(f'[CUT] Sample: {len(sample)} Tokens aus Corpus (Seed {a.seed}).',
              file=sys.stderr)

    if not tokens:
        print('Keine Tokens angegeben.', file=sys.stderr)
        sys.exit(1)

    # Analyze
    results, raw_results = _analyze(tokens)
    if a.as_json:
        json_out = [fmt_json(t, c, m) for t, c, m in results]
        payload = json_out[0] if len(json_out) == 1 else json_out
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        for t, c, m in results:
            print(fmt_human(t, c, m))

    if a.report:
        print_report(results, collapsed=a.collapse, raw_results=raw_results)
    if a.dump_ambiguous:
        print_ambiguous(results)


if __name__ == '__main__':
    main()
