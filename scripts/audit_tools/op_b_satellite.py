#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""OP-B-Satellitenanalyse (seltene Tokens als 1-Edit-Nachbarn). Korpus: voynich_layers_*.tsv (stolfi.py)."""
import os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stolfi
def lev1(a,b):
    if a==b:return False
    la,lb=len(a),len(b)
    if abs(la-lb)>1:return False
    if la==lb:return sum(x!=y for x,y in zip(a,b))==1
    if la>lb:a,b=b,a
    i=j=d=0
    while i<len(a) and j<len(b):
        if a[i]==b[j]:i+=1;j+=1
        else:
            d+=1;j+=1
            if d>1:return False
    return True

# alle H-Zeilen als Tokenfolgen
lines=[]
if "--consensus" in sys.argv:  # text lines of the corpus base (corpus.py) instead of the H layer
    import corpus
    lines=[ws for _key,ws in corpus.certain_lines()]
for path in ([] if lines else stolfi.corpus_files()):
    ck=None;cur=[]
    for fol,loc,tr,text in stolfi.base_lines(path):
        toks=[t for t in stolfi.tokenize(text) if stolfi.is_certain(t)]
        if not toks:continue
        if (fol,loc)!=ck:
            if cur:lines.append(cur)
            cur=[];ck=(fol,loc)
        cur.extend(toks)
    if cur:lines.append(cur)

total=collections.Counter(t for ln in lines for t in ln)
# je Vorkommen: ist es adjazent (links/rechts) zu einem 1-Edit-Nachbarn?
adj_bound=collections.Counter()
for ln in lines:
    for i,t in enumerate(ln):
        nb=False
        if i>0 and lev1(t,ln[i-1]): nb=True
        if i<len(ln)-1 and lev1(t,ln[i+1]): nb=True
        if nb: adj_bound[t]+=1

# Satelliten-Analyse: seltene Tokens (<=3 Korpusbelege), die 1-Edit-Nachbar eines haeufigeren Tokens sind
# Kennzahl: Anteil ihrer Vorkommen, die an einen 1-Edit-Nachbarn gebunden sind
rare=[t for t,c in total.items() if c<=3]
def bound_frac(t): return adj_bound[t]/total[t]
# Vergleich rare vs. haeufig
def group_stats(toks):
    if not toks: return (0,0.0)
    fr=[bound_frac(t) for t in toks]
    return (len(toks), sum(fr)/len(fr))
rare_bound=[t for t in rare if bound_frac(t)>0]
n_r,avg_r=group_stats(rare)
freqset=[t for t,c in total.items() if c>=10]
n_f,avg_f=group_stats(freqset)

print(f"Seltene Tokens (≤3 Belege): {n_r}   mittl. Adjazenz-Bindung: {avg_r:.1%}")
print(f"Haeufige Tokens (≥10 Belege): {n_f}   mittl. Adjazenz-Bindung: {avg_f:.1%}")
# Wie viele seltene Tokens sind >=50% adjazenz-gebunden (Satelliten)?
sat=[t for t in rare if total[t]>=2 and bound_frac(t)>=0.5]
sat2=[t for t in rare if total[t]>=2 and bound_frac(t)==1.0]
multi=[t for t in rare if total[t]>=2]
print(f"\nSeltene Mehrfach-Tokens (2-3 Belege): {len(multi)}")
print(f"  davon ≥50% adjazenz-gebunden (Satellit): {len(sat)} = {len(sat)/len(multi):.0%}")
print(f"  davon 100% adjazenz-gebunden:            {len(sat2)} = {len(sat2)/len(multi):.0%}")
# Baseline: shuffle-Kontrolle
import random; random.seed(1)
flat=[t for ln in lines for t in ln]; random.shuffle(flat)
slines=[];i=0
for ln in lines: slines.append(flat[i:i+len(ln)]); i+=len(ln)
sadj=collections.Counter()
for ln in slines:
    for j,t in enumerate(ln):
        nb=(j>0 and lev1(t,ln[j-1])) or (j<len(ln)-1 and lev1(t,ln[j+1]))
        if nb:sadj[t]+=1
sat_s=[t for t in multi if sadj[t]/total[t]>=0.5]
print(f"  Shuffle-Baseline ≥50%-Satelliten:        {len(sat_s)} = {len(sat_s)/len(multi):.0%}")
print("\nBeispiel-Satelliten (100% gebunden):", ", ".join(sat2[:15]))
