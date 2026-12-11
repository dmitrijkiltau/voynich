"""Nachtraeglich, nicht eingefroren: o-Anfang bei Labels je Folio und je zweiter Einheit."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collections import Counter
from lr_core import units
snap = json.load(open('frozen/snapshot.json'))
S = snap['folios'] if 'folios' in snap else snap
lab = {}; mid = []; ini = []
for f, d in S.items():
    for l in d['loci']:
        tk = l['tokens']
        if l['class'] == 'label' and len(tk) == 1:
            lab.setdefault(f, []).append(tk[0]['w'])
        if l['class'] == 'text' and l['role'] == 'line' and len(tk) >= 4:
            ini.append(tk[0]['w']); mid += [t['w'] for t in tk[1:-1]]
def oshare(ws): return sum(1 for w in ws if units(w) and units(w)[0] == 'o') / len(ws)
allw = [w for ws in lab.values() for w in ws]
print('Labels n', len(allw), 'o-Anfang', round(oshare(allw), 3), '| Mitte', round(oshare(mid), 3), '| Zeilenanfang', round(oshare(ini), 3))
rows = [(f, len(ws), oshare(ws)) for f, ws in lab.items() if len(ws) >= 8]
ge = sum(1 for _, _, s in rows if s > oshare(mid))
print('Folios mit >=8 Labels:', len(rows), '| davon o-Anteil ueber Mitte:', ge, '| Min/Median/Max', round(min(s for *_, s in rows), 2), round(sorted(s for *_, s in rows)[len(rows)//2], 2), round(max(s for *_, s in rows), 2))
c2 = Counter(units(w)[1] if len(units(w)) > 1 else '-' for w in allw if units(w) and units(w)[0] == 'o')
n2 = sum(c2.values()); print('zweite Einheit nach o-Anfang (Labels):', [(k, round(v/n2, 2)) for k, v in c2.most_common(8)])
c3 = Counter(units(w)[1] if len(units(w)) > 1 else '-' for w in mid if units(w) and units(w)[0] == 'o')
n3 = sum(c3.values()); print('zweite Einheit nach o-Anfang (Mitte):', [(k, round(v/n3, 2)) for k, v in c3.most_common(8)])
print('Anteil Label-Wort-Typen mit o-Anfang', round(oshare(sorted(set(allw))), 3))
