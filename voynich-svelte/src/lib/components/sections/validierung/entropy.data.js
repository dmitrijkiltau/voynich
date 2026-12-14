// Audit OP3 (v9.9.5) — Konditionalentropie H2 gegen selbst geladenen WLC-
// Referenztext (25 Bücher, OSIS-XML, entropy_validation-Toolkit), statt
// gegen zitierte Zahlen; erweitert um Mischne Tora, Targum Onkelos, Arabisch
// (arabische und hebräische Schrift), Mittellatein, Hawaiisch, Griechisch
// (Dioskurides, ohne Akzente) und die Naibbe-Chiffre als konkurrierendes Chiffre-Modell (fetch_extra.py /
// reference_texts.py). Die Zeile „Naibbe — hebräischer Klartext" stammt aus dem
// vorregistrierten Chiffre-Test vom 28.10.2026 (Mittel über 10 Seeds, siehe
// model-comparison.data.js).
// alphabet = Zahl verschiedener Zeichen (alphabet_size aus h1_h2(); Voynich-H-Layer
// über die Folio-JSONs gezählt). Werte vom 28.10.2026, H1/H2 dabei unverändert
// reproduziert; für die hebräische Naibbe-Zeile nicht gespeichert („–“). Statische Messergebnisse einer externen Analyse
// (op3_entropy_test.py, lokale Stolfi-Transkription + WLC-Referenzkorpus,
// Generator-Abfrage gegen /api/gibberish/protocol); nicht aus LEXICON/STATS
// ableitbar, daher als Datenkonstanten hinterlegt. Quellcode und Rohdaten:
// siehe Download-Link in EntropySection.svelte.

export const ENTROPY_STATS = [
  { label: { de: 'Voynich H-Layer: EVA (wortintern)', en: 'Voynich H layer: EVA (word-internal)' }, alphabet: 22, h1: 3.860, h2: 2.122, highlight: 'voynich', corpus: 'voynich' },
  { label: { de: 'WLC Hebräisch: vokalisiert (Niqqud, ohne Kantillation)', en: 'WLC Hebrew: vocalized (niqqud, no cantillation)' }, alphabet: 46, h1: 4.833, h2: 3.338, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'WLC Hebräisch: unvokalisiert', en: 'WLC Hebrew: unvocalized' }, alphabet: 27, h1: 4.232, h2: 3.896, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'WLC Aramäisch: vokalisiert (Niqqud)', en: 'WLC Aramaic: vocalized (niqqud)' }, alphabet: 42, h1: 4.757, h2: 3.150, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'WLC Aramäisch: unvokalisiert', en: 'WLC Aramaic: unvocalized' }, alphabet: 26, h1: 4.242, h2: 3.647, highlight: 'ref', corpus: 'wlc' },
  { label: { de: 'Mischne Tora: unvokalisiert', en: 'Mishneh Torah: unvocalized' }, alphabet: 27, h1: 4.273, h2: 3.896, highlight: 'ref', corpus: 'medieval' },
  { label: { de: 'Targum Onkelos: vokalisiert (Niqqud, jemenitischer Taj)', en: 'Targum Onkelos: vocalized (niqqud, Yemenite Taj)' }, alphabet: 42, h1: 4.649, h2: 3.165, highlight: 'ref', corpus: 'targum' },
  { label: { de: 'Targum Onkelos: unvokalisiert', en: 'Targum Onkelos: unvocalized' }, alphabet: 27, h1: 4.187, h2: 3.779, highlight: 'ref', corpus: 'targum' },
  { label: { de: 'Judäo-Arabisch: Führer der Unschlüssigen (hebr. Schrift)', en: 'Judeo-Arabic: Guide for the Perplexed (Hebrew script)' }, alphabet: 27, h1: 4.195, h2: 3.783, highlight: 'ref', corpus: 'arabic' },
  { label: { de: 'Arabisch: Ibn al-Baiṭār, al-Ǧāmiʿ (unvokalisiert)', en: 'Arabic: Ibn al-Bayṭār, al-Ǧāmiʿ (unvocalized)' }, alphabet: 36, h1: 4.507, h2: 3.839, highlight: 'ref', corpus: 'arabic' },
  { label: { de: 'Pseudowort-Generator (Ø 3 Seeds)', en: 'Pseudo-word generator (mean of 3 seeds)' }, alphabet: 18, h1: 3.811, h2: 2.451, highlight: 'control', corpus: 'control', generator: true },
  { label: { de: 'Kontrolle Mittellatein: Macer Floridus (Vers)', en: 'Control, Medieval Latin: Macer Floridus (verse)' }, alphabet: 26, h1: 4.066, h2: 3.150, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Mittellatein: Gesta Romanorum (Prosa)', en: 'Control, Medieval Latin: Gesta Romanorum (prose)' }, alphabet: 26, h1: 4.020, h2: 3.160, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Hawaiisch: Bibel 1868', en: 'Control, Hawaiian: Bible 1868' }, alphabet: 21, h1: 3.355, h2: 2.573, highlight: 'control', corpus: 'control' },
  { label: { de: 'Kontrolle Griechisch: Dioskurides, De materia medica (ohne Akzente)', en: 'Control, Greek: Dioscorides, De materia medica (no accents)' }, alphabet: 25, h1: 4.173, h2: 3.266, highlight: 'control', corpus: 'control' },
  { label: { de: 'Naibbe-Chiffretext (Greshko 2025): lateinischer Klartext (Plinius), EVA', en: 'Naibbe ciphertext (Greshko 2025): Latin plaintext (Pliny), EVA' }, alphabet: 20, h1: 3.868, h2: 2.001, highlight: 'cipher', corpus: 'cipher' },
  { label: { de: 'Chiffre-Modell Naibbe: hebräischer Klartext (Mischna), eigene Kodierung, EVA, Ø 10 Seeds', en: 'Naibbe cipher model: Hebrew plaintext (Mishnah), own encoding, EVA, mean of 10 seeds' }, alphabet: null, h1: 3.866, h2: 2.030, highlight: 'cipher', corpus: 'cipher' },
];

/** Reference corpora of this check (corpora.data.js). @type {import('./corpora.data.js').CorpusKey[]} */
export const SOURCE_KEYS = ['wlc', 'mishnehTorah', 'onkelos', 'guide', 'ibnBaytar', 'macerGesta', 'hawaiian', 'dioscorides', 'naibbe'];
