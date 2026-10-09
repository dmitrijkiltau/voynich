/**
 * Research positions on how the manuscript is to be read: page order (binding
 * vs. reconstructed structures), physical evidence for original facing pages,
 * and line direction. Bilingual fields resolve via `pick(value, locale)`.
 *
 * @typedef {import('./bifolio.data.js').OrderModel} OrderModel
 * @typedef {{ de: string, en: string }} Bilingual
 * @typedef {'established' | 'consensus' | 'hypothesis' | 'contested' | 'preprint'} TheoryStatus
 * @typedef {OrderModel & {
 *   label: Bilingual,
 *   short: Bilingual,
 *   status: TheoryStatus,
 *   summary: Bilingual,
 *   critique?: Bilingual,
 *   sources: string[],
 * }} ReadingOrder
 * @typedef {{
 *   pages?: string[],
 *   leaves?: string[],
 *   kind: 'gutter' | 'motif' | 'offset' | 'scribe' | 'section' | 'end',
 *   text: Bilingual,
 *   source: string,
 * }} ReadingEvidence - `pages`: pages claimed to have faced each other (or a single page); `leaves`: bifolio-level notes
 * @typedef {{ id: string, label: Bilingual, status: TheoryStatus, summary: Bilingual, sources: string[] }} ReadingTheory
 * @typedef {{ item: ReadingEvidence, orderId: string | null }} EvidenceRow - `orderId`: first model in which the pages face each other
 */

/** @type {Record<string, { label: string, title: string, venue: string, url: string }>} */
export const READING_SOURCES = {
  layfieldDavis2026: {
    label: 'Layfield & Davis 2026',
    title: 'Singulion Structure and the Voynich Manuscript',
    venue: 'Digital Medievalist 19 (2026)',
    url: 'https://journals.openedition.org/digitalmedievalist/2331',
  },
  timm2026: {
    label: 'Timm 2026',
    title: 'The Singulion and the Sequence: A Methodological Review of Layfield and Davis 2026',
    venue: 'Voynich Ninja',
    url: 'https://www.voynich.ninja/thread-5911.html',
  },
  pelling2006: {
    label: 'Pelling 2006',
    title: 'The Curse of the Voynich — Voynich codicology',
    venue: 'Cipher Mysteries',
    url: 'https://ciphermysteries.com/the-voynich-manuscript/voynich-codicology',
  },
  zandbergen: {
    label: 'Zandbergen',
    title: 'Special topics: Origin of the MS',
    venue: 'voynich.nu',
    url: 'https://www.voynich.nu/extra/sp_origin.html',
  },
  parisel2025: {
    label: 'Parisel 2025',
    title: 'Directionality of the Voynich Script',
    venue: 'arXiv:2509.10573',
    url: 'https://arxiv.org/abs/2509.10573',
  },
};

/** Page-order models. The first entry is the default. */
/** @type {ReadingOrder[]} */
export const READING_ORDERS = [
  {
    id: 'binding',
    kind: 'codex',
    status: 'established',
    label: { de: 'Heutige Bindung', en: 'Current binding' },
    short: { de: 'Bindung', en: 'Binding' },
    summary: {
      de: 'Der Codex, wie er heute gebunden ist: ineinandergelegte Lagen mit späterer Foliierung. Verlorene Blätter (f12, f59–64, f74, f91–92, f97–98, f109–110) fehlen einfach, ihre Nachbarseiten liegen heute einander gegenüber. Die Lagenzählung wurde erst eingetragen, als die Bifolios bereits vermischt waren (in den Lagen 5 und 6 wechseln sich Currier-A- und -B-Bifolios ab, jedes in sich einheitlich) — sie belegt die ursprüngliche Ordnung daher nicht.',
      en: 'The codex as bound today: nested quires, foliated by a later hand. Lost leaves (f12, f59–64, f74, f91–92, f97–98, f109–110) are simply absent, so their neighbours now face each other. The quire numbers were added only after the bifolios had already been mixed (Currier A and B bifolios alternate inside Quires 5 and 6, each one uniform in itself) — they do not prove the original order.',
    },
    sources: ['zandbergen'],
  },
  {
    id: 'singulion',
    kind: 'singulion',
    status: 'hypothesis',
    label: { de: 'Singulionen (Layfield & Davis 2026)', en: 'Singulions (Layfield & Davis 2026)' },
    short: { de: 'Singulionen', en: 'Singulions' },
    summary: {
      de: 'Jedes Bifolio wurde als eigenständiger gefalteter Bogen beschrieben und gelesen: Ar → Av | Br → Bv (z. B. 10r, 10v, 15r, 15v). Belege: Die LSA-Textähnlichkeit ist zwischen den Hälften eines Bogens am höchsten und zwischen heute gegenüberliegenden Seiten am niedrigsten; Zeichnungen laufen über den Falz konjugierter Seiten (78v|81r, 10v|15r, 33v|40r, 58v|65r, 76v|83r); außer 57|66 und 85|86 stammen alle vier Seiten eines Bifolios von einem Schreiber. Schon die erste Bindung im 15. Jh. wäre demnach die Fehlbindung. Vorgeschlagene Abfolgen gibt es nur für die Lagen 13 und 20, ausdrücklich unverifiziert; sonst bleibt die heutige Reihenfolge.',
      en: 'Each bifolio was written and read as a self-contained folded sheet: Ar → Av | Br → Bv (e.g. 10r, 10v, 15r, 15v). Evidence: LSA text similarity is highest between the halves of one sheet and lowest between pages that face each other today; drawings cross the gutter of conjoint pages (78v|81r, 10v|15r, 33v|40r, 58v|65r, 76v|83r); apart from 57|66 and 85|86, all four pages of a bifolio are by one scribe. The first fifteenth-century binding would itself have been the misbinding. Sequences are proposed only for Quires 13 and 20 and are explicitly unverified; elsewhere the current order is kept.',
    },
    critique: {
      de: 'Timm (2026) bestätigt die erhöhte Ähnlichkeit innerhalb physischer Bifolios, hält die Folgerung auf die Lesefolge aber für unterbestimmt und bemängelt fehlende Permutations-Kontrollen beim ähnlichkeitsmaximierenden Umsortieren.',
      en: 'Timm (2026) confirms the elevated similarity within physical bifolios but considers the reading-order conclusion underdetermined and criticises missing permutation controls for similarity-maximising resequencing.',
    },
    sequences: {
      q13: [['f77', 'f82'], ['f78', 'f81'], ['f75', 'f84'], ['f76', 'f83'], ['f79', 'f80']],
      q20: [['f105', 'f114'], ['f104', 'f115'], ['f106', 'f113'], ['f107', 'f112'], ['f108', 'f111'], ['f103', 'f116']],
    },
    sources: ['layfieldDavis2026', 'timm2026'],
  },
  {
    id: 'singulion-q13-alt',
    kind: 'singulion',
    quires: ['q13'],
    status: 'hypothesis',
    label: { de: 'Singulionen, Q13-Variante (Layfield & Davis 2026)', en: 'Singulions, Q13 variant (Layfield & Davis 2026)' },
    short: { de: 'Q13-Variante', en: 'Q13 variant' },
    summary: {
      de: 'Zweitbeste Abfolge für Lage 13 (+7,1 % Facing-Score), die die Autoren ebenfalls für erwägenswert halten: 76|83, 77|82, 79|80, 75|84, 78|81.',
      en: 'Second-highest scoring sequence for Quire 13 (+7.1 % facing score), which the authors also consider worth considering: 76|83, 77|82, 79|80, 75|84, 78|81.',
    },
    sequences: {
      q13: [['f76', 'f83'], ['f77', 'f82'], ['f79', 'f80'], ['f75', 'f84'], ['f78', 'f81']],
    },
    sources: ['layfieldDavis2026'],
  },
  {
    id: 'pelling-q13',
    kind: 'codex',
    quires: ['q13'],
    status: 'contested',
    label: { de: 'Q13-Rekonstruktion (Pelling 2006)', en: 'Q13 reconstruction (Pelling 2006)' },
    short: { de: 'Pelling Q13', en: 'Pelling Q13' },
    summary: {
      de: 'Lage 13 ist anders verschachtelt, und das Bifolio f75|f84 wurde verkehrt herum eingebunden: f84v liegt dann f78r gegenüber (passende Fruchtmotive), die Wasserzeichnung f78v|f81r bleibt in der Lagenmitte. Ordnung: 76 · 77 · 79 · 84 · 78 | 81 · 75 · 80 · 82 · 83.',
      en: 'Quire 13 is nested differently and the f75|f84 bifolio was bound back to front: f84v then faces f78r (matching fruit motifs), and the water drawing f78v|f81r stays at the centre. Order: 76 · 77 · 79 · 84 · 78 | 81 · 75 · 80 · 82 · 83.',
    },
    critique: {
      de: 'Davis bestreitet die Inversion: Ihre und Layfields LSA-Daten sprechen gegen jede umgekehrt eingebundene Lage.',
      en: 'Davis disputes the inversion: the LSA data of Layfield and Davis argue against any inverted bifolio.',
    },
    leafOrder: {
      q13: ['f76', 'f77', 'f79', 'f84', 'f78', 'f81', 'f75', 'f80', 'f82', 'f83'],
    },
    sources: ['pelling2006'],
  },
];

/** Physical evidence for original page adjacency or bifolio structure. */
/** @type {ReadingEvidence[]} */
export const READING_EVIDENCE = [
  {
    pages: ['f78v', 'f81r'], kind: 'gutter', source: 'layfieldDavis2026',
    text: {
      de: 'Wasserläufe kreuzen den Falz zwischen den konjugierten Hälften — der Bogen lag offen, als gezeichnet wurde.',
      en: 'Streams cross the gutter between the conjoint halves — the sheet lay open when it was drawn.',
    },
  },
  {
    pages: ['f10v', 'f15r'], kind: 'gutter', source: 'layfieldDavis2026',
    text: {
      de: 'Ein Spritzfleck überspannt beide konjugierten Hälften, die sich in der heutigen Bindung nicht gegenüberliegen.',
      en: 'A splashed stain spans both conjoint halves, which do not face each other in the current binding.',
    },
  },
  {
    pages: ['f33v', 'f40r'], kind: 'gutter', source: 'layfieldDavis2026',
    text: {
      de: 'Blaue Blütenblätter laufen über den Falz (Pelling hält das Blau für wenig aussagekräftig).',
      en: 'Blue petals run across the gutter (Pelling considers the blue paint of little evidential value).',
    },
  },
  {
    pages: ['f58v', 'f65r'], kind: 'gutter', source: 'layfieldDavis2026',
    text: {
      de: 'Ein grünes Blatt setzt sich über den Falz fort. Heute liegen beide Seiten nur wegen der verlorenen Blätter f59–64 einander gegenüber.',
      en: 'A green leaf continues across the gutter. Today both pages face each other only because leaves f59–64 are lost.',
    },
  },
  {
    pages: ['f76v', 'f83r'], kind: 'gutter', source: 'layfieldDavis2026',
    text: {
      de: 'Der rechte Arm einer Nymphe kreuzt den Falz zwischen den konjugierten Hälften.',
      en: 'A nymph’s right arm crosses the gutter between the conjoint halves.',
    },
  },
  {
    pages: ['f84v', 'f78r'], kind: 'motif', source: 'pelling2006',
    text: {
      de: 'Übereinstimmende Fruchtmotive — gilt als Hinweis, dass beide Seiten ursprünglich einander gegenüberlagen.',
      en: 'Matching fruit motifs — taken as a sign that both pages originally faced each other.',
    },
  },
  {
    pages: ['f68v', 'f67r1'], kind: 'motif', source: 'pelling2006',
    text: {
      de: 'Sonnen- und Mondgesicht-Diagramme legen nahe, dass die Seiten ursprünglich benachbart waren.',
      en: 'Sun-face and moon-face diagrams suggest the pages were originally adjacent.',
    },
  },
  {
    leaves: ['f67', 'f68'], kind: 'section', source: 'zandbergen',
    text: {
      de: 'Die Lagenzahl 9 steht für die heutige Bindung an der falschen Stelle; das Faltblatt wurde offenbar anders vorbereitet als später eingebunden.',
      en: 'The quire number 9 is in the wrong place for the current binding; the foldout was apparently prepared one way and bound another.',
    },
  },
  {
    pages: ['f88r', 'f102v'], kind: 'offset', source: 'pelling2006',
    text: {
      de: 'Farb-Abklatsch: Diese Pharma-Seiten lagen einmal aufeinander, obwohl sie heute in verschiedenen Lagen stehen.',
      en: 'Paint offset: these pharmaceutical pages once lay face to face, although they sit in different quires today.',
    },
  },
  {
    leaves: ['f88', 'f89', 'f99', 'f102', 'f100', 'f101'], kind: 'section', source: 'zandbergen',
    text: {
      de: 'Die drei Pharma-Bifolios sind auf die Lagen 15 und 19 verteilt, mit Kräuterblättern dazwischen; nach dem Stil der Gefäßzeichnungen gehören die beiden Bifolios aus Lage 19 vermutlich vor das aus Lage 15.',
      en: 'The three pharmaceutical bifolios are split across Quires 15 and 19 with herbal leaves in between; by the style of the container drawings, the two Quire 19 bifolios probably belonged before the one in Quire 15.',
    },
  },
  {
    pages: ['f2v', 'f3r'], kind: 'offset', source: 'pelling2006',
    text: {
      de: 'Schwache Tinten-/Farb-Abklatsche — vereinbar mit der heutigen Bindung.',
      en: 'Faint ink/paint contact transfers — consistent with the current binding.',
    },
  },
  {
    leaves: ['f57', 'f66'], kind: 'scribe', source: 'layfieldDavis2026',
    text: {
      de: 'Eines von nur zwei Bifolios mit mehr als einem Schreiber (Davis 2020) — alle übrigen wurden jeweils von einer Hand beschrieben.',
      en: 'One of only two bifolios with more than one scribe (Davis 2020) — all others were each written by a single hand.',
    },
  },
  {
    leaves: ['f85', 'f86'], kind: 'scribe', source: 'layfieldDavis2026',
    text: {
      de: 'Eines von nur zwei Bifolios mit mehr als einem Schreiber (Davis 2020) — alle übrigen wurden jeweils von einer Hand beschrieben.',
      en: 'One of only two bifolios with more than one scribe (Davis 2020) — all others were each written by a single hand.',
    },
  },
  {
    pages: ['f116v'], kind: 'end', source: 'pelling2006',
    text: {
      de: 'Vermutlich die ursprüngliche Schlussseite; auch die Q20-Abfolge von Layfield & Davis endet mit diesem Bifolio.',
      en: 'Probably the original final page; the Layfield & Davis Quire 20 sequence also ends with this bifolio.',
    },
  },
];

/** Line-level reading direction. */
/** @type {ReadingTheory[]} */
export const READING_DIRECTION = [
  {
    id: 'ltr',
    status: 'consensus',
    label: { de: 'Links → rechts, oben → unten', en: 'Left → right, top → bottom' },
    summary: {
      de: 'Die Schrift läuft zeilenweise von links nach rechts: Absätze sind linksbündig mit kurzer Schlusszeile, beginnen oft mit einem Galgenzeichen, und einzelne Glyphen sind auffällig an Zeilenanfang oder -ende gebunden.',
      en: 'The script runs line by line from left to right: paragraphs are left-aligned with a short final line, often open with a gallows glyph, and individual glyphs are strongly bound to the line start or line end.',
    },
    sources: ['parisel2025'],
  },
  {
    id: 'rtl-signal',
    status: 'preprint',
    label: { de: 'Statistisches Rechts-nach-links-Signal', en: 'Statistical right-to-left signal' },
    summary: {
      de: 'Ein n-Gramm-Perplexitätstest findet einen kleinen, aber sehr konsistenten Vorteil für die Lesung der EVA-Zeichenfolge von rechts nach links (n = 2–4). Der Autor hält die Schreibrichtung trotzdem für links-nach-rechts und kann ein Chiffren- oder Schreiberartefakt nicht ausschließen; die hebräische Kontrolle liefert gemischte Ergebnisse. Für eine hebräische Substrathypothese ist das eine offene Frage, kein Beleg.',
      en: 'An n-gram perplexity test finds a small but very consistent advantage for reading the EVA sequence right to left (n = 2–4). The author still holds the writing direction to be left to right and cannot rule out a cipher or scribal artefact; the Hebrew control gives mixed results. For a Hebrew substrate hypothesis this is an open question, not evidence.',
    },
    sources: ['parisel2025'],
  },
];
