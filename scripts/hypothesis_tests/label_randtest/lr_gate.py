"""Gate des Label-Randtests: nur Simulation, kein echter Label-Wert."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sys, json, time, numpy as np
from multiprocessing import Pool
from lr_params import PARAMS
from lr_core import *

G = PARAMS['GATE']


def base_tables(R, wspec):
    """Wahrheitstabellen je Stratum und Slot [3, 2, 13] aus Mischungsgewichten."""
    T = np.zeros((3, 2, NC))
    for sl, key in ((0, 'first'), (1, 'last')):
        for s in range(3):
            for pos, wt in wspec[key].items():
                T[s, sl] += wt * R[s, POS[pos], sl]
    return T


MID = {'first': {'init': 0, 'final': 0, 'mid': 1}, 'last': {'init': 0, 'final': 0, 'mid': 1}}


def draw(P, rng):
    cum = P.cumsum(1)
    u = rng.random((P.shape[0], 1)) * cum[:, -1:]
    return np.minimum((u > cum).sum(1), NC - 1)


def population_kl(T, pi, R):
    """KL der Wahrheit (Mischung der Strata mit Anteilen pi) zur besten Mischung aus Anfang/Ende/Mitte; Summe der Slots."""
    tot = 0.0
    for sl in (0, 1):
        cnt = T[:, sl, :] * pi[:, None] * 1e6
        w, _ = fit(cnt, R[:, :, sl, :], False, iters=300)
        mix = np.einsum('k,skc->sc', w, R[:, :3, sl, :])
        tot += float(np.sum(pi[:, None] * T[:, sl, :] * np.log(T[:, sl, :] / mix)))
    return tot


def own_tables(R, rng):
    out = np.zeros((2, NC))
    for sl in (0, 1):
        out[sl] = rng.dirichlet(G['OWN_CONC'] * R[2, POS['mid'], sl] + 1e-9)
    return out


def calibrate_kappa(R, pi, TR, rng):
    ks, kl = G['KAPPA_GRID'], []
    for k in ks:
        v = []
        for _ in range(G['KAPPA_DRAWS']):
            ot = own_tables(R, rng)
            T = (1 - k) * TR + k * ot[None, :, :]
            v.append(population_kl(T, pi, R))
        kl.append(np.mean(v))
    kl = np.array(kl)
    return float(np.interp(G['OWN_KL_TARGET'], kl, ks)), dict(zip(map(str, ks), map(float, kl)))


def simulate(spec, A, R, TM, TR, kappa, rng):
    world = spec['t']
    s, fol, nf = A['s'], A['fol'], len(A['fnames'])
    n = len(s)
    if world == 'M':
        T = np.broadcast_to(TM[None], (n, 3, 2, NC))[np.arange(n), s]
        P1, P2 = T[:, 0], T[:, 1]
    elif world == 'R':
        P1, P2 = TR[s, 0], TR[s, 1]
    elif world == 'O':
        ot = own_tables(R, rng)
        P1 = (1 - kappa) * TR[s, 0] + kappa * ot[0][None]
        P2 = (1 - kappa) * TR[s, 1] + kappa * ot[1][None]
    elif world in ('CM', 'CR'):
        B = TM if world == 'CM' else TR
        fs = np.zeros(nf, dtype=int)
        fs[fol] = s
        P1 = np.empty((n, NC)); P2 = np.empty((n, NC))
        tab = np.empty((nf, 2, NC))
        for f in range(nf):
            for sl in (0, 1):
                tab[f, sl] = rng.dirichlet(G['CLUSTER_CONC'] * B[fs[f], sl] + 1e-9)
        P1, P2 = tab[fol, 0], tab[fol, 1]
    B1 = A.copy()
    B1['x1'], B1['x2'] = draw(P1, rng), draw(P2, rng)
    return B1


def tables_for(spec, R):
    q = spec.get('q', 0.7)
    wsp = {'first': {'init': q, 'final': 0.0, 'mid': 1 - q}, 'last': {'init': 0.0, 'final': q, 'mid': 1 - q}}
    return base_tables(R, wsp)


def one(args):
    name, seed, kappa = args
    spec = G['WORLDS'][name]
    rng = np.random.default_rng(seed)
    A2 = simulate(spec, SIM['A'], SIM['R'], SIM['TM'], tables_for(spec, SIM['R']), kappa, rng)
    return analyze(A2, SIM['R'], G['R_BOOT'], rng, fold_of=SIM['folds'])


def setup():
    snap = load(); CL = classes(snap); R, _ = refs(snap, CL)
    A = arrays(labels(snap, CL), CL)
    pi = np.bincount(A['s'], minlength=3) / len(A['s'])
    TM = base_tables(R, MID)
    return {'A': A, 'R': R, 'pi': pi, 'TM': TM, 'folds': folds(A['fnames'])}


SIM = None


def init():
    global SIM
    SIM = setup()


if __name__ == '__main__':
    reps = int(sys.argv[1]) if len(sys.argv) > 1 else None
    init()
    rng = np.random.default_rng(G['SEED'])
    out = {'kappa': {}, 'kl_grid': {}, 'worlds': {}}
    t0 = time.time()
    with Pool(2, initializer=init) as pool:
        for wi, (wname, spec) in enumerate(G['WORLDS'].items()):
            n = reps or G['REPS'][wname]
            kappa = 0.0
            if spec['t'] == 'O':
                import lr_params
                G['OWN_KL_TARGET'] = spec['kl']
                kappa, klg = calibrate_kappa(SIM['R'], SIM['pi'], tables_for(spec, SIM['R']), rng)
                out['kappa'][wname] = kappa; out['kl_grid'][wname] = klg
            seeds = [(wname, G['SEED'] * 100000 + i + 1000 * wi, kappa) for i in range(n)]
            res = pool.map(one, seeds, chunksize=4)
            out['worlds'][wname] = {'n': n, 'T1': float(np.mean([r['T1'] for r in res])), 'T2': float(np.mean([r['T2'] for r in res])),
                                    'N': float(np.mean([r['N'] for r in res])), 'G_mean': float(np.mean([r['G']['est'] for r in res])),
                                    'DeltaE_mean': float(np.mean([r['DeltaE']['est'] for r in res])),
                                    'results': {k: sum(1 for r in res if r['result'] == k) for k in ('M', 'R', 'ER', 'E0')}}
            print(wname, out['worlds'][wname], round(time.time() - t0), flush=True)
    W = out['worlds']
    out['gates'] = {'G1_power_T1_O': W['O']['T1'] >= 0.80,
                    'G2_alarm_T1': all(W[w]['T1'] <= 0.02 for w in ('M', 'R', 'CM', 'CR')),
                    'G3_power_T2_R': W['R']['T2'] >= 0.80,
                    'G4_alarm_T2': all(W[w]['T2'] <= 0.02 for w in ('M', 'CM'))}
    out['passed'] = all(out['gates'].values())
    print(out['gates'], out['passed'])
    fn = 'out/gate_pilot.json' if reps else 'out/gate_result.json'
    json.dump(out, open(fn, 'w'), indent=1)
