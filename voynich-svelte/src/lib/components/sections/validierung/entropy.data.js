// Audit OP3 (v9.9.5) — Konditionalentropie H2 gegen selbst geladenen WLC-
// Referenztext (25 Bücher, OSIS-XML, entropy_validation-Toolkit), statt
// gegen zitierte Zahlen; erweitert um Mischne Tora, Targum Onkelos, Arabisch
// (arabische und hebräische Schrift), Mittellatein, Hawaiisch und die
// Naibbe-Chiffre als konkurrierendes Chiffre-Modell (fetch_extra.py /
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
  { label: 'Voynich H-Layer — EVA (wortintern)', alphabet: '22', h1: '3,860', h2: '2,122', highlight: 'voynich', corpus: 'voynich' },
  { label: 'WLC Hebräisch — vokalisiert (Niqqud, ohne Kantillation)', alphabet: '46', h1: '4,833', h2: '3,338', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Hebräisch — unvokalisiert', alphabet: '27', h1: '4,232', h2: '3,896', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Aramäisch — vokalisiert (Niqqud)', alphabet: '42', h1: '4,757', h2: '3,150', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Aramäisch — unvokalisiert', alphabet: '26', h1: '4,242', h2: '3,647', highlight: 'ref', corpus: 'wlc' },
  { label: 'Mischne Tora — unvokalisiert', alphabet: '27', h1: '4,273', h2: '3,896', highlight: 'ref', corpus: 'medieval' },
  { label: 'Targum Onkelos — vokalisiert (Niqqud, jemenitischer Taj)', alphabet: '42', h1: '4,649', h2: '3,165', highlight: 'ref', corpus: 'targum' },
  { label: 'Targum Onkelos — unvokalisiert', alphabet: '27', h1: '4,187', h2: '3,779', highlight: 'ref', corpus: 'targum' },
  { label: 'Judäo-Arabisch — Führer der Unschlüssigen (hebr. Schrift)', alphabet: '27', h1: '4,195', h2: '3,783', highlight: 'ref', corpus: 'arabic' },
  { label: 'Arabisch — Ibn al-Baiṭār, al-Ǧāmiʿ (unvokalisiert)', alphabet: '36', h1: '4,507', h2: '3,839', highlight: 'ref', corpus: 'arabic' },
  { label: 'Generator /api/gibberish/protocol (Ø 3 Seeds)', alphabet: '18', h1: '3,811', h2: '2,451', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Mittellatein — Macer Floridus (Vers)', alphabet: '26', h1: '4,066', h2: '3,150', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Mittellatein — Gesta Romanorum (Prosa)', alphabet: '26', h1: '4,020', h2: '3,160', highlight: 'control', corpus: 'control' },
  { label: 'Kontrolle Hawaiisch — Bibel 1868', alphabet: '21', h1: '3,355', h2: '2,573', highlight: 'control', corpus: 'control' },
  { label: 'Naibbe-Chiffretext (Greshko 2025) — lateinischer Klartext (Plinius), EVA', alphabet: '20', h1: '3,868', h2: '2,001', highlight: 'cipher', corpus: 'cipher' },
  { label: 'Chiffre-Modell Naibbe — hebräischer Klartext (Mischna), eigene Kodierung, EVA, Ø 10 Seeds', alphabet: '–', h1: '3,866', h2: '2,030', highlight: 'cipher', corpus: 'cipher' },
];

export const SOURCES = [
  { name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' },
  { name: 'Maimonides, Mischne Tora (Wikisource, über Sefaria-Export)', license: 'CC BY-SA', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Targum Onkelos, vokalisiert nach dem jemenitischen Taj (Wikisource, über Sefaria-Export)', license: 'CC BY-SA', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Maimonides, Führer der Unschlüssigen, judäo-arabisches Original, Ausgabe Munk, Paris 1856 (Sefaria-Export)', license: 'Public Domain', href: 'https://github.com/Sefaria/Sefaria-Export' },
  { name: 'Ibn al-Baiṭār, al-Ǧāmiʿ li-mufradāt al-adwiya wa-l-aġḏiya (OpenITI)', license: 'CC BY-NC-SA 4.0', href: 'https://github.com/OpenITI/0650AH' },
  { name: 'Macer Floridus, De viribus herbarum / Gesta Romanorum, Ausgabe Oesterley 1872 (lateinische Wikisource)', license: 'CC BY-SA 4.0', href: 'https://la.wikisource.org/wiki/De_viribus_herbarum' },
  { name: 'Baibala Hemolele, Hawaiische Bibel 1868 (eBible.org)', license: 'Public Domain', href: 'https://ebible.org/find/details.php?id=haw1868' },
  { name: 'Naibbe-Chiffre, Chiffretext von Plinius, Naturalis historia (Greshko 2025, Cryptologia)', license: 'MIT (modifiziert, Zitierpflicht)', href: 'https://github.com/greshko/naibbe-cipher' },
];
