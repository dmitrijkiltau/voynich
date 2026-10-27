import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual methodological-care content for the homepage. Resolve via
 * {@link methodicalCareContent}.
 */
export const METHODICAL_CARE_CONTENT = {
  de: {
    title: 'Methodische Sorgfalt',
    bodyHtml:
      'Das Entzifferungssystem versteht sich als starke, systematisch überprüfbare Lesehypothese — nicht als bewiesene Entzifferung. Offen dokumentiert bleiben unter anderem eine für freie semitische Morphologie ungewöhnlich schmale Wortlängenverteilung im Korpus, eine noch nicht vollständig formal modellierte Positions-„Slot-Grammatik“ einzelner Zeichen sowie eine bislang fehlende unabhängige Blindvalidierung durch Fachpersonen, die das System zuvor nicht kennen.',
    link: linkFor('de', '/validierung?check=open-problems'),
    linkLabel: '→ Alle offenen Probleme ansehen',
  },
  en: {
    title: 'Methodological care',
    bodyHtml:
      'The decipherment system understands itself as a strong, systematically testable reading hypothesis — not as a proven decipherment. Openly documented remain, among other things, a word-length distribution unusually narrow for free Semitic morphology, a positional \u201Cslot grammar\u201D of individual signs not yet fully modeled formally, and a still-missing independent blind validation by specialists who have not previously seen the system.',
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
