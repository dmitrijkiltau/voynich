"""Die eine Messung des Label-Randtests."""
import os, sys, json, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lr_params import PARAMS
from lr_core import *

h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def verify():
    d = json.load(open('frozen/design.json', encoding='utf-8'))
    s = open('frozen/design.json', encoding='utf-8').read()
    assert hashlib.sha256(s.encode('utf-8')).hexdigest() == open('frozen/design.sha256').read().strip(), 'design.json veraendert'
    for k, v in d['hashes'].items():
        p = 'frozen/' + k if k.endswith('.json') else k
        assert h(p) == v, 'Hash abweichend: ' + k
    assert d['params'] == json.loads(json.dumps(PARAMS)), 'Parameter abweichend'
    print('Design-Hash', open('frozen/design.sha256').read().strip(), 'Hashes ok')


def structure(snap, CL, R, cnt):
    L = labels(snap, CL); A = arrays(L, CL)
    sh = np.bincount(A['fol']) / len(A['fol'])
    return {'labels': len(L), 'folios': len(A['fnames']), 'strata': np.bincount(A['s'], minlength=3).tolist(),
            'groesstes_folio_anteil': float(sh.max()), 'wirksame_folios': float(1 / np.sum(sh ** 2)),
            'ref_token_je_stratum_pos_slot1': cnt[:, :, 0, :].sum(-1).astype(int).tolist(),
            'klassen_first': list(CL[0]), 'klassen_last': list(CL[1]), 'mehrteilig': len(labels(snap, CL, multi=True))}


def measure(snap, CL, R, cnt, L, M, nb=None, nbd=2000):
    rng = np.random.default_rng(PARAMS['BOOT_SEED'])
    A = arrays(L, CL); fo = folds(A['fnames'])
    nb = nb or PARAMS['R_BOOT']
    out = {'struktur': structure(snap, CL, R, cnt)}
    out['haupt'] = analyze(A, R, nb, rng, fold_of=fo)
    D = {}
    # Mischungsgewichte
    for sl, key in ((0, 'first'), (1, 'last')):
        c = counts(A['s'], A['x1' if sl == 0 else 'x2'], np.ones(len(A['s']), bool))
        wm, _ = fit(c, R[:, :, sl, :], False); we, e = fit(c, R[:, :, sl, :], True)
        D['gewichte_' + key] = {'mischung(init,final,mid)': wm.tolist(), 'erweitert(init,final,mid,eigen)': we.tolist(), 'eigen_tabelle': e.tolist()}
    # Delta_E je Slot, je Stratum, vertauschter Rand
    for sl, key in ((0, 'first'), (1, 'last')):
        D['deltaE_slot_' + key] = boot(edge_diff_slot(A, R, sl), A['fol'], len(A['fnames']), nbd, rng)
    D['deltaE_vertauscht'] = boot(edge_diff(A, R, swap=True), A['fol'], len(A['fnames']), nbd, rng)
    de = edge_diff(A, R)
    for si, sn in enumerate(STRATA):
        m = A['s'] == si
        if m.sum():
            D['deltaE_stratum_' + sn] = {'n': int(m.sum()), 'mittel': float(de[m].mean())}
    # Klassenbeitraege
    for sl, key in ((0, 'first'), (1, 'last')):
        x = A['x1' if sl == 0 else 'x2']
        D['klassen_' + key] = {'label_anteil': (np.bincount(x, minlength=NC) / len(x)).tolist(),
                               'ref_init': R[2, POS['init'], sl].tolist(), 'ref_final': R[2, POS['final'], sl].tolist(), 'ref_mid': R[2, POS['mid'], sl].tolist()}
    # nur sichere Token, Wort-Typen
    sub = [x for x in L if not x['unc']]
    A2 = arrays(sub, CL); D['nur_sichere'] = {'n': len(sub), **{k: v for k, v in analyze(A2, R, nbd, rng, fold_of=fo).items()}}
    seen, ty = set(), []
    for x in L:
        if x['words'][0] not in seen:
            seen.add(x['words'][0]); ty.append(x)
    A3 = arrays(ty, CL); D['wort_typen'] = {'n': len(ty), **analyze(A3, R, nbd, rng, fold_of=fo)}
    # mehrteilige Label-Loci
    first = [cls(x['words'][0], 0, CL) for x in M]; last = [cls(x['words'][-1], 1, CL) for x in M]; s_ = np.array([x['stratum'] for x in M])
    D['mehrteilig'] = {'n': len(M),
                       'erstes_token_init_gegen_mid': float(np.mean(np.log(R[s_, POS['init'], 0, first]) - np.log(R[s_, POS['mid'], 0, first]))),
                       'letztes_token_final_gegen_mid': float(np.mean(np.log(R[s_, POS['final'], 1, last]) - np.log(R[s_, POS['mid'], 1, last])))}
    inner = [(x['stratum'], w) for x in M for w in x['words'][1:-1]]
    if inner:
        si_ = np.array([a for a, _ in inner]); c1 = [cls(w, 0, CL) for _, w in inner]; c2 = [cls(w, 1, CL) for _, w in inner]
        D['mehrteilig']['innere_token_n'] = len(inner)
        D['mehrteilig']['innere_erste_init_gegen_mid'] = float(np.mean(np.log(R[si_, POS['init'], 0, c1]) - np.log(R[si_, POS['mid'], 0, c1])))
        D['mehrteilig']['innere_letzte_final_gegen_mid'] = float(np.mean(np.log(R[si_, POS['final'], 1, c2]) - np.log(R[si_, POS['mid'], 1, c2])))
    out['beschreibend'] = D
    return out


def report(out):
    h_ = out['haupt']
    print('T1', h_['T1'], 'G', h_['G']['est'], 'p', h_['G']['p_pos'], '| T2', h_['T2'], 'Delta_E', h_['DeltaE']['est'], 'p', h_['DeltaE']['p_pos'], '| N', h_['N'], '| Ergebnis', h_['result'])


def main():
    verify()
    snap = load(); CL = classes(snap); R, cnt = refs(snap, CL)
    if '--structure' in sys.argv:
        print(json.dumps(structure(snap, CL, R, cnt), ensure_ascii=False)); return
    gate = json.load(open('out/gate_result.json'))
    assert gate['passed'], 'Gate nicht bestanden: kein Lauf'
    if '--verify-only' in sys.argv:
        print('Gate bestanden, kein Lauf'); return
    assert not os.path.exists('out/result.json'), 'result.json existiert: die Messung wird nur einmal gemacht'
    out = measure(snap, CL, R, cnt, labels(snap, CL), labels(snap, CL, multi=True))
    json.dump(out, open('out/result.json', 'w'), indent=1, ensure_ascii=False)
    report(out)


if __name__ == '__main__':
    main()
