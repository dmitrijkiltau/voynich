export const SLOT_GRAMMAR_CONTENT = {
  title: 'Slot-Grammatik-Positionsbindung (OP2-Audit)',
  tabs: {
    glyph: 'Glyphebene',
    word: 'Wortebene',
    restr: 'Restriktivität',
  },
  intro:
    'OP2 fragt, ob bestimmte EVA-Glyphen statistisch an feste Wortpositionen gebunden sind (Tiltman/Stolfi-Slot-Grammatik) und ob das durch die dokumentierte Präfix-/Suffix-Morphologie (R41) hinreichend erklärt wird. Auf Glyphebene sind 49 % der Positionsentropie aus der Glyph-Identität vorhersagbar; auf Wortebene liegt die Bindung 2,4- bis 2,5-fach über zwei unabhängigen hebräischen Referenzen: Mischna-Hebräisch (die Sprache, die das hebräische Lesemodell annimmt) und Biblisches Hebräisch (WLC). Nach lexikalisch konditioniertem Strip der bestätigten Affixe bleibt auf Wortebene nur rund 13 % der Bindung erklärt. Auf Wurzelebene ist der Befund nicht entschieden: die beiden Maße widersprechen sich. Details siehe <a href="/validierung?check=open-problems">Offene Probleme</a>.',
  headline: [
    { value: '0,713 bit', label: 'I(Glyph;Position), Glyphebene' },
    { value: '2,4–2,5×', label: 'Faktor Voynich/Referenz, Wortebene' },
    { value: '41,7 %', label: 'Restriktivität Volltoken (Mischna 68,6 %)' },
    { value: 'offen', label: 'Wurzelebene: MI und Restriktivität widersprüchlich' },
  ],
  positionChart: {
    positions: ['Wortanfang', 'Wortmitte', 'Wortende'],
    metaLabel: 'KL (bit)',
    aria: 'Positionsanteile der am stärksten gebundenen Glyphen an Wortanfang, -mitte und -ende',
  },
  miChart: {
    axis: 'I(Glyph;Position) in bit, Volltoken',
    aria: 'Positionsbindung je Wortlänge: Voynich deutlich über Mischna und WLC',
    corpora: { voynich: 'Voynich', mishnah: 'Mischna', wlc: 'WLC' },
  },
  glyphPositions: {
    title: 'Glyphebene: Positionsbindung',
    columns: ['Glyph', 'Gruppe', 'N', 'INI %', 'MED %', 'FIN %', 'KL (bit)'],
    note: 'I(Glyph;Position) = 0,713 bit bei H(Pos) = 1,450 bit (H-Layer, 27.493 Token mit ≥ 3 Glyphen, Mapping v9.9.7, longest-match-first, 99,9 % der Token segmentierbar). Vier Glyphen sind auf einen einzigen Slot festgelegt: q (INI), aiin (FIN), e (MED), ii (MED), hier fett markiert. Ausgewählt sind die zehn Glyphen mit der stärksten KL-Divergenz vom Positions-Marginal des Korpus; vollständige Tabelle im Toolkit (op2_step1.json).',
  },
  miStrata: {
    title: 'Wortebene: MI längen-stratifiziert',
    columns: ['Länge', 'Voyn. voll', 'Voyn. Wz.', 'Misch. voll', 'Misch. Wz.', 'WLC voll', 'WLC Wz.'],
    note: 'I(Glyph;Position) in bit, konditionierter Strip (ein Präfix/Suffix wird nur abgetrennt, wenn der Rest eigenständig als Korpustyp belegt ist; dieselbe Bedingung auf allen drei Seiten). Faktor Voynich/Mischna: Vollwort 2,43× · Wurzel 1,86×. Faktor Voynich/WLC: Vollwort 2,51× · Wurzel 2,33×. Mischna-Hebräisch verhält sich auf Wortebene praktisch wie Biblisches Hebräisch (0,323 gegen 0,312 bit). Die Erwartung, das vom Lesemodell angenommene Mischna-Hebräisch zeige eine höhere Eigenbindung und der Abstand schrumpfe, bestätigt sich nicht.',
  },
  restrictiveness: {
    title: 'Formales Slot-Modell: Restriktivität',
    columns: ['Ebene', 'n', 'Cov %', 'Restr %', 'Cov/Restr'],
    note: 'Restriktivität = Durchlassquote zufälliger Umstellungen desselben Glyph-Multisets im gelernten Modell SLOT(g) ⊆ {INI, MED, FIN} (Lizenzschwelle 1 % der Vorkommen); niedrig = die Grammatik verbietet viel. Auf Wortebene bestätigt dieses zweite, unabhängige Maß den MI-Befund (41,7 % gegen 68,6 % Mischna, dazu 70,3 % WLC). Auf Wurzelebene tut es das nicht mehr: 76,0 % gegen 73,5 %, praktisch gleich, Mischna sogar minimal restriktiver. Bei kurzen Strings verbietet der Constraint-Satz kaum noch etwas; das Maß trennt dort nicht mehr.',
  },
  methodNote:
    'Methode: Glyph = Einheit der projekteigenen Mapping-Tabelle (longest-match-first). Positionsklassen INI/MED/FIN nur für Token mit ≥ 3 Glyphen. Wurzelgewinnung durch lexikalisch konditionierten Strip, symmetrisch auf Voynich, WLC und Mischna angewendet (Mischna trägt keine morphologische Annotation, daher auf beiden Seiten derselbe Algorithmus statt Lexikon vs. Algorithmus wie beim ursprünglichen WLC-Vergleich). Am WLC ist der Algorithmus gegen die echte morphologische Annotation validiert: Wurzel-MI 0,294 bit konditioniert gegen 0,346 bit annotiert, ein brauchbarer, leicht konservativer Stellvertreter.',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Enthält alle Analyseskripte (op2_slots.py, op2_strip.py, op2_hebrew.py/op2_hebrew2.py, op2_fix.py, op2_mishnah.py, op2_model.py, op2_ch.py), Fetch-Skripte für beide Referenzkorpora, projekteigenen Korpuszugriff (stolfi.py) und das Strip-Inventar der Analyse (morphology.py), README und Lizenzhinweise. Kein Python-Paket außer der Standardbibliothek nötig; die Referenzkorpora (Download per Skript) und die Voynich-Transkription (voynich_layers_*.tsv) sind nicht enthalten, siehe README.',
    sourcesTitle: 'Referenzkorpora',
  },
};
