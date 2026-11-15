import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual methodological-care content for the homepage. Resolve via
 * {@link methodicalCareContent}.
 */
export const METHODICAL_CARE_CONTENT = {
  de: {
    title: 'Methodische Sorgfalt',
    lead: 'Keine der geprüften Erklärungen ist bewiesen. Der bisherige Befund in drei Punkten:',
    findings: [
      {
        title: 'Erklärt',
        textHtml: 'Eine verbose Chiffre erklärt die niedrige Entropie und die Positionsbindung des Manuskripts, mit jeder geprüften Klartextsprache.',
      },
      {
        title: 'Offen',
        textHtml: 'Kein Modell erklärt den Hapax-Anteil zusammen mit der Zipf-Steigung.',
      },
      {
        title: 'Archiviert',
        textHtml: `Die hebräischen Lesungen bestehen die Kontrollen nicht. Das Modell ist <a href="${linkFor('de', '/archiv')}">archiviert</a> und dokumentiert nur noch einen Arbeitsstand.`,
      },
    ],
    link: linkFor('de', '/validierung?check=open-problems'),
    linkLabel: '→ Alle offenen Probleme ansehen',
  },
  en: {
    title: 'Methodological care',
    lead: 'None of the explanations tested is proven. The findings so far, in three points:',
    findings: [
      {
        title: 'Explained',
        textHtml: 'A verbose cipher explains the manuscript’s low entropy and positional binding, with every plaintext language tested.',
      },
      {
        title: 'Open',
        textHtml: 'No model explains the hapax share together with the Zipf slope.',
      },
      {
        title: 'Archived',
        textHtml: `The Hebrew readings fail the controls. The model is <a href="${linkFor('en', '/archive')}">archived</a> and only documents work in progress.`,
      },
    ],
    link: linkFor('en', '/validation?check=open-problems'),
    linkLabel: '→ View all open problems',
  },
};

/**
 * Resolve the methodical-care content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof METHODICAL_CARE_CONTENT.en}
 */
export function methodicalCareContent(locale = 'de') {
  return METHODICAL_CARE_CONTENT[locale] ?? METHODICAL_CARE_CONTENT.de;
}
