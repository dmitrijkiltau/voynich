/**
 * @typedef {'conj'|'rel'|'prep'|'verb'} PrefixClass
 */

/** @type {({ eva: string, heb: string, fn: string, ex_eva?: string, ex_heb?: string, confidenceStars: number, class: PrefixClass })[]} */
export const GRAMMAR_PREFIXES = [
  { eva: 'qo-', heb: 'וְ', fn: 'Vav conjunctive „und/auch“', ex_eva: 'qokedam', ex_heb: 'וְכְּדָּם', confidenceStars: 4, class: 'conj' },
  { eva: 'o-', heb: 'עַ', fn: 'Ayin „auf/bei/von“', ex_eva: 'okol', ex_heb: 'עַכֹּל', confidenceStars: 4, class: 'conj' },
  { eva: 'l-', heb: 'לְ', fn: 'Lamed „zu/für/nach“', ex_eva: 'lchedy', ex_heb: 'לְכְּדֵי', confidenceStars: 4, class: 'prep' },
  { eva: 'd-', heb: 'דְּ/דִּי', fn: 'Aramäisches Relativpräfix „von/dessen/welches“ (R45) — äußerste morphol. Schale; kein D1-Flag wenn d- vor Konsonant', ex_eva: 'dsholdy', ex_heb: 'דְּשׁוֹל+דִּי', confidenceStars: 5, class: 'rel' },
  { eva: 'p-', heb: 'פְּ', fn: 'Pe-Präfix (Nominalkonstrukt)', ex_eva: 'pchedal', ex_heb: 'פְּכֶּדַּל', confidenceStars: 3, class: 'prep' },
  { eva: 'op-/of-', heb: 'עַ+פֶּ', fn: 'Ayin+Pe: „auf/an dem Mund/Öffnung von“ — astronomischer Koordinatenmarker (R41-Erweiterung per R47)', ex_eva: 'opcheear', ex_heb: 'עַ+פֶּ+כְּ+אֵר', confidenceStars: 3, class: 'conj' },
  { eva: 'y-', heb: 'יְ', fn: 'Imperfekt 3. Pers. Sg. Mask.', ex_eva: 'yshdal', ex_heb: 'יְשַׁדַּל', confidenceStars: 4, class: 'verb' },
  { eva: 't-', heb: 'תָּ', fn: 'Imperfekt 3. Pers. Sg. Fem. / 2. Pers.', ex_eva: 'taiir', ex_heb: 'תָּאִיר', confidenceStars: 4, class: 'verb' },
];

/** Flat prefix strings for mechanical stripping (longest-first for greedy matching). Includes compound forms not in GRAMMAR_PREFIXES. */
export const PREFIX_STRIPPING = ['qok', 'qod', 'qo', 'o', 'l', 'd', 'p', 'y', 't', 'v'];

/** Prefix classification sets for grammar rule checking (R41 protocol). */
export const REL_CLASS  = new Set(['d']);
export const CONJ_CLASS = new Set(['qo', 'qok', 'qod', 'o', 'v']);
export const PREP_CLASS = new Set(['l', 'p']);

export const VERB_PARADIGM = [
  { eva: 'ykchaiin', heb: 'יְ+כְּ+חַיִּין', de: 'er wird wie Leben werden',              folio: 'f9r',     confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ycheor',   heb: 'יְ+כְּ+אוֹר',   de: 'er wird wie Licht heilen',               folio: 'f10r',    confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ykchor',   heb: 'יְ+כְּ+חֹר',    de: 'er heilt die Pupille',                   folio: 'f11r P6', confidenceStars: 5,  negative: false, candidate: false },
  { eva: 'ykchy',    heb: 'יְ+כְּ+הִי',    de: 'er wird Blässe zeigen',                  folio: 'f11v P2', confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ykaiin',   heb: 'יְ+כְּ+עַיִן',  de: 'er heilt das Auge',                      folio: 'f14r P8', confidenceStars: 4, negative: false, candidate: false },
  { eva: 'ykshol',   heb: 'יְ+כְּ+שׁוֹל',  de: 'er wird zu Scheol gehen (negativ)',       folio: 'f15r P12',confidenceStars: 4, negative: true,  candidate: false },
  { eva: 'ykair',    heb: 'יְ+כְּ+אִיר',        de: 'er heilt leuchtend (★★ provisorisch — R43: f16r nur 1×)',               folio: 'f16r P1.3', confidenceStars: 2, negative: false, candidate: true },
  { eva: 'tshaiin',  heb: 'תּ+שׁ+עַיִן',       de: 'du wirst das Auge [behandeln/waschen] — Direktbefehl (★★★ Kand.)',       folio: 'f21r P9',   confidenceStars: 3, negative: false, candidate: true },
  { eva: 'ykeechy',  heb: 'יְ+כְּ+אֵ+כְּ+הֵי', de: 'er heilt wie Blässe-Licht (8. y+k-Verb; ★★★ Kand. R43-Frist: 5 Folios)', folio: 'f26r P9',   confidenceStars: 3, negative: false, candidate: true },
];

export const GRAMMAR_SUFFIXES = [
  { eva: '-dy', heb: 'דִּי', fn: 'Aramäisch: Genitiv/Relativ „von/dessen“', confidenceStars: 4 },
  { eva: '-dam', heb: 'דָּם', fn: '„Blut“ — Zeilenabschluss-Refrain in f57r', confidenceStars: 5 },
  { eva: '-dal', heb: 'דַּל', fn: '„schwach/dünn“ — Diagnose-Refrain', confidenceStars: 4 },
  { eva: '-aiin', heb: 'עַיִן', fn: '„Auge“ — diagnostischer Terminus in Suffixposition', confidenceStars: 4 },
  { eva: '-ody', heb: '+דִּי', fn: 'Vokalhelfer + דִּי; Listenregister f57r P.3–P.4', confidenceStars: 3 },
  { eva: '-aly', heb: '+לִי', fn: 'Zodiak-Suffix -aly: Vokalhelfer + lamed + Yod; Sternlabel-Register (R52a)', confidenceStars: 4 },
  { eva: '-ary', heb: '+רִי', fn: 'Zodiak-Suffix -ary: Vokalhelfer + resch + Yod; Sternlabel-Register (R52a)', confidenceStars: 4 },
  { eva: '-t', heb: 'תָּם', fn: '„vollständig/ganz" — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden; Basisbeleg shot (sho+-t, 3 Folios, voller Konsens), regelmäßig weiter suffigiert (shoty, shotoly)', confidenceStars: 3 },
];
