export const ENTROPY_CONTENT = {
  title: 'Konditionalentropie H2 (OP3-Audit)',
  intro:
    'Die Konditionalentropie zweiter Ordnung (H2) misst, wie stark ein Zeichen das nächste festlegt. Das Manuskript liegt mit 2,122 bit unter jedem natürlichsprachigen Vergleichstext (Hebräisch, Aramäisch, Arabisch in zwei Schriften, Mittellatein, Hawaiisch, Griechisch), auch unter vokalisiertem Hebräisch (Abstand rund 1,2 bit). Diesen Wert erreicht nur eine verbose Chiffre: Der Naibbe-Chiffretext liegt mit lateinischem wie mit hebräischem Klartext bei 2,00–2,03 bit. Die niedrige H2 spricht damit für einen Kodierungsschritt, nicht für eine bestimmte Sprache. Die projekteigene Zeichenzuordnung erklärt sie nicht: Hebräischer und aramäischer Text, damit ins EVA übertragen, bleibt bei 2,87–3,46 bit. Details siehe <a href="/validierung?check=model-comparison">Modellvergleich</a> und <a href="/validierung?check=open-problems">Offene Probleme</a> (OP3, OP17).',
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
    note: 'Niqqud-Vokalisierung senkt H2 im Referenzkorpus um 0,56 bit (3,896 → 3,338). Voynichese liegt mit 2,122 bit auch unterhalb des vokalisierten Referenzwerts (Abstand 1,22 bit); Vokalmarkierung erklärt die niedrige H2-Entropie des Voynich-Textes damit nicht hinreichend. Der Generator, der die Grammatikregeln R1–R59 (aktuell ~15 % maschinenlesbar abgebildet, siehe OP5) informell nachbildet, reproduziert diesen Abstand nicht: seine H2 liegt stabil (3 Seeds, Spread 0,007 bit) rund 0,33 bit über der Manuskript-H2. Die erweiterten Korpora ändern daran nichts: Targum Onkelos zeigt denselben Vokalisierungseffekt wie die WLC (3,779 → 3,165 bit) und bleibt 1,04 bit über dem Manuskript; Mischne Tora, Arabisch in arabischer wie hebräischer Schrift, Mittellatein und Griechisch (Dioskurides, 3,266 bit) liegen zwischen 3,15 und 3,90 bit. Am nächsten kommt Hawaiisch mit kleinem Lautinventar und strikt offenen Silben (2,573 bit, Abstand 0,45 bit). Ein Teil davon ist ein Alphabeteffekt: Mit 21 Zeichen liegt Hawaiisch nahe am Voynich-H-Layer (22), während vokalisiertes Hebräisch 46 Zeichen zählt. H1 und H2 sind deshalb nur zusammen mit der Alphabetgröße vergleichbar. Unterboten wird die Voynich-H2 nur vom Chiffre-Modell Naibbe: mit lateinischem Klartext 2,001 bit, mit hebräischem (Mischna, gleiche Chiffre, Buchstaben nach Häufigkeitsrang zugeordnet) 2,030 bit. Ein verbos-homophones Chiffrierverfahren erzeugt die niedrige Konditionalentropie mit jeder geprüften Klartextsprache; die Kennzahl spricht für einen Kodierungsschritt, nicht für eine bestimmte Sprache. Über die projekteigene Zeichenzuordnung kodiert, erreicht hebräischer und aramäischer Text dagegen nur 2,87–3,46 bit (22 Varianten der offenen Tabellenentscheidungen).',
  },
  methodNote:
    'Methode: Konditionalentropie H(cᵢ|cᵢ₋₁), ausschließlich wortintern (Bigramme kreuzen keine Wortgrenze). WLC über OSIS-XML je <w>-Element, Sprache über das morph-Attribut getrennt. „Vokalisiert“ bezeichnet hier Konsonanten + echte Vokalpunkte (Niqqud), Kantillationsakzente (Teamim) sind ausgeschlossen; die volle Variante (inkl. Kantillation) liefert einen sichtbar kleineren Vokalisierungseffekt (0,21 statt 0,56 bit, Details im Toolkit-README). Erweiterte Korpora: Targum Onkelos liegt vokalisiert vor (nur echte Vokalpunkte gezählt), Mischne Tora nur unvokalisiert; Arabisch ohne Harakat, im Judäo-Arabischen der Geresch als Diakritikum entfernt. Lateinschriftliche Texte über Kleinbuchstaben, Griechisch ohne Akzente und Hauchzeichen (25 Zeichen, Schluss-Sigma eigenes Zeichen wie die hebräischen Finalformen), Naibbe-Chiffretext über dieselben EVA-Zeichen wie das Manuskript.',
  reproduction: {
    title: 'Reproduktion & Quellen',
    downloadLabel: 'Toolkit herunterladen (.zip)',
    downloadNote: 'Enthält Download- und Analyseskripte (op3_entropy_test.py, fetch_wlc.py, fetch_extra.py, reference_texts.py, stolfi.py), README und Lizenzhinweise. Kein Python-Paket außer der Standardbibliothek nötig; die Referenzkorpora (Download per Skript) und die Voynich-Transkription (voynich_layers_*.tsv) sind nicht enthalten, siehe README.',
    sourcesTitle: 'Referenzkorpora',
  },
};
