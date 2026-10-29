import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run_encoded as R, heb2eva as T
S=R.S
wlc_niq=R.wlc_parts('niq')
def m(parts):
    x=R.metrics(parts); return {k:x[k] for k in ('H1','H2','mean_len','pos_MI')}
fav=lambda w: re.sub('k|c(?!th|kh|ph|fh|h)','ch',T.encode(w,prefix_qo=True,gaps={'shva':'e'}))
print('most favourable table combo (shva=e, every kaf=ch, qo):', m(R.enc_parts(wlc_niq, fav)))
# reverse: Voynich tokens covered by the lexicon -> Hebrew consonant skeleton
lex=json.load(open(S+'/lex.json'))['data']
heb={e['eva']:e['heb'] for e in lex if re.fullmatch(r'[א-ת֑-ׇ]+', e.get('heb') or '')}
wf=json.load(open(S+'/wfreq.json'))['data']
tot=sum(w['count'] for w in wf); cov=[(w['item'],w['count']) for w in wf if w['item'] in heb]
ctok=sum(c for _,c in cov)
print(f'lexicon coverage: {len(cov)} types, {ctok}/{tot} tokens = {ctok/tot:.1%}')
NQ=re.compile('[֑-ׇ]')
fin={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}
skel=lambda h: ''.join(fin.get(c,c) for c in NQ.sub('',h))
ev=[w for w,c in cov for _ in range(c)]; hb=[NQ.sub('',heb[w]) for w,c in cov for _ in range(c)]
hbv=[re.sub('[֑-ֽ֯]','',heb[w]) for w,c in cov for _ in range(c)]
print('covered Voynich tokens, EVA side      ', R.op3.h1_h2(ev))
print('same tokens decoded, Hebrew consonants', R.op3.h1_h2(hb))
print('same tokens decoded, Hebrew + niqqud  ', R.op3.h1_h2(hbv))
# real Hebrew with the same type-frequency profile? compare to WLC unvoc
print('decoded types: distinct Hebrew skeletons', len(set(skel(heb[w]) for w,_ in cov)), 'for', len(cov), 'EVA types')
