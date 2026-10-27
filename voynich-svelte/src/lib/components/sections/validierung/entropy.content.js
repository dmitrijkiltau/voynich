export const ENTROPY_CONTENT = {
  title: 'Konditionalentropie H2 (OP3-Audit)',
  intro:
    'OP3 prüft, ob die niedrige Konditionalentropie zweiter Ordnung (H2) des Voynich-Textes durch Niqqud-Vokalisierung allein erklärbar ist. Gegen den echten WLC-Referenztext gemessen (25 Bücher, Hebräisch + Aramäisch getrennt) zeigt sich: Vokalisierung senkt H2 spürbar, aber nicht so weit wie im Manuskript — ein Abstand von rund 1,2 bit bleibt bestehen. Der projekteigene, grammatikinformierte Generator (<code>/api/gibberish/protocol</code>) trifft die Unigrammentropie (H1) gut, verfehlt die Konditionalentropie (H2) aber stabil um rund 0,33 bit. Auch die erweiterten Vergleichskorpora — mittelalterliches Hebräisch, Aramäisch, Arabisch in zwei Schriften, Mittellatein und Hawaiisch — bleiben sämtlich über der Voynich-H2; darunter liegt nur der Chiffretext der Naibbe-Chiffre. Details siehe <a href="/validierung?check=open-problems">Offene Probleme</a>.',
  headline: [
    { value: '2,122 bit', label: 'Voynich H-Layer H2' },
    { value: '3,338 bit', label: 'WLC Hebr. vokalisiert (Niqqud) H2' },
    { value: '3,896 bit', label: 'WLC Hebr. unvokalisiert H2' },
    { value: '+0,33 bit', label: 'Generator-Abstand zum Manuskript' },
  ],
  chart: {
    axis: 'Entropie (bit)',
    aria: 'H1 und H2 je Korpus: Voynich-H2 liegt deutlich unter allen semitischen Referenzen und unter allen natürlichsprachigen Kontrollen; nur die Naibbe-Chiffre liegt darunter',
    corpora: {
      voynich: 'Voynich',
      wlc: 'WLC (Hebr./Aram.)',
      medieval: 'Mischne Tora',
      targum: 'Targum Onkelos',
      arabic: 'Arabisch (arab./hebr. Schrift)',
      control: 'Kontrollen (Generator, Lat., Hawaii., Naibbe)',
    },
    measures: { h1: 'H1 (Unigramm)', h2: 'H2 (konditional)' },
  },
  stats: {
    title: 'Kennzahlen',
    columns: ['Korpus', 'H1 (bit)', 'H2 (bit)'],
    note: 'Niqqud-Vokalisierung senkt H2 im Referenzkorpus um 0,56 bit (3,896 → 3,338). Voynichese liegt mit 2,122 bit auch unterhalb des vokalisierten Referenzwerts (Abstand 1,22 bit) — Vokalmarkierung erklärt die niedrige H2-Entropie des Voynich-Textes damit nicht hinreichend. Der Generator, der die Grammatikregeln R1–R59 (aktuell ~15 % maschinenlesbar abgebildet, siehe OP5) informell nachbildet, reproduziert diesen Abstand nicht: seine H2 liegt stabil (3 Seeds, Spread 0,007 bit) rund 0,33 bit über der Manuskript-H2. Die erweiterten Korpora ändern daran nichts: Targum Onkelos zeigt denselben Vokalisierungseffekt wie die WLC (3,779 → 3,165 bit) und bleibt 1,04 bit über dem Manuskript; Mischne Tora, Arabisch in arabischer wie hebräischer Schrift und Mittellatein liegen zwischen 3,15 und 3,90 bit. Am nächsten kommt Hawaiisch mit kleinem Lautinventar und strikt offenen Silben (2,573 bit, Abstand 0,45 bit). Unterboten wird die Voynich-H2 nur vom Naibbe-Chiffretext (2,001 bit): Ein verbos-homophones Chiffrierverfahren mit lateinischem Klartext erzeugt die niedrige Konditionalentropie ohne Weiteres. Die Kennzahl spricht damit eher für einen systematischen Kodierungsschritt als für eine bestimmte Klartextsprache.',
  },
  methodNote:
    'Methode: Konditionalentropie H(cᵢ|cᵢ₋₁), ausschließlich wortintern (Bigramme kreuzen keine Wortgrenze). WLC über OSIS-XML je <w>-Element, Sprache über das morph-Attribut getrennt. „Vokalisiert“ bezeichnet hier Konsonanten + echte Vokalpunkte (Niqqud), Kantillationsakzente (Teamim) sind ausgeschlossen — die volle Variante (inkl. Kantillation) liefert einen sichtbar kleineren Vokalisierungseffekt (0,21 statt 0,56 bit, Details im Toolkit-README). Erweiterte Korpora: Targum Onkelos liegt vokalisiert vor (nur echte Vokalpunkte gezählt), Mischne Tora nur unvokalisiert; Arabisch ohne Harakat, im Judäo-Arabischen der Geresch als Diakritikum entfernt. Lateinschriftliche Texte über Kleinbuchstaben, Naibbe-Chiffretext über dieselben EVA-Zeichen wie das Manuskript.',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Enthält Download- und Analyseskripte (op3_entropy_test.py, fetch_wlc.py, fetch_extra.py, reference_texts.py, stolfi.py), README und Lizenzhinweise. Kein Python-Paket außer der Standardbibliothek nötig; die Referenzkorpora selbst sind nicht enthalten (Download per Skript, siehe README).',
    sourcesTitle: 'Referenzkorpora',
  },
};
