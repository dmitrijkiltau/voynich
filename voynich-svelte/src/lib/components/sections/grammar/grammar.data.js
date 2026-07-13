/**
 * @typedef {'conj'|'rel'|'prep'|'verb'} PrefixClass
 * @typedef {{
 *   eva: string, surfaceForms: string[], heb: string|null, de: string|null, fn: string|null,
 *   ex_eva?: string, ex_heb?: string, confidenceStars: number|null, class: PrefixClass,
 *   mechanical: boolean, documented: boolean, compound?: boolean, needsContent?: boolean,
 *   hebShort?: string,
 * }} PrefixEntry
 */

/**
 * Single canonical prefix table. Everything else on this page (PREFIX_STRIPPING,
 * REL_CLASS/CONJ_CLASS/PREP_CLASS, GRAMMAR_PREFIXES_DISPLAY, and mapping.data.js's
 * PREFIXES) is derived from this array — do not hand-maintain a parallel list.
 *
 * - `mechanical`: participates in greedy stripping (PREFIX_STRIPPING) and R41 class
 *   checks (REL_CLASS/CONJ_CLASS/PREP_CLASS).
 * - `documented`: appears in the rich display tables (GrammarSection, markdown
 *   "V. Grammatik", LexiconFilterSection, MorphologyBuilderSection).
 * - `compound`: a multi-morpheme stripping convenience (e.g. qok- = qo- + onset),
 *   not an independently attested morpheme — kept atomic so checkR41 doesn't
 *   misinterpret its tail consonant as a standalone prefix.
 * - `needsContent`: no sourced Hebrew gloss exists anywhere yet (do not invent one).
 * @type {PrefixEntry[]}
 */
export const GRAMMAR_PREFIXES = [
  { eva: 'qo-', surfaceForms: ['qo'], heb: 'וְ', de: 'und/auch', fn: 'Vav conjunctive „und/auch“', ex_eva: 'qokedam', ex_heb: 'וְכְּדָּם', confidenceStars: 4, class: 'conj', mechanical: true, documented: true },
  { eva: 'qok-', surfaceForms: ['qok'], heb: 'וְכְּ', de: 'und wie', fn: null, confidenceStars: null, class: 'conj', mechanical: true, documented: false, compound: true },
  { eva: 'qod-', surfaceForms: ['qod'], heb: 'וְדְּ', de: 'und von', fn: null, confidenceStars: null, class: 'conj', mechanical: true, documented: false, compound: true },
  { eva: 'o-', surfaceForms: ['o'], heb: 'עַ', de: 'auf/bei', fn: 'Ayin „auf/bei/von“', ex_eva: 'okol', ex_heb: 'עַכֹּל', confidenceStars: 4, class: 'conj', mechanical: true, documented: true },
  { eva: 'l-', surfaceForms: ['l'], heb: 'לְ', de: 'zu/für', fn: 'Lamed „zu/für/nach“', ex_eva: 'lchedy', ex_heb: 'לְכְּדֵי', confidenceStars: 4, class: 'prep', mechanical: true, documented: true },
  // heb carries both allomorphs (rich grammar detail); hebShort is the single-form
  // reading used in the simpler Zeichenmapping prefix legend (mapping.data.js).
  { eva: 'd-', surfaceForms: ['d'], heb: 'דְּ/דִּי', hebShort: 'דְּ', de: 'von/aus', fn: 'Aramäisches Relativpräfix „von/dessen/welches“ (R45) — äußerste morphol. Schale; kein D1-Flag wenn d- vor Konsonant', ex_eva: 'dsholdy', ex_heb: 'דְּשׁוֹל+דִּי', confidenceStars: 5, class: 'rel', mechanical: true, documented: true },
  { eva: 'p-', surfaceForms: ['p'], heb: 'פְּ', de: 'Pe-Präfix', fn: 'Pe-Präfix (Nominalkonstrukt)', ex_eva: 'pchedal', ex_heb: 'פְּכֶּדַּל', confidenceStars: 3, class: 'prep', mechanical: true, documented: true },
  // op-/of- is a semantic display gloss for a two-step decomposition (o- then p-), NOT a
  // fused mechanical prefix — o-/p- already strip and validate correctly on their own via
  // checkR41. Keep mechanical:false; do not add this to CONJ_CLASS. (of- only partially
  // decomposes since there is no independent mechanical f- entry — pre-existing, left as-is.)
  { eva: 'op-/of-', surfaceForms: ['op', 'of'], heb: 'עַ+פֶּ', de: 'auf', fn: 'Ayin+Pe: „auf/an dem Mund/Öffnung von“ — astronomischer Koordinatenmarker (R41-Erweiterung per R47)', ex_eva: 'opcheear', ex_heb: 'עַ+פֶּ+כְּ+אֵר', confidenceStars: 3, class: 'conj', mechanical: false, documented: true },
  { eva: 'y-', surfaceForms: ['y'], heb: 'יְ', de: 'Imperfekt 3.Sg.m.', fn: 'Imperfekt 3. Pers. Sg. Mask.', ex_eva: 'yshdal', ex_heb: 'יְשַׁדַּל', confidenceStars: 4, class: 'verb', mechanical: true, documented: true },
  { eva: 't-', surfaceForms: ['t'], heb: 'תָּ', de: 'Imperfekt 3.Sg.f./2.Sg.', fn: 'Imperfekt 3. Pers. Sg. Fem. / 2. Pers.', ex_eva: 'taiir', ex_heb: 'תָּאִיר', confidenceStars: 4, class: 'verb', mechanical: true, documented: true },
  // k-/sh-/she- are long-productive in the lexicon derivation system (PREF_K,
  // PREF_SH/PREF_SHE — README_AUDIT §C) and independently confirmed by the
  // segmentation check (high branching factor), but were missing from this
  // display table. mechanical:false (like op-/of-): documents them without
  // activating PREFIX_STRIPPING/R41-class stripping, which is out of scope here.
  { eva: 'k-', surfaceForms: ['k'], heb: 'כְּ', de: 'wie/als', fn: 'Kaf comparationis „wie/als" — produktives Vergleichspräfix; bereits implizit über qok- (וְכְּ „und wie") etabliert und Basis der PREF_K-Ableitungssektion; Segmentierung: Verzweigungsgrad 84, Support 485; Korpus: 1352 wort-initiale k-Vorkommen', confidenceStars: 4, class: 'prep', mechanical: false, documented: true },
  { eva: 'sh-/she-', surfaceForms: ['sh', 'she'], heb: 'שֶׁ', de: 'der/die/was', fn: 'Mischnische Relativpartikel „der/die/was" — nominalisierende Schale; Basis der PREF_SH/PREF_SHE-Ableitungssektionen; Segmentierung: sh Verzweigungsgrad 97, Support 479; she 74 / 448', ex_eva: 'dsheor', ex_heb: 'דְּשֶׁאוֹר', confidenceStars: 3, class: 'rel', mechanical: false, documented: true },
];

/** Flat prefix strings for mechanical stripping (longest-first for greedy matching). */
export const PREFIX_STRIPPING = GRAMMAR_PREFIXES
  .filter(p => p.mechanical)
  .flatMap(p => p.surfaceForms)
  .sort((a, b) => b.length - a.length);

/** Prefix classification sets for grammar rule checking (R41 protocol). */
export const REL_CLASS  = new Set(GRAMMAR_PREFIXES.filter(p => p.mechanical && p.class === 'rel').flatMap(p => p.surfaceForms));
export const CONJ_CLASS = new Set(GRAMMAR_PREFIXES.filter(p => p.mechanical && p.class === 'conj').flatMap(p => p.surfaceForms));
export const PREP_CLASS = new Set(GRAMMAR_PREFIXES.filter(p => p.mechanical && p.class === 'prep').flatMap(p => p.surfaceForms));

/**
 * Rich display rows only (excludes compound stripping shortcuts and content-less entries)
 * — same 8 rows as before. `documented: true` entries always have real (non-null)
 * heb/de/fn/confidenceStars, so this is cast to a stricter shape for display consumers.
 * @type {(PrefixEntry & { heb: string, de: string, fn: string, confidenceStars: number })[]}
 */
export const GRAMMAR_PREFIXES_DISPLAY = /** @type {any} */ (GRAMMAR_PREFIXES.filter(p => p.documented));

export const VERB_PARADIGM = [
  { eva: 'ykchaiin', heb: 'יְ+כְּ+חַיִּין',   de: 'er wird wie Leben werden',                                                folio: 'f9r',     confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ycheor',   heb: 'יְ+כְּ+אוֹר',    de: 'er wird wie Licht heilen',                                                folio: 'f10r',    confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ykchor',   heb: 'יְ+כְּ+חֹר',     de: 'er heilt die Pupille',                                                    folio: 'f11r P6', confidenceStars: 5,  negative: false, candidate: false },
  { eva: 'ykchy',    heb: 'יְ+כְּ+הִי',     de: 'er wird Blässe zeigen',                                                   folio: 'f11v P2', confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ykaiin',   heb: 'יְ+כְּ+עַיִן',    de: 'er heilt das Auge',                                                       folio: 'f14r P8', confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ykshol',   heb: 'יְ+כְּ+שׁוֹל',    de: 'er wird zu Scheol gehen (negativ)',                                       folio: 'f15r P12',confidenceStars: 4, negative: true,  candidate: false },
  { eva: 'ykair',    heb: 'יְ+כְּ+אִיר',    de: 'er heilt leuchtend (★★ provisorisch — R43: f16r nur 1×)',                folio: 'f16r P1.3', confidenceStars: 2, negative: false, candidate: true },
  { eva: 'tshaiin',  heb: 'תּ+שׁ+עַיִן',    de: 'du wirst das Auge [behandeln/waschen] — Direktbefehl (★★★ Kand.)',       folio: 'f21r P9',   confidenceStars: 3, negative: false, candidate: true },
  { eva: 'ykeechy',  heb: 'יְ+כְּ+אֵ+כְּ+הֵי', de: 'er heilt wie Blässe-Licht (8. y+k-Verb; ★★★ Kand. R43-Frist: 5 Folios)', folio: 'f26r P9',   confidenceStars: 3, negative: false, candidate: true },
];

export const GRAMMAR_SUFFIXES = [
  { eva: '-dy',   heb: 'דִּי',  fn: 'Aramäisch: Genitiv/Relativ „von/dessen“',                                    confidenceStars: 4 },
  { eva: '-dam',  heb: 'דָּם',  fn: '„Blut“ — Zeilenabschluss-Refrain in f57r',                                   confidenceStars: 5 },
  { eva: '-dal',  heb: 'דַּל',  fn: '„schwach/dünn“ — Diagnose-Refrain',                                          confidenceStars: 4 },
  { eva: '-aiin', heb: 'עַיִן', fn: '„Auge“ — diagnostischer Terminus in Suffixposition',                         confidenceStars: 4 },
  { eva: '-ody',  heb: '+דִּי', fn: 'Vokalhelfer + דִּי; Listenregister f57r P.3–P.4',                              confidenceStars: 3 },
  { eva: '-aly',  heb: '+לִי', fn: 'Zodiak-Suffix -aly: Vokalhelfer + lamed + Yod; Sternlabel-Register (R52a)',  confidenceStars: 4 },
  { eva: '-ary',  heb: '+רִי', fn: 'Zodiak-Suffix -ary: Vokalhelfer + resch + Yod; Sternlabel-Register (R52a)',  confidenceStars: 4 },
  { eva: '-t',    heb: 'תָּם',  fn: '„vollständig/ganz" — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden; Basisbeleg shot (sho+-t, 3 Folios, voller Konsens), regelmäßig weiter suffigiert (shoty, shotoly)', confidenceStars: 3 },
  { eva: '-edy',  heb: '+דִּי', fn: '"von/dessen" — e-Vokalhelfer + genitivisch-relativisches -dy; exakte e-Parallele zum bestehenden -ody. Markiert das Wortende der wurzellosen Konnektivformen (qokedy, okedy, qokeedy, chekedy …). Korpus: 1603 Vorkommen / 223 Formen (H-Layer). Von initialem Verbal-/Nominalpräfix unabhängig.', confidenceStars: 3 },
];
