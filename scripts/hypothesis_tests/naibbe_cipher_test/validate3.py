import os, sys, random
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H); R = S + '/naibbe_repo_dl/repo'
sys.path.insert(0, H)
import naibbe_core as NC, metrics as M
T = NC.load_tables(R + '/references/naibbe_tables.csv')
pre = [l.split() for l in open(R + '/respaced_plaintext/nathist_pre_encryption_respaced_plaintext.txt').read().split('\n') if l.strip()]
pub = open(R + '/encrypted/nathist_output_ciphertext.txt').read().split()
ref = M.measure(pub, n=None)
uni = {g for (s,_,_),g in T.items() if s=='unigram'}
def enc(mode, seed):
    rng = random.Random(seed); deck=[]; k=[0]
    def newdeck():
        d=[]; [d.extend([t]*n) for t,n in NC.CARD_WEIGHTS_52.items()]; rng.shuffle(d); return d
    st={'deck':newdeck(),'k':0}
    def draw():
        if mode=='iid': return rng.choices(list(NC.CARD_WEIGHTS_52), list(NC.CARD_WEIGHTS_52.values()))[0]
        if st['k']>=len(st['deck']): st['deck']=newdeck(); st['k']=0
        c=st['deck'][st['k']]; st['k']+=1; return c
    out=[]
    for line in pre:
        if mode=='perline': st['deck']=newdeck(); st['k']=0
        for tok in line:
            if len(tok)==1: out.append(T[('unigram',draw(),tok)])
            else:
                while True:
                    g=T[('prefix',draw(),tok[0])]+T[('suffix',draw(),tok[1])]
                    if g not in uni: out.append(g); break
    return out
for mode in ('perline','continuous','iid'):
    runs=[M.measure(enc(mode,s),n=None) for s in range(10)]
    print(mode, {k:(round(min(r[k] for r in runs),3),round(max(r[k] for r in runs),3)) for k in ('H2','posMI','zipf_alpha','hapax_share')})
print('published', {k:ref[k] for k in ('H2','posMI','zipf_alpha','hapax_share')})
