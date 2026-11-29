export const SLOT_GRAMMAR_CONTENT = {
  title: 'Slot-Grammatik-Positionsbindung (OP2-Audit)',
  tabs: {
    glyph: 'Glyphebene',
    word: 'Wortebene',
    restr: 'Restriktivität',
  },
  intro:
    'Sind EVA-Glyphen an Wortpositionen gebunden (Slot-Grammatik nach Tiltman und Stolfi)? Auf Wortebene stärker als in hebräischen Referenzen, und die Affixe des archivierten Lesemodells erklären wenig davon. Auf Wurzelebene ist der Befund offen. <a href="/validierung?check=open-problems">OP2</a>',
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
    note: 'Fett: q, aiin, e und ii stehen nur in einem Slot. Gezeigt sind die zehn Glyphen mit der stärksten Positionsbindung (KL), gezählt in Tokens ab drei Glyphen.',
  },
  miStrata: {
    title: 'Wortebene: MI längen-stratifiziert',
    columns: ['Länge', 'Voyn. voll', 'Voyn. Wz.', 'Misch. voll', 'Misch. Wz.', 'WLC voll', 'WLC Wz.'],
    note: 'Ein Affix wird nur abgetrennt, wenn der Rest selbst als Wort belegt ist. Faktor Voynich/Mischna: Vollwort 2,43×, Wurzel 1,86×; Voynich/WLC: 2,51× und 2,33×. Mischna und WLC verhalten sich praktisch gleich.',
  },
  restrictiveness: {
    title: 'Formales Slot-Modell: Restriktivität',
    columns: ['Ebene', 'n', 'Cov %', 'Restr %', 'Cov/Restr'],
    note: 'Restriktivität: Anteil zufälliger Umstellungen, die das Slot-Modell zulässt; niedrig heißt streng. Auf Wortebene bestätigt sie die Transinformation, auf Wurzelebene nicht: Bei kurzen Zeichenketten verbietet das Modell kaum noch etwas.',
  },
  methodNote:
    'Glyph: Einheit der Zeichentabelle des archivierten Lesemodells (längste Übereinstimmung zuerst). Positionsklassen nur bei Tokens ab drei Glyphen (H-Layer, 27.493 Tokens, 99,9 % segmentierbar, H(Position) = 1,450 bit). Slot-Modell: SLOT(g) ⊆ {INI, MED, FIN}, Lizenzschwelle 1 % der Vorkommen. Wurzeln durch denselben lexikalisch konditionierten Strip auf Voynich, WLC und Mischna; am WLC gegen die morphologische Annotation geprüft (0,294 gegen 0,346 bit, brauchbar, leicht konservativ).',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Referenzkorpora (per Skript) und Voynich-Transkription sind nicht enthalten.',
    sourcesTitle: 'Referenzkorpora',
  },
};
