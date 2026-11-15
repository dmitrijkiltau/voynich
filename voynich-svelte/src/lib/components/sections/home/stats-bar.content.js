import { linkFor } from '$lib/i18n/link.js';
import { MODELS, MODEL_COUNT as MODELS_N, TEST_COUNT as TESTS_N, PREREGISTERED_COUNT } from '$lib/components/sections/validierung/model-comparison.data.js';

const MODEL_COUNT = String(MODELS_N);
const TEST_COUNT = String(TESTS_N);
const PREREGISTERED = PREREGISTERED_COUNT;
const HAPAX = /** @type {number} */ (MODELS[0].values.hapax);

/**
 * @typedef {typeof import('$lib').STATS} Stats
 * @typedef {Object} Kpi
 * @property {string} href
 * @property {string | ((s: Stats) => string)} value
 * @property {string} label
 * @property {string | ((s: Stats) => string)} meta
 * @property {(s: Stats) => string} [metaTitle] - tooltip on the meta line
 */

/**
 * Bilingual stats-bar content for the homepage. Resolve via
 * {@link statsBarContent}.
 * @type {Record<'de'|'en', { title: string, kpis: Kpi[] }>}
 */
export const STATS_BAR_CONTENT = {
  de: {
    title: 'Der Forschungsstand in Zahlen',
    kpis: [
      {
        href: linkFor('de', '/validierung?check=model-comparison'),
        value: MODEL_COUNT,
        label: 'Modellvarianten',
        meta: 'gemessen mit denselben sechs Kennzahlen wie das Manuskript',
      },
      {
        href: linkFor('de', '/validierung?check=model-comparison'),
        value: TEST_COUNT,
        label: 'Kontrollierte Tests',
        meta: `${PREREGISTERED} davon vorregistriert`,
      },
      {
        href: linkFor('de', '/validierung?check=model-comparison'),
        value: HAPAX.toLocaleString('de', { minimumFractionDigits: 3 }),
        label: 'Hapax-Anteil des Manuskripts',
        meta: 'von keinem Modell zusammen mit Zipf α erreicht',
      },
      {
        href: linkFor('de', '/folios'),
        value: (s) => String(s.foliosAnalyzed),
        label: 'Folios analysiert',
        meta: (s) => `von ${s.foliosTotal} analysierbaren Seiten`,
      },
    ],
  },
  en: {
    title: 'The state of research in numbers',
    kpis: [
      {
        href: linkFor('en', '/validation?check=model-comparison'),
        value: MODEL_COUNT,
        label: 'Model variants',
        meta: 'measured with the same six statistics as the manuscript',
      },
      {
        href: linkFor('en', '/validation?check=model-comparison'),
        value: TEST_COUNT,
        label: 'Controlled tests',
        meta: `${PREREGISTERED} of them pre-registered`,
      },
      {
        href: linkFor('en', '/validation?check=model-comparison'),
        value: HAPAX.toLocaleString('en', { minimumFractionDigits: 3 }),
        label: 'Hapax share of the manuscript',
        meta: 'not reached by any model together with Zipf α',
      },
      {
        href: linkFor('en', '/folios'),
        value: (s) => String(s.foliosAnalyzed),
        label: 'Folios analyzed',
        meta: (s) => `of ${s.foliosTotal} analyzable pages`,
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
