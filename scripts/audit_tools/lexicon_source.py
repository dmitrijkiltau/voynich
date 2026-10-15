#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
lexicon_source.py - shared lexicon loader for the audit scripts.

Loads the project lexicon from the API (`/api/lexicon?raw=true`: entries exactly as
maintained, without build-time enrichment) or from a saved copy of that JSON response.

Environment:
  VOYNICH_LEXICON  URL or path of a saved JSON response
                   (default: https://voynich.kiltau.com/api/lexicon?raw=true)
"""
import json, os, re, urllib.request

DEFAULT_SOURCE = os.environ.get('VOYNICH_LEXICON', 'https://voynich.kiltau.com/api/lexicon?raw=true')


def add_argument(ap):
    """Register the shared --lexicon option on an argparse parser."""
    ap.add_argument('--lexicon', default=DEFAULT_SOURCE,
                    help=f'URL of /api/lexicon?raw=true or path to a saved JSON response (default: {DEFAULT_SOURCE})')


def load(source=DEFAULT_SOURCE):
    """
    Returns {'version', 'entries', 'aliases'}:
      entries – list of entry dicts in lexicon order, deduplicated by eva (first wins);
                each has at least `eva` and `section` (STEM_WORDS / PREF_* / SYNTAX_*)
      aliases – dict {aliasEva: canonicalEva}
    """
    if re.match(r'https?://', source):
        req = urllib.request.Request(source, headers={'User-Agent': 'voynich-audit-tools'})
        with urllib.request.urlopen(req, timeout=30) as r:
            payload = json.load(r)
    else:
        with open(source, encoding='utf-8') as f:
            payload = json.load(f)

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
