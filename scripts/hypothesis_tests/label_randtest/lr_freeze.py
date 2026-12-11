"""Friert Parameter, Regeln, Vorhersage, Snapshot und Code-Hashes ein."""
import os, sys, json, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lr_params import PARAMS, RULES, PREDICTION
h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
d = {'params': PARAMS, 'rules': RULES, 'prediction': PREDICTION,
     'hashes': {'snapshot.json': h('frozen/snapshot.json'), 'lr_core.py': h('lr_core.py'), 'lr_params.py': h('lr_params.py'), 'lr_gate.py': h('lr_gate.py'), 'lr_run.py': h('lr_run.py')}}
s = json.dumps(d, ensure_ascii=False, sort_keys=True, indent=1)
if os.path.exists('frozen/design.json'):
    sys.exit('frozen/design.json existiert bereits')
open('frozen/design.json', 'w', encoding='utf-8').write(s)
dh = hashlib.sha256(s.encode('utf-8')).hexdigest()
open('frozen/design.sha256', 'w').write(dh + '\n')
print(dh)
