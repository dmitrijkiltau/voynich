/**
 * @typedef {'comp'|'rel'|'conj'|'prep'|'compar'|'verb'|'nominal'|'nominalisierer'} PrefixClass
 * @typedef {{
 *   eva: string, surfaceForms: string[], heb: string|null, de: string|null, fn: string|null,
 *   ex_eva?: string, ex_heb?: string, confidenceStars: number|null, class: PrefixClass,
 *   mechanical: boolean, documented: boolean, compound?: boolean, needsContent?: boolean,
 *   hebShort?: string, r41Slot?: number,
 * }} PrefixEntry
 */

/**
 * Single canonical prefix table. Everything else on this page (PREFIX_STRIPPING,
 * R41_SLOT/R41_RELATIV_SLOT, GRAMMAR_PREFIXES_DISPLAY, and mapping.data.js's
 * PREFIXES) is derived from this array — do not hand-maintain a parallel list.
 * This is also the single source for R41's own slot inventory (OP14 correction,
 * v9.9.3): before this, the mechanical stripping list, R41's class checks and this
 * display table were three independently drifting lists.
 *
 * - `mechanical`: participates in greedy stripping (PREFIX_STRIPPING).
 * - `documented`: appears in the rich display tables (GrammarSection, markdown
 *   "V. Grammatik", the lexicon browser's prefix facet, MorphologyBuilderSection).
 * - `compound`: a multi-morpheme stripping convenience, not an independently attested
 *   morpheme (unused since v9.9.3 — qok-/qod- were the only cases and are now derived
 *   as qo-+k-/qo-+d-, see the two-slot chain that already falls out of r41Slot).
 * - `needsContent`: no sourced Hebrew gloss exists anywhere yet (do not invent one).
 * - `r41Slot`: R41 hierarchy position (0 = outermost), only set when this entry
 *   occupies an R41 shell. Two entries may legitimately share a slot (e.g. `o-`/`qo-`
 *   both fill the "Konjunktion" slot) — checkR41 treats occupying the same slot twice
 *   in one word as the "double occupancy" violation (criterion b), regardless of which
 *   surface forms were used. Entries without `r41Slot` are mechanically stripped (if
 *   `mechanical: true`) but never counted as an R41 shell — this is how `y-`/`t-`
 *   (R3/R4 verbal prefixes) and `p-` (OP-A Randallograph candidate) are excluded.
 * @type {PrefixEntry[]}
 */
export const GRAMMAR_PREFIXES = [
  // op-/of- occupies the OUTERMOST R41 slot (0), not the innermost as originally assumed:
  // corpus check finds 0 instances of anything preceding it (dop-/lop-/oop-/kop- = 0), and
  // its line-initial position rate (11.4 %) is unremarkable — unlike blank p- (70.9 %, see
  // that entry's OP-A note), confirming op-/of- is a genuine bound unit, not p-/f- plus a
  // stray o-. Mechanical since v9.9.3 (was documented-only before): "op"/"of" are 2 chars,
  // sorted ahead of the 1-char "o" in PREFIX_STRIPPING's longest-first order, so o-initial
  // words are unaffected.
  { eva: 'op-/of-', surfaceForms: ['op', 'of'], heb: 'עַ+פֶּ', de: 'auf', fn: 'Ayin+Pe: „auf/an dem Mund/Öffnung von“ — astronomischer Koordinatenmarker (R41-Erweiterung per R47), aber korpusweit verteilt statt auf Quire H beschränkt (343 Belege / 125 Folios, Schwerpunkt Rezeptteil f103–f116)', ex_eva: 'opcheear', ex_heb: 'עַ+פֶּ+כְּ+אֵר', confidenceStars: 3, class: 'comp', mechanical: true, documented: true, r41Slot: 0 },
  // heb carries both allomorphs (rich grammar detail); hebShort is the single-form
  // reading used in the simpler Zeichenmapping prefix legend (mapping.data.js).
  { eva: 'd-', surfaceForms: ['d'], heb: 'דְּ/דִּי', hebShort: 'דְּ', de: 'von/aus', fn: 'Aramäisches Relativpräfix „von/dessen/welches“ (R45) — äußerste der inneren Schalen (darf nur vom Kompositum-Wrapper op-/of- umschlossen werden); kein D1-Flag wenn d- vor Konsonant', ex_eva: 'dsholdy', ex_heb: 'דְּשׁוֹל+דִּי', confidenceStars: 5, class: 'rel', mechanical: true, documented: true, r41Slot: 1 },
  { eva: 'qo-', surfaceForms: ['qo'], heb: 'וְ', de: 'und/auch', fn: 'Vav conjunctive „und/auch“', ex_eva: 'qokedam', ex_heb: 'וְכְּדָּם', confidenceStars: 4, class: 'conj', mechanical: true, documented: true, r41Slot: 2 },
  { eva: 'o-', surfaceForms: ['o'], heb: 'עַ', de: 'auf/bei', fn: 'Ayin „auf/bei/von“', ex_eva: 'okol', ex_heb: 'עַכֹּל', confidenceStars: 4, class: 'conj', mechanical: true, documented: true, r41Slot: 2 },
  { eva: 'l-', surfaceForms: ['l'], heb: 'לְ', de: 'zu/für', fn: 'Lamed „zu/für/nach“', ex_eva: 'lchedy', ex_heb: 'לְכְּדֵי', confidenceStars: 4, class: 'prep', mechanical: true, documented: true, r41Slot: 3 },
  // ol- (R61): its own bound preposition עַל ("über/auf"), sharing l-'s Präposition slot (3) —
  // same "two allomorphs, one slot" precedent as o-/qo- sharing slot 2 above. Two characters,
  // so PREFIX_STRIPPING's longest-first sort already checks it ahead of the generic
  // single-char 'o'/'l' entries with no extra guard code needed (no other 2-char mechanical
  // prefix shares its leading substring). All four corpus examples backing R61 in
  // lexicon.data.js (olaiin, olchdaiin, olsheor, olytol) begin with this exact 'ol' unit.
  { eva: 'ol-', surfaceForms: ['ol'], heb: 'עַל', de: 'über/auf', fn: 'Präposition „über/auf“ — Intensivierungs-/Konfrontationsformel vor einem Ankerwort (R61); teilt sich die Präposition-Schale mit l-', ex_eva: 'oldam', ex_heb: 'עַלדָּם', confidenceStars: 3, class: 'prep', mechanical: true, documented: true, r41Slot: 3 },
  // k- gets its OWN slot (4), sequential after — not merged into — the Präposition slot:
  // l- vor k- 127:2 im Korpus, qo- vor k- 310:0 (beide strikt), k-/t- komplementär (0
  // gestapelte kt-/tk-/okt-/qokt-Belege). Guarded (not `frei`, see stripPrefixes'
  // _isValidKStrip): k-/ch- vor Vokal ist oft Stamm-Allograph (lkeedy 39 vs. leedy 0 vs.
  // lcheedy 9), also nur strippen, wenn der Rest bereits ein Lexikoneintrag ist oder ein
  // Currier-Galgen folgt (ch/sh/ct/ck/cp/cf) — sonst bleibt k Teil der Basiswurzel.
  { eva: 'k-', surfaceForms: ['k'], heb: 'כְּ', de: 'wie/als', fn: 'Kaf comparationis „wie/als“ — produktives Vergleichspräfix, eigener Slot nach der Präposition; bereits implizit über die alte qok--Schreibung (וְכְּ „und wie“, jetzt als qo-+k- gelesen) etabliert und Basis der PREF_K-Ableitungssektion; Segmentierung: Verzweigungsgrad 84, Support 485; Korpus: 1145–1352 wort-initiale k-Vorkommen (transkriptorabhängig)', confidenceStars: 4, class: 'compar', mechanical: true, documented: true, r41Slot: 4 },
  // c- shares k-'s Komparativ slot (R66, grammar-rules.data.js): the c-Bank-Ligatur reads
  // c as the SAME כְּ comparative prefix as k-, just orthographically fused with the
  // following gallows consonant + silent h into one glyph (cth/ckh/cph/cfh — BANK_CLUSTERS,
  // gibberish.utils.js). Guarded like k- (_isValidCStrip): only strip when the remainder
  // still starts with the gallows+h sequence — otherwise c stays part of the base root.
  { eva: 'c-', surfaceForms: ['c'], heb: 'כְּ', de: 'wie/als', fn: 'Kaf comparationis „wie/als“ — Bank-Ligatur-Variante von k- (R66): c + Galgenkonsonant + stummes h wird als EIN Zeichen geschrieben, aber wie k- als Vergleichspräfix vor dem Galgenkonsonanten als erstem Wurzelkonsonanten gelesen', ex_eva: 'cthol', ex_heb: 'כְּתוֹל', confidenceStars: 4, class: 'compar', mechanical: true, documented: true, r41Slot: 4 },
  // BLANKES wortinitiales p-/f- ist OP-A-Randallograph-Kandidat (71,0 % / 31,0 %
  // zeileninitial gegen 14,8 % Baseline) — bewusst KEIN r41Slot. Nicht mit dem
  // op-/of--Wrapper verwechseln: dort ist dasselbe p/f Teil einer positionsunauffälligen
  // Einheit (11,4 % zeileninitial). OP-A bleibt offen: keine automatische Vorab-Normalisierung,
  // p- wird weiterhin mechanisch gestrippt (für R40-Wurzellänge etc.), nur nicht als R41-Schale gezählt.
  // p-, y-, t-: OP-A edge-allograph candidates (71.0 % / 38.7 % / 41.7 % line-initial against a
  // 14.8 % baseline). Stars lowered to 2 in v9.15.0 together with R3/R4; the morphological
  // reading stays listed, the OP-A normalisation before segmentation is still open.
  { eva: 'p-', surfaceForms: ['p'], heb: 'פְּ', de: 'Pe-Präfix', fn: 'Pe-Präfix (Nominalkonstrukt), OP-A-Randallograph-Kandidat: 71,0 % zeileninitial', ex_eva: 'pchedal', ex_heb: 'פְּכֶּדַּל', confidenceStars: 2, class: 'nominal', mechanical: true, documented: true },
  { eva: 'y-', surfaceForms: ['y'], heb: 'יְ', de: 'Imperfekt 3.Sg.m.', fn: 'Imperfekt 3. Pers. Sg. Mask. (R3, Kandidat), OP-A-Randallograph-Kandidat: 38,7 % zeileninitial', ex_eva: 'yshdal', ex_heb: 'יְשַׁדַּל', confidenceStars: 2, class: 'verb', mechanical: true, documented: true },
  { eva: 't-', surfaceForms: ['t'], heb: 'תָּ', de: 'Imperfekt 3.Sg.f./2.Sg.', fn: 'Imperfekt 3. Pers. Sg. Fem. / 2. Pers. (R4, Kandidat), OP-A-Randallograph-Kandidat: 41,7 % zeileninitial', ex_eva: 'taiir', ex_heb: 'תָּאִיר', confidenceStars: 2, class: 'verb', mechanical: true, documented: true },
  // sh-/she- is long-productive in the lexicon derivation system (PREF_SH/PREF_SHE —
  // AUDIT_ARCHIVE §C) and independently confirmed by the segmentation check (high
  // branching factor), but mechanical:false: 0 R41-Auslösungen historisch, kept
  // documentation-only until there's a concrete stripping test case.
  { eva: 'sh-/she-', surfaceForms: ['sh', 'she'], heb: 'שֶׁ', de: 'der/die/was', fn: 'Mischnische Relativpartikel „der/die/was“ — nominalisierende Schale; Basis der PREF_SH/PREF_SHE-Ableitungssektionen; Segmentierung: sh Verzweigungsgrad 97, Support 479; she 74 / 448', ex_eva: 'dsheor', ex_heb: 'דְּשֶׁאוֹר', confidenceStars: 3, class: 'nominalisierer', mechanical: false, documented: true },
];

// Bewusst NICHT enthalten (seit v9.9.3): die fusionierten Formen qok-/qod-. Sie waren nur
// nötig, solange k- keine eigene Schale hatte und der Folgekonsonant sonst als eigenständiges
// Präfix fehlgelesen worden wäre. Mit k-/d- als eigenen r41Slot-Einträgen lösen sie sich von
// selbst als qo-+k- bzw. qo-+d- auf (Empirie: 21/22 qod--Typen lösen als qo-+belegte
// d…-Form auf, qok- durchweg als qo-+k-).

/** Flat prefix strings for mechanical stripping (longest-first for greedy matching). */
export const PREFIX_STRIPPING = GRAMMAR_PREFIXES
  .filter(p => p.mechanical)
  .flatMap(p => p.surfaceForms)
  .sort((a, b) => b.length - a.length);

/**
 * R41 hierarchy slot per mechanically-stripped surface form (0 = outermost). Only
 * entries with `mechanical: true` and a set `r41Slot` participate in R41's
 * ordering/double-occupancy checks (see checkR41 in gibberish.utils.js) — everything
 * else (y-/t- verbal, p- OP-A Randallograph candidate, sh-/she- inactive) is either
 * stripped-but-ignored-by-R41 or not stripped at all.
 * @type {Record<string, number>}
 */
export const R41_SLOT = Object.fromEntries(
  GRAMMAR_PREFIXES
    .filter(p => p.mechanical && p.r41Slot != null)
    .flatMap(p => p.surfaceForms.map(sf => [sf, /** @type {number} */ (p.r41Slot)]))
);

/**
 * The R41 slot number reserved for the Relativ class (d-) — R45 requires it to be the
 * outermost of the "inner" shells (may only be preceded by the Kompositum wrapper,
 * slot 0). Looked up dynamically so it stays correct if the inventory's slot numbering
 * ever changes, instead of a second hardcoded constant.
 * @type {number}
 */
export const R41_RELATIV_SLOT = /** @type {number} */ (GRAMMAR_PREFIXES.find(p => p.class === 'rel')?.r41Slot ?? -1);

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
  { eva: 'ykair',    heb: 'יְ+כְּ+אִיר',    de: 'er heilt leuchtend (★★ provisorisch; R43: f16r nur 1×)',                folio: 'f16r P1.3', confidenceStars: 2, negative: false, candidate: true },
  { eva: 'tshaiin',  heb: 'תּ+שׁ+עַיִן',    de: 'du wirst das Auge [behandeln/waschen]: Direktbefehl (★★★ Kand.)',       folio: 'f21r P9',   confidenceStars: 3, negative: false, candidate: true },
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
  { eva: '-t',    heb: 'תָּם',  fn: '„vollständig/ganz“ — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden; Basisbeleg shot (sho+-t, 3 Folios, voller Konsens), regelmäßig weiter suffigiert (shoty, shotoly)', confidenceStars: 3 },
  { eva: '-edy',  heb: '+דִּי', fn: '„von/dessen“ — e-Vokalhelfer + genitivisch-relativisches -dy; exakte e-Parallele zum bestehenden -ody. Markiert das Wortende der wurzellosen Konnektivformen (qokedy, okedy, qokeedy, chekedy …). Korpus: 1603 Vorkommen / 223 Formen (H-Layer). Von initialem Verbal-/Nominalpräfix unabhängig.', confidenceStars: 3 },
];
