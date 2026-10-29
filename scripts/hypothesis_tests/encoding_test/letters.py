import json, sys, os, math
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run_encoded as R
fin={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}
def freq(words):
    c=Counter(fin.get(ch,ch) for w in words for ch in w if 'א'<=ch<='ת'); n=sum(c.values()); return c,n
lex=json.load(open(R.S+'/lex.json'))['data']
lc,ln=freq([e.get('heb') or '' for e in lex])
# token-weighted decoded Voynich (covered tokens)
wf=json.load(open(R.S+'/wfreq.json'))['data']; heb={e['eva']:e.get('heb') or '' for e in lex}
dc,dn=freq([heb[w['item']] for w in wf if w['item'] in heb for _ in range(w['count'])])
mc,mn=freq([w for p in R.rt.sefaria_parts(R.C+'/mishneh_torah') for w in p])
wc,wn=freq([w for p in R.wlc_parts('unv') for w in p])
print('L  lexicon  decoded-Voynich  MishnehTorah  WLC')
for L in 'אבגדהוזחטיכלמנסעפצקרשת':
    print(f"{L}  {lc[L]/ln:6.1%}  {dc[L]/dn:6.1%}  {mc[L]/mn:6.1%}  {wc[L]/wn:6.1%}")
def jsd(a,an,b,bn):
    s=0
    for L in 'אבגדהוזחטיכלמנסעפצקרשת':
        p,q=a[L]/an,b[L]/bn; mm=(p+q)/2
        s+= (p*math.log2(p/mm) if p else 0)/2 + (q*math.log2(q/mm) if q else 0)/2
    return s
print('JSD decoded-Voynich vs MT', round(jsd(dc,dn,mc,mn),3), '| WLC vs MT', round(jsd(wc,wn,mc,mn),3))
