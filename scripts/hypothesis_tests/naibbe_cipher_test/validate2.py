import os, sys
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H); R = S + '/naibbe_repo_dl/repo'
sys.path.insert(0, H)
import naibbe_core as NC, metrics as M
T = NC.load_tables(R + '/references/naibbe_tables.csv')
lines = [NC.clean_latin(l) for l in open(R + '/input/examples/nathist_book16.txt', encoding='utf-8')]
pre = [l.split() for l in open(R + '/respaced_plaintext/nathist_pre_encryption_respaced_plaintext.txt').read().split('\n')]
pub = open(R + '/encrypted/nathist_output_ciphertext.txt').read().split()
ref = M.measure(pub, n=None)
# (a) unigram share of own respacing vs published
nb = NC.Naibbe(T, 0); ng = []
for l in lines:
    if l: ng += nb.respace(l)
pub_ng = [t for l in pre for t in l]
print('unigram share: own respacing', round(sum(len(x)==1 for x in ng)/len(ng),4), '| published', round(sum(len(x)==1 for x in pub_ng)/len(pub_ng),4))
# does the published respaced plaintext reassemble to the cleaned input?
print('published plaintext == cleaned input:', ''.join(pub_ng) == ''.join(l for l in lines if l))
# (b) feed the PUBLISHED respacing, only cards random
class Fixed(NC.Naibbe):
    def __init__(s, t, seed, grams): super().__init__(t, seed); s.g = iter(grams)
    def respace(s, text): return next(s.g)
runs = []
for seed in range(10):
    nb = Fixed(T, seed, [l for l in pre if l]); toks = []
    for l in [l for l in pre if l]: toks += nb.encrypt_line(''.join(l))[1]
    runs.append(M.measure(toks, n=None))
for k in M.KEYS:
    v = [r[k] for r in runs]
    print(f"{k:10} published {ref[k]:8.3f}   cards-only {min(v):8.3f} .. {max(v):8.3f}  {'inside' if min(v)<=ref[k]<=max(v) else 'OUTSIDE'}")
