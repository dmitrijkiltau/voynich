export const ENTROPY_CONTENT = {
  title: 'Konditionalentropie H2 (OP3-Audit)',
  intro:
    'H2 misst, wie stark ein Zeichen das nächste festlegt. Das Manuskript liegt unter jedem natürlichsprachigen Vergleichstext; so niedrig kommt nur eine verbose Chiffre (Naibbe). Das spricht für einen Kodierungsschritt, nicht für eine bestimmte Sprache. <a href="/validierung?check=open-problems">OP3</a>',
  headline: [
    { value: '2,122 bit', label: 'Voynich H-Layer H2' },
    { value: '3,338 bit', label: 'WLC Hebr. vokalisiert (Niqqud) H2' },
    { value: '3,896 bit', label: 'WLC Hebr. unvokalisiert H2' },
    { value: '2,00–2,03 bit', label: 'Naibbe-Chiffre H2, lat. und hebr. Klartext' },
  ],
  chart: {
    axis: 'Entropie (bit)',
    aria: 'H1 und H2 je Korpus: Voynich-H2 liegt deutlich unter allen semitischen Referenzen und unter allen natürlichsprachigen Kontrollen; nur das Chiffre-Modell Naibbe liegt darunter, mit lateinischem wie mit hebräischem Klartext',
    corpora: {
      voynich: 'Voynich',
      wlc: 'WLC (Hebr./Aram.)',
      medieval: 'Mischne Tora',
      targum: 'Targum Onkelos',
      arabic: 'Arabisch (arab./hebr. Schrift)',
      cipher: 'Chiffre-Modell (Naibbe)',
      control: 'Kontrollen (Generator, Lat., Hawaii., Griech.)',
    },
    measures: { h1: 'H1 (Unigramm)', h2: 'H2 (konditional)' },
  },
  stats: {
    title: 'Kennzahlen',
    columns: ['Korpus', 'Alphabet', 'H1 (bit)', 'H2 (bit)'],
    note: 'H1 und H2 sind nur mit der Alphabetgröße vergleichbar: Unter den natürlichen Sprachen kommt Hawaiisch mit 21 Zeichen am nächsten (Voynich 22, vokalisiertes Hebräisch 46). Vokalisierung senkt H2, erklärt den Abstand aber nicht.',
  },
  methodNote:
    'H(cᵢ|cᵢ₋₁), nur wortintern. „Vokalisiert“: Konsonanten mit Vokalpunkten, ohne Kantillation (mit ihr ist der Effekt kleiner: 0,21 statt 0,56 bit). Targum Onkelos vokalisiert, Mischne Tora unvokalisiert; Arabisch ohne Harakat, Judäo-Arabisch ohne diakritischen Geresch. Latein in Kleinbuchstaben, Griechisch ohne Akzente und Hauchzeichen, Naibbe-Chiffretext in EVA-Zeichen.',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Skripte, README und Lizenzhinweise; nur die Python-Standardbibliothek. Referenzkorpora (per Skript) und Voynich-Transkription sind nicht enthalten.',
    sourcesTitle: 'Referenzkorpora',
  },
};
