import sys, os, re, random
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import run_encoded as R
C=R.C
for name, parts in [('WLC unvoc', R.wlc_parts('unv')), ('Mishneh Torah unvoc', R.rt.sefaria_parts(C+'/mishneh_torah')),
                    ('Onkelos unvoc', R.rt.sefaria_parts(C+'/onkelos'))]:
    flat=[w for p in parts for w in p]
    cnt=Counter(flat)
    top=set(w for w,_ in cnt.most_common(433))
    sub=[w for w in flat if w in top]
    # random 433 types drawn from frequency ranks 1..2000 (less head-heavy control)
    rng=random.Random(0); pool=[w for w,_ in cnt.most_common(2000)]; rnd=set(rng.sample(pool,433))
    sub2=[w for w in flat if w in rnd]
    print(f"{name}: top-433 types cover {len(sub)/len(flat):.1%} of tokens ->", {k:R.op3.h1_h2(sub)[k] for k in ('H1','H2')},
          "| random 433 of top-2000 ->", {k:R.op3.h1_h2(sub2)[k] for k in ('H1','H2')})
