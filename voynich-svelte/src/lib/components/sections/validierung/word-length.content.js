export const WORD_LENGTH_CONTENT = {
  title: 'Wortlängenverteilung',
  tabs: {
    dist: 'Kennzahlen',
    window: 'Fensterkonzentration',
    hist: 'Histogramm',
    binom: 'Binomialfit',
  },
  intro:
    'Skaleninvariant gemessen streuen die Voynich-Wortlängen wie hebräische und aramäische Referenzen; die Naibbe-Chiffre mit lateinischem Klartext liegt knapp darunter. Die Wortlänge trennt die Modelle nicht. <a href="/validierung?check=model-comparison">Modellvergleich</a>',
  corpusNote:
    'Voynich: 226 lokale Stolfi-Transkriptionen (224 Folios), H-, C- und F-Layer. Die Referenz- und Kontrollkorpora stehen unten unter den Quellen.',
  headline: [
    { value: '0,347', label: 'CV Voynich H-Layer (EVA)' },
    { value: '0,331', label: 'CV Mischna' },
    { value: '0,326 / 0,363', label: 'CV WLC Hebr. / Aram.' },
    { value: '79,69 %', label: '4–8-Fenster (Voynich)' },
  ],
  corpora: {
    voynich: 'Voynich',
    wlc: 'WLC (Hebr./Aram.)',
    mishnah: 'Mischna',
    medieval: 'Mischne Tora',
    targum: 'Targum Onkelos',
    arabic: 'Arabisch (arab./hebr. Schrift)',
    control: 'Kontrollen (Ital./Lat./Hawaii./Griech./Naibbe)',
  },
  cvChart: {
    axis: 'Variationskoeffizient CV (sd / Mittel)',
    aria: 'Variationskoeffizient der Wortlänge je Korpus: Voynich liegt bei den hebräischen und aramäischen Referenzen, Arabisch etwas darüber, die natürlichsprachigen Kontrollen deutlich darüber; die Naibbe-Chiffre liegt knapp darunter',
  },
  histChart: {
    xLabel: 'Länge',
    yLabel: 'Anteil der Tokens',
    aria: 'Wortlängenverteilung je Korpus als Linien: Voynich in hebräischen Buchstaben neben Mischna, WLC und Mischne Tora; Voynich-EVA neben dem Naibbe-Chiffretext',
  },
  distStats: {
    title: 'Kennzahlen (Token-Ebene)',
    columns: ['Verteilung', 'n', 'Mittel', 'sd', 'CV', 'QCD', 'Schiefe', 'ExKurt', 'H (bit)'],
    note: 'Der CV trennt natürliche Sprachen voneinander, weist Voynich aber nicht als Ausreißer aus: EVA und hebräische Buchstaben liegen im Band von Mischna und WLC. Die Naibbe-Chiffre ist ebenso schmal, der CV schließt also keine Chiffre aus.',
  },
  windowConcentration: {
    title: 'Konzentration bei gleicher Fensterbreite',
    columns: ['Verteilung', 'bestes 3er-Fenster', 'bestes 5er-Fenster'],
    note: 'Das Fenster 4–8 EVA-Glyphen fasst 79,69 % der Tokens, weniger als das beste gleich breite Fenster in jeder semitischen Referenz (hebräisch, aramäisch und arabisch, mindestens 87,96 %).',
  },
  histogram: {
    title: 'Längenhistogramm (Anteil der Tokens in %)',
    firstColumn: 'Länge',
    note: 'Im Konsonantenskelett liegt der Modus beider Verteilungen bei 4 Buchstaben (Voynich 28,91 % · Mischna 29,37 %); die mittelalterliche Mischne Tora folgt demselben Profil (27,55 %). Auf EVA-Ebene trifft der Naibbe-Chiffretext das Profil des Manuskripts nahezu deckungsgleich (Modus 5 Glyphen: 27,14 % gegen 25,27 %).',
  },
  binomialFit: {
    title: 'Verschobener Binomialfit (Totalvariationsabstand)',
    columns: ['Verteilung', 'Fit', 'TVD'],
    note: 'Die oft zitierte Binomialnähe der Voynich-Wortlängen ist kein Unterscheidungsmerkmal: die semitischen Referenzen lassen sich ebenso gut oder besser durch eine Binomialverteilung beschreiben.',
  },
  remaining: {
    title: 'Restbefunde',
    items: [
      'Im Konsonantenskelett sind Voynich-Wörter im Mittel 0,54 Buchstaben (≈13 %) kürzer als mischnische.',
      '3,64 % der Tokens sind einbuchstabig, gegen 0,05 % (Mischna) und 0,00 % (WLC): eine Frage der Wortabtrennung, nicht der Längenverteilung; ohne Klärung der Spatienfrage nicht entscheidbar.',
    ],
  },
  methodNote:
    'Voynich: EVA-Tokens des H-Layers (99,73 %, ohne Klammer- und Unsicherheitsmarker); Konsonantenskelett über die Zeichenzuordnung des archivierten Modells. Referenzen ohne Niqqud, Kantillation, Harakat und Akzente, Abkürzungen ausgeschlossen; im Judäo-Arabischen ist der Geresch ein Diakritikum und wird nur entfernt. Naibbe-Chiffretext als EVA-Tokens. Der Quartilsdispersionskoeffizient ist bei kurzen ganzzahligen Längen zu grob und zählt nicht.',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Referenzkorpora (per Skript) und Voynich-Transkription sind nicht enthalten.',
    sourcesTitle: 'Referenzkorpora',
  },
};
