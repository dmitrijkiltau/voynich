"""Eingefrorene Parameter, Entscheidungsregeln und Vorhersage des Label-Randtests (Basis: API 9.25.1)."""
PARAMS = {
    'TOPN': 12, 'MINLEN': 4, 'ALPHA_REF': 0.5, 'ALPHA_OWN': 0.5, 'EM_ITERS': 300, 'CV_FOLDS': 10, 'CV_SEED': 'lr1',
    'ALPHA_TEST': 0.01, 'R_BOOT': 10000, 'BOOT_SEED': 20261211,
    'GATE': {
        'WORLDS': {'M': {'t': 'M'}, 'R': {'t': 'R', 'q': 0.7}, 'O': {'t': 'O', 'q': 0.7, 'kl': 0.10},
                   'CM': {'t': 'CM'}, 'CR': {'t': 'CR', 'q': 0.7},
                   'R5': {'t': 'R', 'q': 0.5, 'desc': True}, 'O6': {'t': 'O', 'q': 0.7, 'kl': 0.06, 'desc': True}},
        'OWN_CONC': 3.0, 'KAPPA_GRID': [0.0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8], 'KAPPA_DRAWS': 40,
        'CLUSTER_CONC': 30.0, 'REPS': {'M': 300, 'R': 300, 'O': 300, 'CM': 300, 'CR': 300, 'R5': 200, 'O6': 200}, 'R_BOOT': 1000, 'SEED': 7,
    },
}
RULES = {
    'daten': 'API 9.25.1 (frozen/snapshot.json, alle 227 transkribierten Folios). Token = Konsens-Wort der App (alle Token, auch unsichere). Locus = Zeile.',
    'labels': 'Labelmenge L: Loci mit class = label und genau einem Token (861 Loci). Das Wort ist Beobachtungseinheit; Cluster = Folio.',
    'referenz': 'Referenz P: Loci mit class = text, role = line und mindestens 4 Token. Anfang = erstes Token der Zeile, Ende = letztes Token, Mitte = innere Token. '
                'Strata A und B nach languageClass des Folios; Labels auf Folios ohne languageClass (Stratum N) werden gegen die Referenz aus allen Folios gelesen.',
    'slot_profil': 'Je Token die erste und die letzte Glyph-Einheit (Einheiten wie hapax_name_test.units); je Slot die 12 haeufigsten Einheiten der inneren Token aller Referenzzeilen als Klassen, '
                   'Rest = other (13 Klassen). Referenzverteilung je Stratum, Slot und Position (Anfang, Ende, Mitte) mit Zusatz 0,5 je Klasse.',
    'edge_modell': 'Randmodell: erste Einheit des Labels ~ erste Einheit der Zeilenanfangs-Token, letzte Einheit ~ letzte Einheit der Zeilenend-Token. Mittemodell: beide ~ innere Token.',
    'eigen_modell': 'Je Slot Mischung aus Anfang, Ende und Mitte (Gewichte per EM, 300 Schritte) gegen dieselbe Mischung plus eine freie Klassentabelle (Zusatz 0,5). '
                    'Anpassung auf den Trainingsfolios, Bewertung auf den Folios der Testgruppe (10 Gruppen, Folios nach SHA-256 geordnet und reihum verteilt).',
    'T1': 'G = Mittel je Label der log-Wahrscheinlichkeit des erweiterten Modells minus der Mischung, beide ausserhalb der Stichprobe (Summe ueber beide Slots). G > 0: Bootstrap ueber Folios '
          '(10.000 Ziehungen), einseitig, p <= 0,01.',
    'T2': 'Delta_E = Mittel je Label der log-Wahrscheinlichkeit des Randmodells minus des Mittemodells (Summe ueber beide Slots). Delta_E > 0: derselbe Bootstrap, einseitig, p <= 0,01. '
          'N: Delta_E < 0 mit p <= 0,01.',
    'ergebnis': {'M': 'T1 nein, T2 nein: Labels wie innere Woerter, weder Randprofil noch eigenes Profil',
                 'R': 'T1 nein, T2 ja: Labels sind mit dem Randprofil des Fliesstexts vereinbar, kein eigenes Profil darueber hinaus',
                 'ER': 'T1 ja, T2 ja: eigenes Label-Profil ueber der Mischung, und die Labels liegen naeher am Rand- als am Mittemodell',
                 'E0': 'T1 ja, T2 nein: eigenes Label-Profil, das nicht randartig ist'},
    'beschreibend': ['Mischungsgewichte je Slot (alle Labels)', 'Delta_E je Slot und je Stratum', 'Gegenprobe vertauschter Rand (erste ~ Zeilenende, letzte ~ Zeilenanfang)',
                     'Klassenbeitraege je Slot (Anteil Labels, Anteil Anfang, Ende, Mitte)', 'nur sichere Token', 'Wort-Typen einmal gezaehlt (erste Fundstelle je Wort)',
                     'Strata A, B und N einzeln', 'mehrteilige Label-Loci: erstes Token gegen Anfang, letztes gegen Ende, innere gegen Mitte',
                     'Cluster: Anteil des groessten Folios, wirksame Folio-Zahl'],
    'gate': 'Simulation auf der echten Folio-Struktur der Labels und den echten Referenzverteilungen, ohne echten Label-Wert. Welten: M (beide Slots ~ Mitte), R (erste ~ 70 % Anfang + 30 % Mitte, '
            'letzte ~ 70 % Ende + 30 % Mitte), O (R plus Anteil kappa aus einer eigenen Dirichlet(3 mal Mitte)-Tabelle, kappa so, dass die Kullback-Leibler-Distanz zur besten Mischung 0,10 Nat je Label ist), '
            'CM und CR (wie M und R, aber je Folio eine eigene Tabelle aus Dirichlet(30 mal Basis)). Nur beschreibend (Nachweisgrenze): R5 (Randanteil 50 %) und O6 (0,06 Nat). '
            'G1: Teststaerke T1 in O >= 80 %. G2: Falschalarm T1 in M, R, CM und CR je <= 2 %. G3: Teststaerke T2 in R >= 80 %. G4: Falschalarm T2 in M und CM je <= 2 %. Nicht bestanden: kein Lauf.',
}
PREDICTION = {'M': 0.20, 'R': 0.10, 'ER': 0.20, 'E0': 0.50, 'T1_ja': 0.70, 'T2_ja': 0.30,
              'bemerkung': 'teilweise informiert: ich kenne etwa 40 Label-Woerter aus den Befunden zu otoldy (f89r1, f89r2, f99r, f99v, f82v) und die Randanteile der Wortklasse o-t/k-dy im Fliesstext; '
                           'kein Wert von G, Delta_E oder einer Label-Verteilung ueber die Slot-Klassen wurde berechnet'}
