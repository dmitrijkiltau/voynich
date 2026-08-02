import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual stats-bar content for the homepage. Resolve via
 * {@link statsBarContent}.
 */
export const STATS_BAR_CONTENT = {
  de: {
    title: 'Das Entzifferungssystem in Zahlen',
    kpis: [
      {
        href: linkFor('de', '/lexikon'),
        value: (/** @type {{ lexicon: number }} */ s) => String(s.lexicon),
        label: 'Bestätigte Lexeme',
        meta: '★★★ oder höher · Multi-Folio-attestiert',
      },
      {
        href: linkFor('de', '/grammatik'),
        value: (/** @type {{ validatedRules: number }} */ s) => String(s.validatedRules),
        label: 'Grammatikregeln',
        meta: (/** @type {{ validatedRules: number, rules: number }} */ s) =>
          `${s.validatedRules} validiert · + ${s.rules - s.validatedRules} Kandidaten mit Bestätigungsfrist`,
      },
      {
        href: linkFor('de', '/validierung#backwards-test'),
        value: (/** @type {{ backtest: string }} */ s) => s.backtest,
        label: 'Rückwärtstest Typ I',
        meta: '10 / 10 · Genuine Prä-Analyse-Vorhersagen',
      },
      {
        href: linkFor('de', '/validierung#backwards-test'),
        value: '0',
        label: 'Falsch-Positive',
        meta: (/** @type {{ backtestTotal: string }} */ s) => `${s.backtestTotal} kontrollierte Rückwärtstests`,
        metaTitle: (/** @type {{ gibberishRate: string }} */ s) =>
          `Wert aus dem Rückwärtstest-Protokoll (Typ I + II), nicht aus dem GibberishTest — dieser ist eine separate Metrik mit eigenem Testwert (${s.gibberishRate}).`,
      },
    ],
  },
  en: {
    title: 'The decipherment system in numbers',
    kpis: [
      {
        href: linkFor('en', '/lexicon'),
        value: (/** @type {{ lexicon: number }} */ s) => String(s.lexicon),
        label: 'Confirmed lexemes',
        meta: '★★★ or higher · attested across multiple folios',
      },
      {
        href: linkFor('en', '/grammar'),
        value: (/** @type {{ validatedRules: number }} */ s) => String(s.validatedRules),
        label: 'Grammar rules',
        meta: (/** @type {{ validatedRules: number, rules: number }} */ s) =>
          `${s.validatedRules} validated · + ${s.rules - s.validatedRules} candidates under confirmation`,
      },
      {
        href: linkFor('en', '/validation#backwards-test'),
        value: (/** @type {{ backtest: string }} */ s) => s.backtest,
        label: 'Backward test type I',
        meta: '10 / 10 · genuine pre-analysis predictions',
      },
      {
        href: linkFor('en', '/validation#backwards-test'),
        value: '0',
        label: 'False positives',
        meta: (/** @type {{ backtestTotal: string }} */ s) => `${s.backtestTotal} controlled backward tests`,
        metaTitle: (/** @type {{ gibberishRate: string }} */ s) =>
          `Value from the backward-test protocol (type I + II), not from the GibberishTest — that is a separate metric with its own test value (${s.gibberishRate}).`,
      },
    ],
  },
};

/**
 * Resolve the stats-bar content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof STATS_BAR_CONTENT.en}
 */
export function statsBarContent(locale = 'de') {
  return STATS_BAR_CONTENT[locale] ?? STATS_BAR_CONTENT.de;
}
