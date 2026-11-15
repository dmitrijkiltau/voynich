import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual chrome for the open-problems teaser on the homepage. The entries
 * themselves come from open-problems.data.js (the first three high-severity
 * problems that are still open). Severity and status labels are reused from
 * open-problems.content.js. Resolve via {@link openProblemsTeaserContent}.
 */
export const OPEN_PROBLEMS_TEASER_CONTENT = {
  de: {
    title: 'Hier entsteht neue Arbeit',
    description: 'Die schwersten noch offenen Probleme. Jedes Modell, das sie löst, ist ein Kandidat für die Erklärung des Manuskripts.',
    link: linkFor('de', '/validierung?check=open-problems'),
    linkLabel: '→ Alle offenen Probleme ansehen',
  },
  en: {
    title: 'Where new work happens',
    description: 'The most severe problems that are still open. A model that solves them is a candidate explanation of the manuscript.',
    link: linkFor('en', '/validation?check=open-problems'),
    linkLabel: '→ View all open problems',
  },
};

/**
 * Resolve the teaser chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof OPEN_PROBLEMS_TEASER_CONTENT.en}
 */
export function openProblemsTeaserContent(locale = 'de') {
  return OPEN_PROBLEMS_TEASER_CONTENT[locale] ?? OPEN_PROBLEMS_TEASER_CONTENT.de;
}
