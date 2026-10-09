import { FOLIO_PAGES, LACUNA } from './folio.data.js';
import { folioSlug } from '$lib/eva-utils.js';

const _folios = /** @type {Record<string, any>} */ (
  import.meta.glob('../../../folios/*.json', { eager: true })
);

/** @param {string} pageId @returns {any} */
function getFolioData(pageId) {
  const mod = _folios[`../../../folios/${folioSlug(pageId)}.json`];
  return mod ? (mod.default ?? mod) : null;
}

/** @param {string} pageId @returns {string} */
function st(pageId) {
  if (LACUNA.has(pageId)) return 'lacuna';
  const data = getFolioData(pageId);
  if (!data) return 'none';
  if (data.iconographic) return 'confirmed';
  return 'partial';
}

export const SECTION_HUE = /** @type {Record<string,string>} */ ({
  q01:'green', q02:'green', q03:'green', q04:'green', q05:'green',
  q06:'green', q07:'green',
  q08:'blue',  q09:'blue',
  q10:'gold',  q11:'gold',  q12:'gold',  q13:'gold',
  q14:'red',
  q15:'blue',  q16:'blue',  q17:'blue',  q18:'blue',  q19:'blue',
  q20:'red',
});

export const SECTION_GLYPH = /** @type {Record<string,string>} */ ({
  q01:'✿', q02:'✿', q03:'✿', q04:'✿', q05:'✿', q06:'✿', q07:'✿',
  q08:'☽', q09:'✦',
  q10:'◎', q11:'◎', q12:'◎', q13:'◎',
  q14:'⊕',
  q15:'⚗', q16:'⚗', q17:'⚗', q18:'⚗', q19:'⚗',
  q20:'★',
});

const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X',
               'XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];

export const ST_LABEL = /** @type {Record<string,string>} */ ({
  done:      'übersetzt',
  confirmed: 'analysiert',
  partial:   'transkribiert',
  none:      'ausstehend',
  lacuna:    'nicht erhalten',
});

/**
 * One folio as the register shows it: status plus the few facts the register
 * filters and searches by (Currier language, identified plant/content).
 * @param {string} pageId
 * @returns {{ id: string, label: string, st: string, lang: 'A' | 'B' | null, name: string, taxon: string }}
 */
function registerPage(pageId) {
  const data = LACUNA.has(pageId) ? null : getFolioData(pageId);
  const lang = data?.languageClass;
  return {
    id:    pageId,
    label: pageId.slice(1),
    st:    st(pageId),
    lang:  lang === 'A' || lang === 'B' ? lang : null,
    name:  data?.analysis?.contentLabel ?? '',
    taxon: data?.analysis?.botanicalId ?? '',
  };
}

export const quires = FOLIO_PAGES.map((q, i) => {
  const pages      = q.pages.map(registerPage);
  const done       = pages.filter(p => p.st === 'done').length;
  const confirmed  = pages.filter(p => p.st === 'confirmed').length;
  const partial    = pages.filter(p => p.st === 'partial').length;
  const lacuna     = pages.filter(p => p.st === 'lacuna').length;
  const transcribed = done + confirmed + partial;
  const total      = pages.length;
  const analyzable = total - lacuna;
  return {
    ...q,
    hue:      SECTION_HUE[q.q]   ?? 'none',
    glyph:    SECTION_GLYPH[q.q] ?? '',
    roman:    ROMAN[i],
    pages, done, confirmed, partial, transcribed, lacuna, total, analyzable,
    pctDone:      analyzable ? (done      / analyzable) * 100 : 0,
    pctConfirmed: analyzable ? (confirmed / analyzable) * 100 : 0,
    pctPartial:   analyzable ? (partial   / analyzable) * 100 : 0,
  };
});

export const totals = (() => {
  const totalPages      = quires.reduce((s, q) => s + q.total,      0);
  const totalDone       = quires.reduce((s, q) => s + q.done,       0);
  const totalConfirmed  = quires.reduce((s, q) => s + q.confirmed,  0);
  const totalPartial    = quires.reduce((s, q) => s + q.partial,    0);
  const totalTranscribed = quires.reduce((s, q) => s + q.transcribed, 0);
  const totalLacuna     = quires.reduce((s, q) => s + q.lacuna,     0);
  const totalAnalyzable = totalPages - totalLacuna;
  const totalNone       = totalTranscribed - totalDone - totalConfirmed;
  return {
    totalPages,
    totalDone,
    totalConfirmed,
    totalPartial,
    totalTranscribed,
    totalLacuna,
    totalAnalyzable,
    totalNone,
    pctDone:      (totalDone      / totalAnalyzable) * 100,
    pctConfirmed: (totalConfirmed / totalAnalyzable) * 100,
    pctPartial:   (totalPartial   / totalAnalyzable) * 100,
    pctAnalyzed:  ((totalDone + totalConfirmed) / totalAnalyzable) * 100,
  };
})();

/** Flat list of every folio page with its derived status. */
export const allPages = quires.flatMap(q => q.pages);

/** Folio and first-analysis counts per Currier language. */
export const LANGUAGE_TOTALS = Object.fromEntries(
  /** @type {const} */ (['A', 'B']).map(lang => {
    const pages = allPages.filter(p => p.lang === lang);
    return [lang, { total: pages.length, analyzed: pages.filter(p => p.st === 'done' || p.st === 'confirmed').length }];
  })
);

/**
 * The manuscript divided into section clusters (Herbal, Astronomical, Zodiac,
 * Biological, Cosmological, Pharmaceutical, Recipes/Stars), each grouping its
 * quires. Stats are aggregated across the cluster's folios.
 */
export const SECTION_CLUSTERS = [
  { id: 'herbal',         label: { de: 'Kräuter',          en: 'Herbal' },          hue: 'green',  glyph: '✿', qs: ['q01','q02','q03','q04','q05','q06','q07'] },
  { id: 'astronomical',   label: { de: 'Astronomisch',     en: 'Astronomical' },    hue: 'blue',   glyph: '☽', qs: ['q08'] },
  { id: 'zodiac',         label: { de: 'Zodiak',           en: 'Zodiac' },          hue: 'violet', glyph: '✦', qs: ['q09'] },
  { id: 'biological',     label: { de: 'Biologisch',       en: 'Biological' },      hue: 'gold',   glyph: '◎', qs: ['q10','q11','q12','q13'] },
  { id: 'cosmological',   label: { de: 'Kosmologisch',     en: 'Cosmological' },    hue: 'red',    glyph: '⊕', qs: ['q14'] },
  { id: 'pharmaceutical', label: { de: 'Pharmazeutisch',   en: 'Pharmaceutical' },  hue: 'teal',   glyph: '⚗', qs: ['q15','q16','q17','q18','q19'] },
  { id: 'recipes',        label: { de: 'Rezepte/Sterne',   en: 'Recipes/Stars' },   hue: 'red',    glyph: '★', qs: ['q20'] },
].map(cluster => {
  const memberQuires = cluster.qs.flatMap(q => {
    const match = quires.find(x => x.q === q);
    return match ? [match] : [];
  });
  const pages = memberQuires.flatMap(q => q.pages);
  const done      = pages.filter(p => p.st === 'done').length;
  const confirmed = pages.filter(p => p.st === 'confirmed').length;
  const partial   = pages.filter(p => p.st === 'partial').length;
  const lacuna    = pages.filter(p => p.st === 'lacuna').length;
  const analyzable = pages.length - lacuna;
  return {
    ...cluster,
    quires: memberQuires,
    pages,
    done,
    confirmed,
    partial,
    lacuna,
    analyzable,
    transcribed: done + confirmed + partial,
    pctDone:      analyzable ? (done      / analyzable) * 100 : 0,
    pctConfirmed: analyzable ? (confirmed / analyzable) * 100 : 0,
    pctPartial:   analyzable ? (partial   / analyzable) * 100 : 0,
  };
});

/** @param {string} pageId @returns {any} */
export function getFolioPageData(pageId) {
  return getFolioData(pageId);
}

/** @type {Record<string, { de: string, en: string }>} */
export const REGISTER_LABEL = {
  herbal:             { de: 'Herbal',                 en: 'Herbal' },
  'herbal-schematic': { de: 'Herbal (schematisch)',   en: 'Herbal (schematic)' },
  astronomical:       { de: 'Astronomisch',           en: 'Astronomical' },
  zodiac:             { de: 'Zodiak',                 en: 'Zodiac' },
  balneological:      { de: 'Balneologisch',          en: 'Balneological' },
  pharmaceutical:     { de: 'Pharmazeutisch',         en: 'Pharmaceutical' },
  declarative:        { de: 'Deklarativ',             en: 'Declarative' },
  cosmological:       { de: 'Kosmologisch',           en: 'Cosmological' },
};

/** @type {Record<string, { de: string, en: string }>} */
export const MORPH_LABELS = {
  radix:       { de: 'RADIX',        en: 'RADIX' },
  caulis:      { de: 'CAULIS',       en: 'CAULIS' },
  folia:       { de: 'FOLIA',        en: 'FOLIA' },
  flosFructus: { de: 'FLOS/FRUCTUS', en: 'FLOS/FRUCTUS' },
  coloring:    { de: 'Färbung',      en: 'Coloration' },
};
