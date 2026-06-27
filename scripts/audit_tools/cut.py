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

Usage:
  python3 cut.py <token...>              # analyze specific tokens
  python3 cut.py --sample N             # N random H-layer corpus tokens
  python3 cut.py --json                 # machine-readable JSON output
  python3 cut.py --report               # aggregate metrics (TopGap median, hotspot rules)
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
    'qo', 'she', 'sho', 'do', 'ol', 'yt',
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
# Lexicon parser
# ---------------------------------------------------------------------------
# Regex for JS object literals that contain eva: "..." (allows multi-line).
# We extract one object body at a time to avoid cross-entry contamination.
_ENTRY_RE     = re.compile(r'\{([^{}]*eva:\s*"[^"]*"[^{}]*)\}', re.S)
_EVA_RE       = re.compile(r'eva:\s*"([^"]+)"')
_MORPH_RE     = re.compile(r'morph:\s*"([^"]*)"')
_RULES_RE     = re.compile(r'rulesApplied:\s*\[([^\]]*)\]')
_RELATED_RE   = re.compile(r'relatedTo\s*:')
_UNCERTAIN_RE = re.compile(r'\buncertain\s*:\s*true')
_ARRAY_RE     = re.compile(r'export const (\w+)\s*=\s*\[', re.S)


def _parse_rule_ids(raw):
    """Parse ["R3", "R8", ...] body → list of rule id strings."""
    return [r.strip().strip('"\'') for r in raw.split(',') if r.strip().strip('"\'')]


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
            rules_m = _RULES_RE.search(body)
            index[eva] = {
                'eva': eva,
                'morph': morph_m.group(1) if morph_m else '',
                'rulesApplied': _parse_rule_ids(rules_m.group(1)) if rules_m else [],
                'uncertain': bool(_UNCERTAIN_RE.search(body)),
                'hasRelated': bool(_RELATED_RE.search(body)),
                'arrayName': arr_name,
            }

    return index, dynamic_prefixes


# ---------------------------------------------------------------------------
# Scoring
# ---------------------------------------------------------------------------

def _score(root, prefix, suffix, index):
    """
    Score a single decomposition (prefix + root + suffix).
    Returns (score: float, rules: list[str], entry_or_None).
    """
    score = 0.0
    entry = index.get(root)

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
    else:
        score += W_ROOT_UNKNOWN
        rules = []

    if prefix:
        score += W_PREFIX_DOC
    if suffix:
        score += W_SUFFIX_DOC

    return score, (entry['rulesApplied'] if entry else []), entry


# ---------------------------------------------------------------------------
# Candidate generation
# ---------------------------------------------------------------------------

def generate_candidates(token, index, prefixes, suffixes):
    """
    For an EVA token, return a sorted list of candidate decompositions.
    Each candidate: {prefix, root, suffix, score, rules, lexiconEntry, heb, de, morph}
    """
    seen = set()
    results = []

    def _try(prefix, root, suffix):
        key = (prefix, root, suffix)
        if key in seen or len(root) < MIN_ROOT_LEN:
            return
        seen.add(key)
        sc, rules, entry = _score(root, prefix, suffix, index)
        if sc <= 0 and not entry:
            return
        morph_label = (
            entry['morph'] if entry and entry['morph']
            else f"[{prefix}-]{root}[-{suffix}]".replace('[-]', '').replace('[]-', '')
        )
        results.append({
            'prefix': prefix,
            'root': root,
            'suffix': suffix,
            'score': sc,
            'rules': rules,
            'lexiconEntry': entry is not None,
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

    # (c) Suffix stripping only
    for s in suffixes:
        if token.endswith(s) and len(token) > len(s):
            _try('', token[:-len(s)], s)

    results.sort(key=lambda x: x['score'], reverse=True)
    return results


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
        lex  = '★' if c['lexiconEntry'] else ' '
        pre  = f'[{c["prefix"]}-]' if c['prefix'] else ''
        suf  = f'[-{c["suffix"]}]' if c['suffix'] else ''
        de   = c['de'][:44] + '…' if len(c['de']) > 44 else c['de']
        heb  = f'  {c["heb"]}' if c['heb'] else ''
        line = (f'  #{i+1:2d} {lex} {pre}{c["root"]}{suf:<22s}'
                f'  {c["score"]:6.1f}{heb}')
        if de:
            line += f'  ({de})'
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

def print_report(results):
    gaps   = [m['topGap'] for _, _, m in results]
    counts = [m['candidateCount'] for _, _, m in results]
    rule_freq = {}
    for _, cands, _ in results:
        for r in (cands[0]['rules'] if cands else []):
            rule_freq[r] = rule_freq.get(r, 0) + 1

    gaps_sorted = sorted(gaps)
    median_gap  = gaps_sorted[len(gaps_sorted) // 2] if gaps_sorted else 0.0
    avg_count   = sum(counts) / len(counts) if counts else 0.0
    top1_pct    = sum(1 for g in gaps if g > 20) / len(gaps) * 100 if gaps else 0.0
    top1_q      = f'{top1_pct:.0f}%  (Ziel OP5: TopGap-Median > 20, ≥ 300 Tokens)'

    print('\n=== REPORT ===')
    print(f'  Tokens analysiert:    {len(results)}')
    print(f'  TopGap-Median:        {median_gap:.1f}')
    print(f'  Top-1-Quote (>20 Pt): {top1_q}')
    print(f'  Ø Kandidatenzahl:     {avg_count:.1f}')
    if rule_freq:
        hotspots = sorted(rule_freq.items(), key=lambda x: -x[1])[:5]
        print(f'  Hotspot-Regeln:       {", ".join(f"{r}({n})" for r, n in hotspots)}')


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

    # Load lexicon
    if not os.path.exists(a.lexicon):
        print(f'Error: lexicon not found at {a.lexicon}', file=sys.stderr)
        print('Use --lexicon PATH or set VOYNICH_LEXICON.', file=sys.stderr)
        sys.exit(1)
    index, dyn_prefixes = load_lexicon(a.lexicon)
    print(f'[CUT] Lexikon geladen: {len(index)} Einträge  |  {a.lexicon}', file=sys.stderr)

    # Merge prefix lists; sort longest-first
    all_prefix_set = set(_BASE_PREFIXES) | dyn_prefixes
    prefixes = sorted(all_prefix_set, key=len, reverse=True)
    suffixes = sorted(_KNOWN_SUFFIXES, key=len, reverse=True)

    # Collect tokens
    tokens = list(a.tokens)
    if a.sample:
        try:
            import stolfi
            pool = []
            for path in stolfi.corpus_files():
                for _, _, tr, text in stolfi.iter_locus_lines(path):
                    if tr == 'H':
                        pool.extend(t for t in stolfi.tokenize(text) if stolfi.is_certain(t))
            sample = random.sample(pool, min(a.sample, len(pool)))
            tokens += sample
            print(f'[CUT] Sample: {len(sample)} Tokens aus Corpus.', file=sys.stderr)
        except ImportError:
            print('Warning: stolfi.py nicht gefunden — --sample übersprungen.', file=sys.stderr)

    if not tokens:
        print('Keine Tokens angegeben.', file=sys.stderr)
        sys.exit(1)

    # Analyze
    results = []
    json_out = []
    for token in tokens:
        cands   = generate_candidates(token, index, prefixes, suffixes)
        metrics = compute_metrics(cands)
        results.append((token, cands, metrics))
        if a.as_json:
            json_out.append(fmt_json(token, cands, metrics))
        else:
            print(fmt_human(token, cands, metrics))

    if a.as_json:
        payload = json_out[0] if len(json_out) == 1 else json_out
        print(json.dumps(payload, ensure_ascii=False, indent=2))

    if a.report:
        print_report(results)


if __name__ == '__main__':
    main()
