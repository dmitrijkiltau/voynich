import json,re,random,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lexmodel as lm
from heb2eva import encode as tenc
from collections import Counter
d=json.load(open(os.path.join(os.environ.get('ENC_BASE', os.path.dirname(os.path.abspath(__file__))),'lex.json')))['data']
pairs=[(e['eva'],e['heb']) for e in d if re.fullmatch(r'[א-ת֑-ׇ]+', e.get('heb') or '')]
def ed(a,b):
    p=list(range(len(b)+1))
    for i,ca in enumerate(a,1):
        c=[i]
        for j,cb in enumerate(b,1): c.append(min(p[j]+1,c[j-1]+1,p[j-1]+(ca!=cb)))
        p=c
    return p[-1]
random.seed(0); idx=list(range(len(pairs))); random.shuffle(idx)
for voc in (True, False):
    ex=0; cer=0; tot=0
    for f in range(5):
        test=[pairs[i] for k,i in enumerate(idx) if k%5==f]; train=[pairs[i] for k,i in enumerate(idx) if k%5!=f]
        m,_=lm.train(train, vocalized=voc)
        for ev,h in test:
            o=lm.encode(m,h,vocalized=voc); ex+= o==ev; cer+=ed(o,ev); tot+=len(ev)
    print(f"lexicon model vocalized={voc}: held-out exact {ex}/{len(pairs)} = {ex/len(pairs):.1%}, char error {cer/tot:.1%}")
cer=sum(ed(tenc(h,prefix_qo=True),ev) for ev,h in pairs); tot=sum(len(ev) for ev,_ in pairs)
print(f"table encoder: exact {sum(tenc(h,prefix_qo=True)==ev for ev,h in pairs)}/{len(pairs)}, char error {cer/tot:.1%}")
m,als=lm.train(pairs, vocalized=True)
print('unmatched letters:', sorted(set(u[0] for ev,h in pairs for u in lm.heb_units(h)) ^ set(m.cand)))
for L in ['א','ע','ה','ח','כ','כ+','י','ו','ש','שׁ','ת','ד','ל','ר','נ','מ','ק','פ','פ+','ב','ב+','ס','ט','צ','ז','ג']:
    c=m.c1.get(L)
    if c: print(L, sum(c.values()), c.most_common(6))
