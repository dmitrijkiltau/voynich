"""Holt /api/folio/:slug fuer alle transkribierten Folios und schreibt frozen/snapshot.json (nur benoetigte Felder)."""
import json, sys, glob, hashlib, os
SRC = sys.argv[1]   # Ordner mit den heruntergeladenen API-Antworten
snap = {'folios': {}}
for p in sorted(glob.glob(os.path.join(SRC, 'f*.json'))):
    d = json.load(open(p, encoding='utf-8'))
    if 'paragraphs' not in d:
        continue
    snap.setdefault('version', d['version'])
    assert snap['version'] == d['version'], (p, d['version'])
    snap['folios'][d['folio']] = {
        'languageClass': d.get('languageClass'), 'subject': d.get('subject'),
        'loci': [{'id': l['id'], 'class': l['class'], 'role': l['role'],
                  'tokens': [{'w': t['word'], 'u': bool(t['uncertain'])} for t in l['tokens']]} for l in d['paragraphs']]}
s = json.dumps(snap, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
open('frozen/snapshot.json', 'w', encoding='utf-8').write(s)
print(snap['version'], len(snap['folios']), hashlib.sha256(s.encode()).hexdigest())
