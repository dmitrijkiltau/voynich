#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
lexicon_source.py - shared lexicon loader for the audit scripts.

The lexicon is NOT part of the collective files (it lives in the app's JS data);
the only machine-readable source is /api/lexicon?raw=true. For OFFLINE use keep a
snapshot next to the scripts:

    python3 lexicon_source.py --save              # writes voynich_lexicon.json   (API raw=true)
    python3 lexicon_source.py --save --full       # writes voynich_lexicon_full.json (angereichert)

`raw=true` liefert die Eintraege wie gepflegt: nur manuell gesetzte `rulesApplied`, KEINE
`confidenceStars`/`evidence`/`isAnchor`/`anchorFolio`/`folioCount` und keine automatisch
abgeleiteten Regeln (R2/R41/R43/R19 ...). Das ist fuer op_b_test.py und lexicon_edge_check.py
gewollt. Wer Sterne braucht (lexicon_audit.py --min-stars), gibt `--lexicon voynich_lexicon_full.json` an.
cut.py und cut_parity.py brauchen dagegen immer die angereicherte Fassung (Sterne, `candidate`, alle
Regeln), weil der CUT der App damit rechnet; sie suchen daher voynich_lexicon_full.json und danach
voynich_lexicon.json und fallen auf die API ohne `raw=true` zurueck.

Resolution order of the default source (first hit wins):
  1. env VOYNICH_LEXICON            URL or path of a saved JSON response
  2. voynich_lexicon.json           in $VOYNICH_DATA, next to this script, or in the cwd
  3. https://voynich.kiltau.com/api/lexicon?raw=true   (API, needs network)

A snapshot is frozen at its `version`; cut.py prints it on start. Refresh it when the
app version changes (the loaders report the version they used).
"""
import json, os, re, sys, urllib.request

API_URL = 'https://voynich.kiltau.com/api/lexicon?raw=true'
API_URL_FULL = 'https://voynich.kiltau.com/api/lexicon'
LOCAL_NAME = 'voynich_lexicon.json'
LOCAL_FULL_NAME = 'voynich_lexicon_full.json'
_HERE = os.path.dirname(os.path.abspath(__file__))


def _default_source(full=False):
    env = os.environ.get('VOYNICH_LEXICON')
    if env:
        return env
    names = (LOCAL_FULL_NAME, LOCAL_NAME) if full else (LOCAL_NAME,)
    for name in names:
        for d in (os.environ.get('VOYNICH_DATA') or '', _HERE, os.getcwd()):
            p = os.path.join(d, name) if d else ''
            if p and os.path.isfile(p):
                return p
    return API_URL_FULL if full else API_URL


DEFAULT_SOURCE = _default_source()


def add_argument(ap, full=False):
    """Register the shared --lexicon option; full=True defaults to the enriched lexicon (cut.py)."""
    default = _default_source(full)
    what = '/api/lexicon (enriched)' if full else '/api/lexicon?raw=true'
    ap.add_argument('--lexicon', default=default,
                    help=f'URL of {what} or path to a saved JSON response (default: {default})')


def _fetch_payload(source):
    if re.match(r'https?://', source):
        req = urllib.request.Request(source, headers={'User-Agent': 'voynich-audit-tools'})
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    with open(source, encoding='utf-8') as f:
        return json.load(f)


def load(source=DEFAULT_SOURCE):
    """
    Returns {'version', 'entries', 'aliases'}:
      entries – list of entry dicts in lexicon order, deduplicated by eva (first wins);
                each has at least `eva` and `section` (STEM_WORDS / PREF_* / SYNTAX_*)
      aliases – dict {aliasEva: canonicalEva}
    """
    payload = _fetch_payload(source)

    if 'aliases' not in payload or any('section' not in e for e in payload['data']):
        raise ValueError(f'{source} lacks `section`/`aliases` — API version {payload.get("version")} is too old')

    seen, entries = set(), []
    for e in payload['data']:
        if e['eva'] not in seen:
            seen.add(e['eva'])
            entries.append(e)
    return {
        'version': payload.get('version'),
        'entries': entries,
        'aliases': payload['aliases'],
    }


def save_snapshot(path=None, source=None, full=False):
    """Download the lexicon response once and store it for offline use (full=True: enriched)."""
    source = source or (API_URL_FULL if full else API_URL)
    path = path or os.path.join(_HERE, LOCAL_FULL_NAME if full else LOCAL_NAME)
    payload = _fetch_payload(source)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False)
    print(f'saved {len(payload["data"])} entries (API v{payload.get("version")}) -> {path}')
    return path


if __name__ == '__main__':
    if '--save' in sys.argv:
        i = sys.argv.index('--save')
        rest = [a for a in sys.argv[i + 1:] if a != '--full']
        save_snapshot(rest[0] if rest else None, full='--full' in sys.argv)
    else:
        print(__doc__)
