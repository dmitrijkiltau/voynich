#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""OP-B-Falsifikationstest: klassifiziert adjazente 1-Edit-Content-Nachbarn
gegen die eigene Lexikon-Morphologie (STEM/PREF/SYNTAX + relatedTo + Aliase)."""
import os, sys, re, collections
from pathlib import Path
sys.path.insert(0, "/mnt/project")
import stolfi

SCRIPT_DIR = Path(__file__).resolve().parent
_DEFAULT_LEXICON = (
    SCRIPT_DIR / '..' / '..' / 'voynich-svelte' / 'src' / 'lib'
    / 'components' / 'sections' / 'lexicon' / 'lexicon.data.js'
).resolve()
LEX = os.environ.get('VOYNICH_LEXICON', str(_DEFAULT_LEXICON))

# ---------- Lexikon parsen ----------
entries = {}   # eva -> dict(de, heb, morph, rel_eva, rel_type)
alias = {}
txt = open(LEX, encoding="utf-8").read()

# Aliase
am = re.search(r"LEXICON_ALIASES[^{]*\{(.*?)\}\)", txt, re.S)
if am:
    for k, v in re.findall(r'([A-Za-z]+)\s*:\s*"([^"]+)"', am.group(1)):
        alias[k] = v

def field(obj, name):
    m = re.search(rf'\b{name}:\s*"((?:[^"\\]|\\.)*)"', obj)
    return m.group(1) if m else None

for line in txt.splitlines():
    if "eva:" not in line: continue
    eva = field(line, "eva")
    if not eva: continue
    rel_eva = rel_type = None
    rm = re.search(r'relatedTo:\s*\{\s*type:\s*"([^"]+)"\s*,\s*eva:\s*"([^"]+)"', line)
    if rm: rel_type, rel_eva = rm.group(1), rm.group(2)
    entries[eva] = dict(de=field(line, "de"), heb=field(line, "heb"),
                        morph=field(line, "morph"), rel_eva=rel_eva, rel_type=rel_type)

def canon(tok):
    return alias.get(tok, tok)

def base_of(eva):
    """Grundstamm aus morph ableiten; sonst der Token selbst."""
    e = entries.get(eva)
    if not e or not e.get("morph"): return eva
    comps = [c.strip() for c in e["morph"].split("+")]
    cores = [c.strip("- ") for c in comps if not (c.strip().startswith("-") or c.strip().endswith("-")) and len(c.strip("- "))>=2]
    return cores[-1] if cores else eva

SAME_MEANING = {"Variante","Vokalvariante","Schwesterform","Parallelform","Kurzform",
                "Vollform","Basisform","Basis","Simplexform","Stammform","Stamm",
                "Femininum","Intensivform","Alternativlesung"}

def related(a, b):
    for x, y in ((a,b),(b,a)):
        e = entries.get(x)
        if e and e.get("rel_eva") and canon(e["rel_eva"]) == canon(y):
            return e["rel_type"]
    return None

def classify(a, b):
    ca, cb = canon(a), canon(b)
    if ca == cb: return "b_VARIANT", "alias/identisch"
    ea, eb = entries.get(ca), entries.get(cb)
    # relatedTo-Verknuepfung
    rt = related(ca, cb)
    if rt: return ("b_VARIANT", f"relatedTo:{rt}") if rt in SAME_MEANING else ("a_DERIVED", f"relatedTo:{rt}")
    if ea and eb:
        if ea["de"] and ea["de"] == eb["de"]: return "b_VARIANT", "gleiche Bedeutung"
        ba, bb = base_of(ca), base_of(cb)
        if ba == bb: return "a_DERIVED", f"gleicher Stamm {ba}, versch. Affix"
        return "a_DISTINCT", f"{ea['de']} | {eb['de']}"
    if ea or eb:
        return "b_UNLEX", "nur eine Seite lexikalisiert"
    return "b_UNLEX", "beide nicht lexikalisiert"

# ---------- Paare sammeln (wie neighbor_selfsim, content-only) ----------
def lev1(a,b):
    if a==b: return False
    la,lb=len(a),len(b)
    if abs(la-lb)>1: return False
    if la==lb: return sum(x!=y for x,y in zip(a,b))==1
    if la>lb: a,b=b,a
    i=j=d=0
    while i<len(a) and j<len(b):
        if a[i]==b[j]: i+=1;j+=1
        else:
            d+=1;j+=1
            if d>1: return False
    return True

lines=[]
for path in stolfi.corpus_files():
    ck=None;cur=[]
    for fol,loc,tr,text in stolfi.iter_locus_lines(path):
        if tr!="H":continue
        toks=[t for t in stolfi.tokenize(text) if stolfi.is_certain(t)]
        if not toks:continue
        if (fol,loc)!=ck:
            if cur:lines.append((ck,cur))
            cur=[];ck=(fol,loc)
        cur.extend((t,(fol,loc)) for t in toks)
    if cur:lines.append((ck,cur))
flat=[t for _,c in lines for t,_ in c]
formula={w for w,_ in collections.Counter(flat).most_common(20)}

pairs=[]
for _,c in lines:
    for (a,la),(b,lb) in zip(c,c[1:]):
        if a==b: continue
        if a in formula or b in formula: continue
        if lev1(a,b): pairs.append((a,b,lb))

cnt=collections.Counter(); samples=collections.defaultdict(list)
covered=0
for a,b,loc in pairs:
    cat,why=classify(a,b)
    cnt[cat]+=1
    if entries.get(canon(a)) or entries.get(canon(b)): covered+=1
    if len(samples[cat])<8: samples[cat].append(f"{a}/{b} [{why}]")

tot=len(pairs)
print(f"Content-1-Edit-Paare: {tot}   Lexikon-Abdeckung (≥1 Seite): {covered} = {covered/tot:.0%}\n")
order=["a_DISTINCT","a_DERIVED","b_VARIANT","b_UNLEX"]
for c in order:
    print(f"  {c:12s}: {cnt[c]:4d}  = {cnt[c]/tot:.1%}")
a=cnt['a_DISTINCT']+cnt['a_DERIVED']; bb=cnt['b_VARIANT']+cnt['b_UNLEX']
print(f"\n  (a) distinkt+derived : {a} = {a/tot:.1%}")
print(f"  (b) variant+unlex    : {bb} = {bb/tot:.1%}")
print("\n--- Beispiele ---")
for c in order:
    print(f"[{c}] " + " · ".join(samples[c][:6]))
