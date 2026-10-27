export const WORD_LENGTH_CONTENT = {
  title: 'Wortlängenverteilung (OP1-Audit)',
  tabs: {
    dist: 'Kennzahlen',
    window: 'Fensterkonzentration',
    hist: 'Histogramm',
    binom: 'Binomialfit',
    affix: 'Affigierung',
  },
  intro:
    'OP1 behauptete eine rigide, zu schmale Wortlängenverteilung für freie semitische Morphologie. Skaleninvariant gegen echte semitische Referenzen gemessen (Mischna, Westminster Leningrad Codex) trifft das nicht zu: das Voynich-Korpus ist gleich weit oder weiter gestreut als die Referenzen, nicht enger. Der Befund entlastet OP1 — Details siehe <a href="/validierung?check=open-problems">Offene Probleme</a>.',
  corpusNote:
    '226 lokale Stolfi-Transkriptionen (224 Folios), H-/C-/F-Layer, gegen 62 Traktate der Kern-Mischna (Sefaria-Export), WLC (hebräisch/aramäisch getrennt), italienische (Dante, Boccaccio) und lateinische Kontrolltexte (Vergil, Caesar).',
  headline: [
    { value: '0,347', label: 'CV Voynich H-Layer (EVA)' },
    { value: '0,331', label: 'CV Mischna' },
    { value: '0,326 / 0,363', label: 'CV WLC Hebr. / Aram.' },
    { value: '79,69 %', label: '4–8-Fenster (Voynich)' },
  ],
  corpora: { voynich: 'Voynich', wlc: 'WLC (Hebr./Aram.)', mishnah: 'Mischna', control: 'Kontrollen (Ital./Lat.)' },
  cvChart: {
    axis: 'Variationskoeffizient CV (sd / Mittel)',
    aria: 'Variationskoeffizient der Wortlänge je Korpus: Voynich liegt bei den semitischen Referenzen, nicht bei den Kontrollen',
  },
  histChart: {
    xLabel: 'Länge',
    yLabel: 'Anteil der Tokens',
    aria: 'Wortlängenverteilung je Korpus als Linien, Voynich in hebräischen Buchstaben neben Mischna und WLC',
  },
  distStats: {
    title: 'Kennzahlen (Token-Ebene)',
    columns: ['Verteilung', 'n', 'Mittel', 'sd', 'CV', 'QCD', 'Schiefe', 'ExKurt', 'H (bit)'],
    note: 'Der Variationskoeffizient (CV) des Voynich-Korpus liegt oberhalb des mischnischen und biblisch-hebräischen, unterhalb des aramäischen und klar unterhalb der italienischen und lateinischen Kontrollwerte — die Kennzahl trennt also erkennbar zwischen Sprachen, ohne das Voynich-Korpus als Ausreißer auszuweisen. Der Quartilsdispersionskoeffizient (QCD) ist bei den kurzen, ganzzahligen Wortlängen zu grob, um zwischen den Verteilungen zu trennen (Voynich EVA 0,200 gegen WLC-Token 0,250, bei identischer absoluter IQR-Breite von 2), und wird deshalb nicht als tragende Kennzahl geführt.',
  },
  windowConcentration: {
    title: 'Konzentration bei gleicher Fensterbreite',
    columns: ['Verteilung', 'bestes 3er-Fenster', 'bestes 5er-Fenster'],
    note: 'Das in OP1 genannte Fenster 4–8 EVA-Glyphen fasst 79,69 % der Tokens — weniger als jedes gleich breite Fenster in allen drei semitischen Referenzen.',
  },
  histogram: {
    title: 'Längenhistogramm (Anteil der Tokens in %)',
    firstColumn: 'Länge',
    note: 'Im Konsonantenskelett liegt der Modus beider Verteilungen bei 4 Buchstaben (Voynich 28,91 % · Mischna 29,37 %).',
  },
  binomialFit: {
    title: 'Verschobener Binomialfit (Totalvariationsabstand)',
    columns: ['Verteilung', 'Fit', 'TVD'],
    note: 'Die oft zitierte Binomialnähe der Voynich-Wortlängen ist kein Unterscheidungsmerkmal: die semitischen Referenzen lassen sich ebenso gut oder besser durch eine Binomialverteilung beschreiben.',
  },
  affixDepth: {
    title: 'Affigierungstiefe (Proklitika je Wort)',
    firstColumn: '',
    note: 'Voynich-Werte sind eine Obergrenze (maximal gegriffene R41-Kette, Rest muss korpusbelegtes Token sein); für die Mischna liegt keine morphologische Annotation vor.',
  },
  remaining: {
    title: 'Verbleibende Restbefunde (nicht Teil von OP1)',
    items: [
      'Im Konsonantenskelett sind Voynich-Wörter im Mittel 0,54 Buchstaben (≈13 %) kürzer als mischnische.',
      '3,64 % der Tokens sind einbuchstabig, gegen 0,05 % (Mischna) und 0,00 % (WLC) — eine Frage der Wortabtrennung, nicht der Längenverteilung; ohne Klärung der Spatienfrage nicht entscheidbar.',
    ],
  },
  methodNote:
    'Methode: EVA-Tokens über stolfi.tokenize() (99,73 % der H-Layer-Tokens, Klammerartefakte/Unsicherheitsmarker ausgeschlossen), Umrechnung ins Konsonantenskelett über das projekteigene Mapping und Positionsregel R2. Mischna bereinigt um HTML-Seitenmarker, lateinschriftliche Zeilen, Bibelstellen-Klammerverweise und Geresch/Gerschajim-Abkürzungen. WLC über OSIS-XML je `<w>`-Element, Niqqud/Teamim entfernt, Proklitikazahl aus dem morph-Attribut.',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Enthält die Download- und Analyseskripte (op1_length_test.py, stolfi.py, fetch_*.py), README und Lizenzhinweise. Kein Python-Paket außer der Standardbibliothek nötig; die Referenzkorpora selbst sind nicht enthalten (Download per Skript, siehe README).',
    sourcesTitle: 'Referenzkorpora',
  },
};
