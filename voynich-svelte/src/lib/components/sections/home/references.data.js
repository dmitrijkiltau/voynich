import { pick } from '$lib/i18n/messages.js';

// Verified reference sequences — single source of truth for both HTML and markdown export.
// Entries with `sides` use the two-column antonym-grid layout; others use the single-block layout.
// Ordered by first folio (folio number → recto/verso → sub-page); within a folio, by phrase number.
//
// Title, note and every gloss (`de` on refs and sides) are bilingual `{ de, en }` objects.
// Resolve via {@link refsForLocale}.

/** @typedef {{ de: string, en: string }} L10n */

/**
 * @typedef {{
 *   id: number,
 *   folio: string,
 *   title: L10n,
 *   color: string,
 *   note: L10n,
 *   confidenceStars: number | null,
 *   insert: string,
 *   badge: string,
 *   eva?: string,
 *   heb?: string,
 *   de?: L10n,
 *   sides?: Array<{ eva: string, heb: string, de: L10n }>,
 * }} RefRaw
 */

/**
 * @typedef {{
 *   id: number,
 *   folio: string,
 *   title: string,
 *   color: string,
 *   note: string,
 *   confidenceStars: number | null,
 *   insert: string,
 *   badge: string,
 *   eva?: string,
 *   heb?: string,
 *   de?: string,
 *   sides?: Array<{ eva: string, heb: string, de: string }>,
 * }} RefLocalized
 */

/** @type {RefRaw[]} */
export const REFS = [
  {
    id: 1,
    folio: 'f6v/f7v',
    title: { de: 'Direktionales Antonymenpaar', en: 'Directional antonym pair' },
    color: 'green',
    sides: [
      { eva: 'lor', heb: 'לְאוֹר', de: { de: '„zum Licht / zur Heilung“', en: '“toward the light / toward healing”' } },
      { eva: 'lshol', heb: 'לְשׁוֹל', de: { de: '„zum Tod / zu Scheol“', en: '“toward death / toward Sheol”' } },
    ],
    note: {
      de: 'Identische l-Direktional-Morphologie, entgegengesetzte Semantik. Hauptneufund v5.2. lor ist breit bezeugt (27 Folios); lshol bislang nur als Einzelbeleg (f7v) attestiert.',
      en: 'Identical l-directional morphology, opposite semantics. Major new finding of v5.2. lor is widely attested (27 folios); lshol so far attested only as a single occurrence (f7v).',
    },
    confidenceStars: 4,
    insert: 'lor lshol kaiim',
    badge: '',
  },
  {
    id: 2,
    folio: 'f11r P.6 / f11v P.6',
    title: { de: 'Pupillenheilung & positiver Kolophon', en: 'Pupil healing & positive colophon' },
    color: 'green',
    sides: [
      {
        eva: 'odl · chaiin · ykchor · dair',
        heb: 'דְּ+אִיר · יְ+כְּ+חֹר · חַיִּין · עַ+דַּל',
        de: { de: '„Über die Schwäche — Leben — er heilt die Pupille — der Leuchtende.“', en: '“Over the weakness — life — he heals the pupil — the luminous one.”' },
      },
      {
        eva: 'ycheor · dor · schold=',
        heb: 'שׁ+כֹּ+לֵד · דּוֹר · יְ+כְּ+אוֹר',
        de: { de: '„Er wird wie Licht heilen — Generation — [Schlussformel].“', en: '“He will heal like light — generation — [closing formula].”' },
      },
    ],
    note: {
      de: 'Erster Beleg von ykchor (er heilt die Pupille — 4. Verb im y+k+[Terminus]-Paradigma) und von ycheor= als positivem Schluss-Kolophon. f11v (Borago-Typ) ist das positivste Prognosefolio in Quire B. odl (9 Belege/4 Folios) ist noch nicht als eigener Lexikoneintrag formalisiert. schold an f11v P.6 ist ein 2/4-Segmentierungs-Gleichstand (H/F: schold; C/U: s + chold) — beide Lesarten derzeit gleich gut bezeugt.',
      en: 'First attestation of ykchor (he heals the pupil — 4th verb in the y+k+[terminus] paradigm) and of ycheor= as a positive closing colophon. f11v (Borago type) is the most positive prognostic folio in Quire B. odl (9 attestations/4 folios) is not yet formalized as its own lexicon entry. schold at f11v P.6 is a 2/4 segmentation tie (H/F: schold; C/U: s + chold) — both readings currently equally well attested.',
    },
    confidenceStars: 3,
    insert: 'odl chaiin ykchor dair ycheor',
    badge: '',
  },
  {
    id: 3,
    folio: 'f14r P.8 / f14v P.8',
    title: { de: 'y+k-Paradigma & Blut-Triade', en: 'y+k paradigm & blood triad' },
    color: 'green',
    sides: [
      {
        eva: 'ykaiin',
        heb: 'יְ+כְּ+עַיִן',
        de: { de: '„er heilt das Auge“ — 5. y+k+Terminus-Verb', en: '“he heals the eye” — 5th y+k+terminus verb' },
      },
      {
        eva: 'dol · dair · dam',
        heb: 'דֶּוֶה · דְּ+אִיר · דָּם',
        de: { de: '„Schmerz — das Licht davon — Blut“', en: '“pain — the light thereof — blood”' },
      },
    ],
    note: {
      de: 'ykaiin vervollständigt das y+k+[Terminus]-Paradigma auf fünf klinische Verbformen (Leben, Licht, Pupille, Blässe, Auge). Die Blut-Triade dol·dair·dam (f14v P.8) ist der erste dam-Beleg in Quire B und verbindet f14v mit f3r (Blutpflanze).',
      en: 'ykaiin completes the y+k+[terminus] paradigm to five clinical verb forms (life, light, pupil, pallor, eye). The blood triad dol·dair·dam (f14v P.8) is the first attestation of dam in Quire B and connects f14v with f3r (blood plant).',
    },
    confidenceStars: 5,
    insert: 'ykaiin dol dair dam',
    badge: '',
  },
  {
    id: 4,
    folio: 'f15r / f15v',
    title: { de: 'Bifolio bB2 Abschluss', en: 'Bifolio bB2 conclusion' },
    color: 'green',
    sides: [
      {
        eva: 'qotchor · chaiin · chy · kol · daky=',
        heb: 'קוֹ+תְּ+כֹּר · חַיִּין · כְּהִי · כֹּל · דַּכִּי=',
        de: { de: 'f15r Kolophon: „Zeichen der Pupille — Leben — Blässe — alles — Reinheit“ (positiv-ambivalent)', en: 'f15r colophon: “sign of the pupil — life — pallor — everything — purity” (positive-ambivalent)' },
      },
      {
        eva: 'daiin · cthor · chol · chor=',
        heb: 'דִּין · כְּ+תֹּר · כֹּל · כֹּר=',
        de: { de: 'f15v Kolophon: „Urteil — vollständige Heilung — alles — Pupille“ (positiv)', en: 'f15v colophon: “judgment — complete healing — everything — pupil” (positive)' },
      },
    ],
    note: {
      de: 'soloiin (f15v P.11) = „Arznei für das Auge“ — therapeutisch präzisestes Kompositum im Gesamtkorpus. ykshol (f15r P.12) = erster negativer y+k+Terminus — Paradigma mit 6 Gliedern + Kandidat ykair. Bifolio bB2 (f10r/f10v/f15r/f15v) schließt konsistentes ophthalmologisches Programm ab. qotchor unterliegt einer laufenden OP-A-Prüfung zur Präfix-Klassifikation; Übersetzung bis zur Entscheidung unverändert gültig.',
      en: 'soloiin (f15v P.11) = “medicine for the eye” — the most therapeutically precise compound in the entire corpus. ykshol (f15r P.12) = first negative y+k+terminus — paradigm with 6 members + candidate ykair. Bifolio bB2 (f10r/f10v/f15r/f15v) closes a consistent ophthalmological program. qotchor is subject to an ongoing OP-A review of its prefix classification; the translation remains valid unchanged until that decision.',
    },
    confidenceStars: 5,
    insert: 'soloiin sor cthor chor',
    badge: '',
  },
  {
    id: 5,
    folio: 'f16r / f16v',
    title: { de: 'Bifolio bB1 · Quire-B-Abschluss', en: 'Bifolio bB1 · Quire B conclusion' },
    color: 'green',
    sides: [
      {
        eva: 'saiin · ytaiin=',
        heb: 'יְ+תָּ+עַיִן · שַׂעַיִן',
        de: { de: 'f16r Mini-Kolophon: „Augenarzt — er wird das Auge heilen“ (positiv)', en: 'f16r mini-colophon: “eye physician — he will heal the eye” (positive)' },
      },
      {
        eva: 'sokar · oaorar=',
        heb: 'שׂ+אוֹ+כְּ+אָר · עַ+אַ+אוֹר+אָר',
        de: { de: 'f16v Quire-Kolophon: „Heilungs-Arzt des Lichts — auf das Licht der Heilung“ (positiv)', en: 'f16v quire colophon: “healing physician of the light — onto the light of healing” (positive)' },
      },
    ],
    note: {
      de: 'tchor (תְּ+חֹר) — fem. Pupillen-Heilungsverb, zwei Belege in bB1 bestätigt ★★★★. chkar·chkar (f16v P.6) — erste Doppel-Untersuchungsformel im Corpus. Bifolio bB1 (f9r/f9v/f16r/f16v) vollständig — Quire B abgeschlossen; erster rein positiver Quire-Abschluss im analysierten Corpus. sokar und oaorar sind bislang ausschließlich auf f16v selbst belegt (Kandidatenstatus ★★, weitere Attestierung ausstehend).',
      en: 'tchor (תְּ+חֹר) — fem. pupil-healing verb, two attestations confirmed in bB1 ★★★★. chkar·chkar (f16v P.6) — first double examination formula in the corpus. Bifolio bB1 (f9r/f9v/f16r/f16v) complete — Quire B closed; first purely positive quire conclusion in the analyzed corpus. sokar and oaorar are so far attested exclusively on f16v itself (candidate status ★★, further attestation pending).',
    },
    confidenceStars: 3,
    insert: 'saiin ytaiin sokar oaorar',
    badge: '',
  },
  {
    id: 6,
    folio: 'f18r / f18v',
    title: { de: 'Bifolio bC2 · Quire C', en: 'Bifolio bC2 · Quire C' },
    color: 'green',
    sides: [
      {
        eva: 'or · shaiin · cthor · cthal · okal · dar=',
        heb: 'אוֹר · שַׁ+עַיִן · כְּ+תֹּר · כְּ+תַּ+חַל · עַ+כָּל · דַּר=',
        de: { de: 'f18r Schlusskolophon P.13: „Licht des Auges — vollständige Heilung — wie vollständig — über alles — leuchtend.“ (stark positiv ★★★★★)', en: 'f18r closing colophon P.13: “light of the eye — complete healing — how complete — over everything — luminous.” (strongly positive ★★★★★)' },
      },
      {
        eva: 'yko · dshy · dair · ykol · dom=',
        heb: 'יְ+כוֹ · דְּ+שֵׁי · דְּ+אִיר · יְ+כֹּל · דּוֹם=',
        de: { de: 'f18v Schlusskolophon P.10: „Er wird sich erholen — von der Gabe — der Leuchtende — er heilt alles — Stille/Ende.“ (positiv-neutral, R39-Erstbeleg dom= in Spr. A)', en: 'f18v closing colophon P.10: “he will recover — from the gift — the luminous one — he heals everything — stillness/end.” (positive-neutral, R39 first attestation dom= in Language A)' },
      },
    ],
    note: {
      de: 'f18r: Centaurea montana — stärkstes Schlusskolophon in Quire C; dar·dar (R36-Erstbeleg), doldaiin (Krankheits-Urteil, Corpus-Erstbeleg). f18v: Dracunculus vulgaris — erste zoomorphe Begleitfigur im botanischen Corpus; ykam/ytor Auferstehungsverben; qokchy·qokchy R37-Erstbeleg. R39 (dom=) trägt noch Kandidatenstatus (R43-Frist offen). yko (5 Belege/2 Folios) ist noch nicht als eigener Lexikoneintrag formalisiert.',
      en: 'f18r: Centaurea montana — strongest closing colophon in Quire C; dar·dar (R36 first attestation), doldaiin (judgment of illness, corpus first attestation). f18v: Dracunculus vulgaris — first zoomorphic companion figure in the botanical corpus; ykam/ytor resurrection verbs; qokchy·qokchy R37 first attestation. R39 (dom=) still carries candidate status (R43 deadline open). yko (5 attestations/2 folios) is not yet formalized as its own lexicon entry.',
    },
    confidenceStars: 3,
    insert: 'or shaiin cthor okal dar doldaiin ykam ytor dom',
    badge: '',
  },
  {
    id: 7,
    folio: 'f57r P.9',
    title: { de: 'Die stärkste Ankersequenz', en: 'The strongest anchor sequence' },
    color: 'blue',
    eva: 'sar · al · daiindy',
    heb: 'שַׂר עַל דִּין דִּי',
    de: { de: '„Arzt über — das Urteil dessen“', en: '“physician over — the judgment of that one”' },
    note: {
      de: 'Drei unabhängig bestätigte Wörter + aramäischer Genitiv-Suffix in natürlicher Wortfolge. sar und al sind an dieser Stelle mehrheitskonsentiert; daiindy wird an f57r P.9 nur von einer von drei Transkriptor-Schichten (F) so gelesen (H/C: unsicheres Zeichen an derselben Position) — an f100r (4/4) und f105r (3/3) liegt für das Wort selbst Mehrheitskonsens vor.',
      en: 'Three independently confirmed words + Aramaic genitive suffix in natural word order. sar and al are majority-consented here; at f57r P.9 daiindy is read that way by only one of three transcriber layers (F) (H/C: uncertain character at the same position) — for the word itself there is majority consensus at f100r (4/4) and f105r (3/3).',
    },
    confidenceStars: 4,
    insert: 'sar al daiindy',
    badge: '',
  },
  {
    id: 8,
    folio: 'f72r1',
    title: { de: 'Stier-dunkel · R19/R35 Intensivierung & R52a Minimalpaar', en: 'Bull-dark · R19/R35 intensification & R52a minimal pair' },
    color: 'blue',
    sides: [
      {
        eva: 'otam · otam · chotam',
        heb: 'אוֹת+אָם · אוֹת+אָם · כֹּ+אוֹת+אָם',
        de: { de: '„Zeichen der Mutter — Zeichen der Mutter — wie das Zeichen der Mutter.“ (R19/R35 dreistufige Nominal-Intensivierung)', en: '“sign of the mother — sign of the mother — like the sign of the mother.” (R19/R35 three-stage nominal intensification)' },
      },
      {
        eva: 'okal= · okaly=',
        heb: 'עַ+כָּל / עַ+כָּל+יְ',
        de: { de: '„auf allem“ neben „auf allem (det.)“ — R52a-Minimalpaar: Determinans-y optional (f72r2 S1)', en: '“on everything” beside “on everything (det.)” — R52a minimal pair: determinative-y optional (f72r2 S1)' },
      },
    ],
    note: {
      de: 'Erstes vollständiges Zodiak-Register: R17 ★★★★ (5. Register), R19/R35 ★★★ (Zodiak-Erstbeleg), R50 ★★★★ (2. Register), R52a ★★★★ (4 Folios · 75 Labels · 47%). alef/otalef = erste ikonographische Buchstabenreferenz im Zodiak-Corpus.',
      en: 'First complete zodiac register: R17 ★★★★ (5th register), R19/R35 ★★★ (zodiac first attestation), R50 ★★★★ (2nd register), R52a ★★★★ (4 folios · 75 labels · 47%). alef/otalef = first iconographic letter reference in the zodiac corpus.',
    },
    confidenceStars: 4,
    insert: 'otam otam chotam daiin sheol',
    badge: '',
  },
  {
    id: 9,
    folio: 'f103r P.17',
    title: { de: 'Binäre Prognose-Formel', en: 'Binary prognosis formula' },
    color: 'blue',
    eva: '… or · aiin',
    heb: 'אַיִן · אוֹר',
    de: { de: '„Licht — Nichts.“', en: '“light — nothing.”' },
    note: {
      de: 'Zeilenende-Formel: binäre Prognose (Heilung oder Ausweg-los), identisch mit hippokratisch-arabischem Prognostikon-Schema.',
      en: 'Line-end formula: binary prognosis (healing or no way out), identical to the Hippocratic-Arabic prognosticon schema.',
    },
    confidenceStars: null,
    insert: 'or aiin sheol daiin',
    badge: '',
  },
  {
    id: 10,
    folio: 'f103r P.23',
    title: { de: 'Fünf-Wort-Prognose', en: 'Five-word prognosis' },
    color: 'blue',
    eva: 'daiin · sheckhy · lchedy · chckhy · shol',
    heb: 'שְׁאוֹל · כְּכְּהִי · לְכְּדֵי · שֶׁכְּהִי · דִּין',
    de: { de: '„Das Urteil: [der,] der Blässe zeigt — um [sie] zu behandeln — wie Blässe — Scheol.“', en: '“The judgment: [the one] who shows pallor — in order to treat [it] — like pallor — Sheol.”' },
    note: {
      de: 'Vollständiges hippokratisches Prognose-Schema in fünf Wörtern. sheckhy (124 Belege/19 Folios) ist trotz breiter Attestierung noch nicht formal ins Lexikon aufgenommen — vorrangiger Formalisierungskandidat.',
      en: 'Complete Hippocratic prognosis schema in five words. sheckhy (124 attestations/19 folios) is, despite broad attestation, not yet formally included in the lexicon — priority formalization candidate.',
    },
    confidenceStars: 4,
    insert: 'daiin sheckhy lchedy chckhy shol',
    badge: '',
  },
  {
    id: 11,
    folio: 'f103r P.42',
    title: { de: 'Sterbens-Terminologie', en: 'Dying terminology' },
    color: 'blue',
    eva: 'tshey · sheol · cheolshy · chalal',
    heb: 'חָלָל · [כְּעוֹלְשִׁי] · שְׁאוֹל · תְּשֵׁי',
    de: { de: '„Erschöpfung — Scheol — [wie die Last] — der Sterbende.“', en: '“exhaustion — Sheol — [like the burden] — the dying one.”' },
    note: {
      de: 'Dreifache Prognose: Erschöpfung → Tod → Patient im Sterben. chalal erscheint ausschließlich nach sheol.',
      en: 'Triple prognosis: exhaustion → death → patient dying. chalal appears exclusively after sheol.',
    },
    confidenceStars: null,
    insert: 'tshey sheol cheolshy chalal',
    badge: '',
  },
];

/**
 * Resolve the reference sequences for a locale, returning plain localized
 * copies (title/note/gloss as strings). Safe to render directly.
 * @param {'en'|'de'} [locale]
 * @returns {RefLocalized[]}
 */
export function refsForLocale(locale = 'de') {
  return REFS.map((ref) => {
    const localized = /** @type {RefLocalized} */ ({
      id: ref.id,
      folio: ref.folio,
      title: pick(ref.title, locale),
      color: ref.color,
      note: pick(ref.note, locale),
      confidenceStars: ref.confidenceStars,
      insert: ref.insert,
      badge: ref.badge,
    });
    if ('eva' in ref) {
      localized.eva = ref.eva;
      localized.heb = ref.heb;
      localized.de = pick(ref.de, locale);
    }
    if (ref.sides) {
      localized.sides = ref.sides.map((s) => ({
        eva: s.eva,
        heb: s.heb,
        de: pick(s.de, locale),
      }));
    }
    return localized;
  });
}
