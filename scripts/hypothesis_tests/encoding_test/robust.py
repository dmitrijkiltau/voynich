import sys, os, json, re, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run_encoded as R, heb2eva as T, lexmodel as LM
S=R.S; C=R.C
wlc_niq=R.wlc_parts('niq'); mt=R.rt.sefaria_parts(C+'/mishneh_torah')
def m(parts): 
    x=R.metrics(parts); return {k:x[k] for k in ('H1','H2','mean_len','pos_MI')}
print('--- table: open choices, WLC niqqud, qo-prefix')
for name,g in [('default',{}),('shva=e',{'shva':'e'}),('qubbuts/shuruq=o',{'qubbuts':'o','shuruq':'o'}),
               ('qamats=o',{'qamats':'o'}),('zayin=x,tsade=z',{'zayin':'x','tsade':'z'}),
               ('all short (no hataf vowels)',{'hataf_patach':'','hataf_segol':'','hataf_qamats':''})]:
    print(name, m(R.enc_parts(wlc_niq, lambda w,g=g: T.encode(w,prefix_qo=True,gaps=g))))
print('clusters off', m(R.enc_parts(wlc_niq, lambda w: T.encode(w,prefix_qo=True,clusters=False))))
print('--- table unvoc MT: pe=f, kaf=ch, shin=s')
for g in [{'pe_unvocalized':'f'},{'kaf_unvocalized':'ch'},{'shin_unvocalized':'s'}]:
    print(g, m(R.enc_parts(mt, lambda w,g=g: T.encode(w,vocalized=False,prefix_qo=True,gaps=g))))
lex=json.load(open(S+'/lex.json'))['data']
pairs=[(e['eva'],e['heb']) for e in lex if re.fullmatch(r'[א-ת֑-ׇ]+', e.get('heb') or '')]
mv,_=LM.train(pairs,vocalized=True)
print('--- lexicon sampled, other seeds')
for sd in (1,2,3): print(sd, m(R.enc_parts_sampled(wlc_niq, mv, True, sd)))
