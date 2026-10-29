import json, os, sys, random
H=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(H); sys.path.insert(0,H)
import cut_core as C
lx=json.load(open(H+'/lexraw.json')); seen=set(); ents=[]
for e in lx['data']:
    if e['eva'] not in seen: seen.add(e['eva']); ents.append(e)
index,dyn=C.load_lexicon({'entries':ents}); aliases=lx['aliases']
P=sorted(set(C._BASE_PREFIXES)|dyn,key=len,reverse=True); X=sorted(C._KNOWN_SUFFIXES,key=len,reverse=True)
def top(t):
    cc=C.collapse_readings(C.generate_candidates(t,index,P,X,aliases),index,aliases); m=C.compute_metrics(cc)
    return cc, m
texts=json.load(open(H+'/texts.json'))
wf=json.load(open(S+'/wfreq.json'))['data']; cnt={w['item']:w['count'] for w in wf}
def rate(toks):
    r=[top(t) for t in toks]; n=len(r)
    return n, round(100*sum(1 for c,m in r if c)/n,1), round(100*sum(1 for c,m in r if c and m['topGap']>20)/n,1)
rare=[w for w in texts['V_voynich'] if cnt[w]<=2]
print('Voynich tokens of rare types (count<=2):', rate(rare))
allrare=[w for w,c in cnt.items() if c<=2]
print('all rare Voynich types (count<=2)       :', rate(allrare))
for k in ('N_naibbe','M_markov2','S_glyphshuffle','G_generator','U_unigram'):
    nov=[w for w in texts[k] if w not in cnt]
    print(f'{k} tokens NOT attested in Voynich:', rate(nov))
# Naibbe running text, first 14 tokens, with readings
nai=open(S+'/corpora/naibbe/nathist_ciphertext.txt',encoding='utf-8').read().split()[:14]
print('\nNaibbe ciphertext (Pliny, Latin) -> CUT top reading')
for t in nai:
    cc,m=top(t)
    print(f'  {t:12} ', (cc[0]['heb']+'  '+cc[0]['de'][:40]+f'  [TopGap {m["topGap"]}]') if cc else '—')
