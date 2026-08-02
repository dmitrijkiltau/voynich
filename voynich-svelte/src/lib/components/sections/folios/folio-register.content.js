/**
 * Folio-register section content, localized.
 * @typedef {{ hero: { progressLabel: string }, statCards: Record<string,string>, legend: Record<string,string>, chipTitleLacuna: string }} RegisterContent
 */

/** @type {Record<'de'|'en', RegisterContent>} */
export const FOLIO_REGISTER_CONTENT = {
	de: {
		hero: {
			progressLabel: 'Erstanalyse abgeschlossen',
		},
		statCards: {
			done:      'übersetzt',
			confirmed: 'analysiert',
			partial:   'transkribiert',
			none:      'ausstehend',
			lacuna:    'Lacuna',
		},
		legend: {
			done:      'Übersetzt',
			confirmed: 'Analysiert',
			partial:   'Transkribiert',
			none:      'Ausstehend',
			lacuna:    'Nicht erhalten (Lacuna)',
		},
		chipTitleLacuna: 'Folio fehlt im Manuskript',
	},
	en: {
		hero: {
			progressLabel: 'First analysis complete',
		},
		statCards: {
			done:      'translated',
			confirmed: 'analyzed',
			partial:   'transcribed',
			none:      'pending',
			lacuna:    'Lacuna',
		},
		legend: {
			done:      'Translated',
			confirmed: 'Analyzed',
			partial:   'Transcribed',
			none:      'Pending',
			lacuna:    'Not preserved (Lacuna)',
		},
		chipTitleLacuna: 'Folio missing in the manuscript',
	},
};

/** @param {'en'|'de'} [locale] @returns {RegisterContent} */
export function folioRegisterContent(locale = 'de') {
	return FOLIO_REGISTER_CONTENT[locale] ?? FOLIO_REGISTER_CONTENT.de;
}
