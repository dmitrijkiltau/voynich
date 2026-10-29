import json, sys, os
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
import cut_core as C
lx=json.load(open(H+'/lexraw.json'))
seen=set(); ents=[]
for e in lx['data']:
    if e['eva'] not in seen: seen.add(e['eva']); ents.append(e)
index,dyn=C.load_lexicon({'entries':ents})
aliases=lx['aliases']
prefixes=sorted(set(C._BASE_PREFIXES)|dyn,key=len,reverse=True); suffixes=sorted(C._KNOWN_SUFFIXES,key=len,reverse=True)
api=json.load(open(H+'/cut1000.json'))['phase1']
toks=[t['token'] for t in api['perToken']]
res=[];raw=[]
for t in toks:
    c=C.generate_candidates(t,index,prefixes,suffixes,aliases); raw.append((t,c,C.compute_metrics(c)))
    cc=C.collapse_readings(c,index,aliases); res.append((t,cc,C.compute_metrics(cc)))
r=C.report_metrics(res,raw)
print('API  :', {k:api[k] for k in ('coverage','exclusivityRate','classes','topGapMedianCollapsed','top1QuoteCollapsed','ambiguityIndexCollapsed')})
print('local:', {k:r[k] for k in ('coverage','exclusivityRate','classes','topGapMedianReadable','top1QuoteReadable','ambiguityIndex')})
# per-token top-candidate agreement (raw, uncollapsed API perToken)
agree=0; cnt=0; dis=[]
for pt,(t,c,m) in zip(api['perToken'],raw):
    a=[(x['prefix'],x['root'],x['suffix']) for x in pt['candidates']]; b=[(x['prefix'],x['root'],x['suffix']) for x in c]
    cnt+=1; agree+= (a[:1]==b[:1]) and (len(a)==len(b))
    if not ((a[:1]==b[:1]) and len(a)==len(b)) and len(dis)<8: dis.append((t,a[:2],len(a),b[:2],len(b)))
print('per-token top1+count agreement', agree,'/',cnt)
for d in dis: print(' ',d)
