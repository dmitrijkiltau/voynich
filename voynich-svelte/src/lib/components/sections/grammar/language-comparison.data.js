import { pick } from '$lib/i18n/messages.js';

/**
 * Currier language A vs. B — feature comparison, the dialect conclusion it
 * supports, and the per-quire/bifolio evidence log behind it.
 * Bilingual fields are `{ de, en }`; resolve via `pick(value, locale)`.
 *
 * @typedef {{ de: string, en: string }} L10n
 * @typedef {'shared' | 'variant' | 'register'} ComparisonVerdict
 *   shared   — identical in both languages
 *   variant  — the languages differ (vowel coloring, formula inventory, …)
 *   register — differs, but tracks the text register rather than the language
 * @typedef {{
 *   id: string,
 *   feature: L10n,
 *   verdict: ComparisonVerdict,
 *   shared?: L10n,
 *   langA?: L10n,
 *   langB?: L10n,
 *   eva?: { shared?: string[], a?: string[], b?: string[] },
 *   note?: L10n,
 *   rules?: string[],
 * }} ComparisonRow
 * @typedef {{ id: string, title: L10n, body: L10n, bifolios: string[] }} EvidenceItem
 */

/** @type {ComparisonRow[]} */
export const COMPARISON = [
  {
    id: 'vocabulary',
    feature: { de: 'Kernvokabular', en: 'Core vocabulary' },
    verdict: 'shared',
    shared: {
      de: 'Identisch — alle 10 Sprache-A-Ankerwörter auf jedem Folio bestätigt (f1r: 10/10 ★★★★★).',
      en: 'Identical — all 10 Language-A anchor words confirmed on every folio (f1r: 10/10 ★★★★★).',
    },
    eva: { shared: ['sheol', 'daiin', 'dal', 'ckhy', 'dam', 'sar', 'or'] },
  },
  {
    id: 'vowel',
    feature: { de: 'Dominanter Vokal', en: 'Dominant vowel' },
    verdict: 'variant',
    langA: { de: 'o (Ḥolam) häufiger', en: 'o (ḥolam) more frequent' },
    langB: { de: 'e / ee (Segol/Ṣere)', en: 'e / ee (segol/ṣere)' },
    eva: { a: ['dol', 'ckho'], b: ['dal', 'ckhy'] },
    note: {
      de: 'Sprache A schreibt dol statt dal und ckho neben ckhy.',
      en: 'Language A writes dol instead of dal, and ckho alongside ckhy.',
    },
  },
  {
    id: 'qo-prefix',
    feature: { de: 'qo-Präfix', en: 'qo- prefix' },
    verdict: 'register',
    langA: {
      de: 'Fehlt in Quires I–II (0 / ~800 Token); ab Quire III ansteigend, ~5 % → ~10 %.',
      en: 'Absent in quires I–II (0 / ~800 tokens); rising from quire III on, ~5 % → ~10 %.',
    },
    langB: {
      de: 'Dichte schwankt mit dem Register: Zodiak/Kosmologie niedrig, Balneologie (f75–f86) am höchsten (Ø 21,1 %).',
      en: 'Density varies with the register: low in zodiac/cosmology, highest in balneology (f75–f86, avg. 21.1 %).',
    },
    note: {
      de: 'Kein Kernmerkmal von Sprache B, sondern ein Registereffekt (R62): Er ist in Sprache B am stärksten ausgeprägt, weil dort die balneologischen Folios konzentriert sind. Auch in Sprache A folgt der Anstieg der zunehmenden Konnektiv- und Registerdichte, nicht einem Dialektwechsel — 13 Belege in f17r/f17v (~5 %), 8–10 in f18r/f18v (~4–5 %), ~18 in f19r/f19v (~10 %, Quire-H-äquivalent, R33-Erweiterung); qo-Präfix-Dopplung ab f18v (R37); y+t-Verb-Litanei f19v P.12 (R49); Vollintegration in bC4 (f20–f21), konsistent in bC3 (f22–f23) und bC1 (f24) — Quire C f17–f24 vollständig.',
      en: 'Not a core feature of Language B but a register effect (R62): it is most pronounced in Language B because that is where the balneological folios are concentrated. In Language A, too, the rise tracks increasing connective and register density rather than a change of dialect — 13 tokens in f17r/f17v (~5 %), 8–10 in f18r/f18v (~4–5 %), ~18 in f19r/f19v (~10 %, on par with quire H, R33 extension); qo- prefix doubling from f18v (R37); y+t verb litany f19v P.12 (R49); fully integrated in bC4 (f20–f21), consistent in bC3 (f22–f23) and bC1 (f24) — quire C f17–f24 complete.',
    },
    rules: ['R1', 'R33', 'R37', 'R49', 'R62', 'R63', 'R64'],
  },
  {
    id: 'structure',
    feature: { de: 'Textstruktur', en: 'Text structure' },
    verdict: 'variant',
    langA: {
      de: '{plant}-Marker trennen Text und Bild in den Kräuter-Folios. Ausnahme f1r: Prosa ohne Marker (Haskama-Typ, sui generis).',
      en: '{plant} markers separate text and image in the herbal folios. Exception f1r: prose without markers (haskama type, sui generis).',
    },
    langB: { de: 'Prosa ohne Bildtrennmarker.', en: 'Prose without image-separation markers.' },
    rules: ['R14'],
  },
  {
    id: 'colophon',
    feature: { de: 'Kolophon-Inventar', en: 'Colophon inventory' },
    verdict: 'variant',
    langA: { de: 'Eigene Schlussformeln, dazu Kurztitel.', en: 'Its own closing formulas, plus short titles.' },
    langB: { de: 'Eigene Schlussformeln.', en: 'Its own closing formulas.' },
    eva: { a: ['kaiim=', 'dom=', 'daiin=', 'chckhan='], b: ['cphedom=', 'daiin·cheeodam'] },
    note: {
      de: 'Die Kolophon-Konvention selbst ist identisch — nur das Formelinventar unterscheidet sich.',
      en: 'The colophon convention itself is identical — only the inventory of formulas differs.',
    },
    rules: ['R23'],
  },
  {
    id: 'verbs',
    feature: { de: 'Verbparadigma', en: 'Verb paradigm' },
    verdict: 'variant',
    langA: { de: 'Vollständiger belegt.', en: 'More completely attested.' },
    langB: { de: 'Schmaler belegt.', en: 'Fewer forms attested.' },
    eva: { a: ['ykchaiin', 'ycheor', 'ychor', 'ytchody'], b: ['taiir', 'yshdal'] },
  },
];

export const CONCLUSION = {
  verdict: {
    de: 'Sprache A und Sprache B sind dialektale Varianten desselben Systems.',
    en: 'Language A and Language B are dialectal variants of one and the same system.',
  },
  summary: {
    de: 'Beide gehören zum selben Mischna-Hebräisch/Aramäisch-System. Sie unterscheiden sich in der Vokalfärbung — A hat eine höhere o-Frequenz (Ḥolam), B mehr e-Vokale (Segol/Ṣere) —, nicht im Aufbau der Texte.',
    en: 'Both belong to the same Mishnaic Hebrew/Aramaic system. They differ in vowel coloring — A has a higher o frequency (ḥolam), B more e vowels (segol/ṣere) — not in how the texts are built.',
  },
  /** @type {L10n[]} */
  shared: [
    { de: 'Textgenre', en: 'Text genre' },
    { de: 'Prognose-Schema', en: 'Prognosis scheme' },
    { de: 'Präfix-System', en: 'Prefix system' },
    { de: 'Kolophon-Konventionen', en: 'Colophon conventions' },
    { de: 'Kernvokabular', en: 'Core vocabulary' },
  ],
  /** @type {L10n[]} */
  differs: [
    { de: 'Vokalfärbung: A o (Ḥolam), B e/ee (Segol/Ṣere)', en: 'Vowel coloring: A o (ḥolam), B e/ee (segol/ṣere)' },
    { de: 'Formelinventar der Kolophone', en: 'Inventory of colophon formulas' },
  ],
  unity: {
    de: 'Die Quire-Grenze A → B (f8v → f9r) ist textlich unsichtbar — identische Ankerverteilung auf beiden Seiten. Das Werk ist als Einheit konzipiert.',
    en: 'The boundary between quires A and B (f8v → f9r) is invisible in the text — the anchor words are distributed identically on both sides. The work was conceived as a unit.',
  },
};

/**
 * Per-quire/bifolio findings that feed the comparison. Bodies are HTML
 * (`.eva` spans, `<em>` for taxa); rule codes are linkified at render time.
 * @type {EvidenceItem[]}
 */
export const EVIDENCE = [
  {
    id: 'quire-c',
    title: { de: 'Quire C vollständig (f17r–f21v, bC1–bC4, 16/16)', en: 'Quire C complete (f17r–f21v, bC1–bC4, 16/16)' },
    bifolios: ['bC1', 'bC2', 'bC3', 'bC4'],
    body: {
      de: '<span class="eva">qo-</span>-Präfix emergierend (R33 ★★★: bC1 ~5 %, bC2 ~4–5 %, bC3 ~10 %); <span class="eva">sheol</span> Vollform Spr. A (R34); qo-Dopplung (R37); <span class="eva">dom=</span> Kolophon-Finale (R39). bC3: erste daiin·daiin-Dopplung, 7-gliedrige y+t-Litanei (R49), <span class="eva">ytor</span> → ★★★★★. bC4: <span class="eva">cheol</span> ★★★★ (4. Beleg), R51 ★★★ (Illustrationszwickel), kompaktester Kolophon im Korpus (f21v P.8).',
      en: '<span class="eva">qo-</span> prefix emerging (R33 ★★★: bC1 ~5 %, bC2 ~4–5 %, bC3 ~10 %); <span class="eva">sheol</span> as Lang. A full form (R34); qo- doubling (R37); <span class="eva">dom=</span> as colophon finale (R39). bC3: first daiin·daiin doubling, seven-part y+t litany (R49), <span class="eva">ytor</span> → ★★★★★. bC4: <span class="eva">cheol</span> ★★★★ (4th attestation), R51 ★★★ (illustration gusset), most compact colophon in the corpus (f21v P.8).',
    },
  },
  {
    id: 'bK1',
    title: { de: 'Bifolio bK1 vollständig (f71r–f72r2)', en: 'Bifolio bK1 complete (f71r–f72r2)' },
    bifolios: ['bK1'],
    body: {
      de: 'B-Register; R50 ★★★★ (ee/oo-Vokalklärung) + R52a ★★★★ (Determinans-y in Sternlabeln); 75 Sternlabels, 12/12 Ankerwörter (100 %); Doppel-Stier-Hypothese (f71v kalendarisch / f72r1 astromedizinisch).',
      en: 'B register; R50 ★★★★ (ee/oo vowel clarification) + R52a ★★★★ (determinative y in star labels); 75 star labels, 12/12 anchor words (100 %); double-Taurus hypothesis (f71v calendrical / f72r1 astro-medical).',
    },
  },
  {
    id: 'bD1',
    title: { de: 'Bifolio bD1 (f25r–f25v)', en: 'Bifolio bD1 (f25r–f25v)' },
    bifolios: ['bD1'],
    body: {
      de: 'daiin-reichstes Bifolio im Korpus — 4 Doppelurteile + 3× daiin in einer Zeile (f25v P.2, R58 ★★★ Kand.); <span class="eva">orchaiin=</span> ★★★★ (neue Kolophon-Formel); <em>Urtica dioica</em> (f25r) + <em>Chelidonium majus</em> mit Drachen-Motiv (f25v).',
      en: 'The most daiin-rich bifolio in the corpus — 4 double verdicts + 3× daiin in one line (f25v P.2, R58 ★★★ cand.); <span class="eva">orchaiin=</span> ★★★★ (new colophon formula); <em>Urtica dioica</em> (f25r) + <em>Chelidonium majus</em> with dragon motif (f25v).',
    },
  },
  {
    id: 'bD2',
    title: { de: 'Bifolio bD2 (f26r–f26v, Sprache B)', en: 'Bifolio bD2 (f26r–f26v, Language B)' },
    bifolios: ['bD2'],
    body: {
      de: 'Sprache-B-Einschub; oraiin ★★★★ + dar·dar R36 ★★★★ + qotedy·qotedy R37 ★★★★, je R43 erfüllt; stärkste Sequenz f26v P.4: <span class="eva">or·cheos·oraiin·okeo·chekaiin=</span> (Augenlicht-Kolophon ★★★★).',
      en: 'Language B insert; oraiin ★★★★ + dar·dar R36 ★★★★ + qotedy·qotedy R37 ★★★★, each meeting R43; strongest sequence f26v P.4: <span class="eva">or·cheos·oraiin·okeo·chekaiin=</span> (eyesight colophon ★★★★).',
    },
  },
  {
    id: 'bD3',
    title: { de: 'Bifolio bD3 vollständig (f27r+f27v+f30r+f30v)', en: 'Bifolio bD3 complete (f27r+f27v+f30r+f30v)' },
    bifolios: ['bD3'],
    body: {
      de: 'f27r/v: <em>Symphytum officinale</em> + <em>Leucanthemum vulgare</em>; R56 ★★★ validiert (<span class="eva">sho·sho</span>-Emphase). f30r: <em>Polygonatum multiflorum</em>; R19 Typ E Korpus-Erstbeleg (<span class="eva">cheor·chey·cheor·chey</span>), chain + opchol ★★★ validiert. f30v: <em>Urtica dioica</em>; dain ★★★ validiert, R28 → <span class="eva">ytor</span> Kand., <span class="eva">chokcheey</span> ★★★★ Kand. (Lebensvorschrift).',
      en: 'f27r/v: <em>Symphytum officinale</em> + <em>Leucanthemum vulgare</em>; R56 ★★★ validated (<span class="eva">sho·sho</span> emphasis). f30r: <em>Polygonatum multiflorum</em>; R19 type E, first attestation in the corpus (<span class="eva">cheor·chey·cheor·chey</span>), chain + opchol ★★★ validated. f30v: <em>Urtica dioica</em>; dain ★★★ validated, R28 → <span class="eva">ytor</span> cand., <span class="eva">chokcheey</span> ★★★★ cand. (rule of life).',
    },
  },
  {
    id: 'bD4',
    title: { de: 'Bifolio bD4 vollständig (f28r–f29v)', en: 'Bifolio bD4 complete (f28r–f29v)' },
    bifolios: ['bD4'],
    body: {
      de: 'Ophthalmologischer Bogen — f28r: Diagnose Sehverlust (<em>Plantago major</em>, <span class="eva">ytchol·yteol·deaiin=</span>); f28v: Therapie Augenlicht (<em>Agrimonia eupatoria</em>, <span class="eva">sor·dar=</span> Heilerkolophon); f29r: Begleittherapie Blässe/Fieber (<em>Rumex crispus</em>, R15 Typ C Erstbeleg <span class="eva">shor·chor·sho</span>, shocthy + cheeol ★★★ validiert); f29v: Pharmakopöe Augenpflanzen (<em>Echium vulgare</em>, R35 + ytchor ★★★★ + R59 ★★★ validiert).',
      en: 'Ophthalmological sheet — f28r: diagnosis of vision loss (<em>Plantago major</em>, <span class="eva">ytchol·yteol·deaiin=</span>); f28v: therapy for eyesight (<em>Agrimonia eupatoria</em>, <span class="eva">sor·dar=</span> healer colophon); f29r: accompanying therapy for pallor/fever (<em>Rumex crispus</em>, R15 type C first attestation <span class="eva">shor·chor·sho</span>, shocthy + cheeol ★★★ validated); f29v: pharmacopoeia of eye plants (<em>Echium vulgare</em>, R35 + ytchor ★★★★ + R59 ★★★ validated).',
    },
  },
  {
    id: 'quire-a',
    title: { de: 'Quire A Retroanalyse vollständig (f1v–f10r)', en: 'Quire A retro-analysis complete (f1v–f10r)' },
    bifolios: [],
    body: {
      de: '9 neue Pflanzenteil-Positionskarten. Farbcode-Belege 11 + 12 (f2r + f7r rote Wurzeln). f10r Oval-Strukturen = 3. Nicht-Wurzel-Rot-Beleg → Ebene 2 ★★★★★. FOLIUM-Textfreiheit (R60 Korollar 3): 21/21 Folios ohne Text in der Blattzone — unabhängig von der Blattfarbe. Therapeutisches Profil Quire A: Augenmittel + Atemwegspflanzen + Blutstillung.',
      en: '9 new plant-part position maps. Color-code attestations 11 + 12 (f2r + f7r red roots). f10r oval structures = 3rd non-root red attestation → level 2 ★★★★★. FOLIUM text-freedom (R60 corollary 3): 21/21 folios without text in the leaf zone — regardless of leaf color. Therapeutic profile of quire A: eye remedies + respiratory plants + hemostasis.',
    },
  },
];

/**
 * Comparison rows flattened to plain strings for one locale — shared by the
 * Markdown export and the decipherment-system document.
 * @param {'en'|'de'} locale
 * @returns {Array<{ id: string, feature: string, verdict: ComparisonVerdict, langA: string, langB: string, note: string }>}
 */
export function comparisonRows(locale) {
  /** @param {L10n | undefined} text @param {string[] | undefined} eva */
  const cell = (text, eva) => [pick(text, locale), eva?.length ? `(${eva.join(', ')})` : ''].filter(Boolean).join(' ');
  return COMPARISON.map(row => ({
    id: row.id,
    feature: pick(row.feature, locale),
    verdict: row.verdict,
    langA: row.shared ? cell(row.shared, row.eva?.shared) : cell(row.langA, row.eva?.a),
    langB: row.shared ? cell(row.shared, row.eva?.shared) : cell(row.langB, row.eva?.b),
    note: pick(row.note, locale),
  }));
}
