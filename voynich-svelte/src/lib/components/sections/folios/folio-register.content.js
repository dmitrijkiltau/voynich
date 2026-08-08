/**
 * Folio-register section content, localized.
 * @typedef {{
 *   hero: { progressLabel: string },
 *   statCards: Record<string,string>,
 *   legend: Record<string,string>,
 *   filter: { status: string, all: string, search: string, none: string, clear: string, expandAll: string, collapseAll: string },
 *   chipTitleLacuna: string,
 * }} RegisterContent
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
		filter: {
			status:      'Status filtern',
			all:         'Alle',
			search:      'Folio suchen …',
			none:        'Keine Folios gefunden',
			clear:       'Filter zurücksetzen',
			expandAll:   'Alle aufklappen',
			collapseAll: 'Alle einklappen',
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
		filter: {
			status:      'Filter by status',
			all:         'All',
			search:      'Search folio …',
			none:        'No folios found',
			clear:       'Clear filter',
			expandAll:   'Expand all',
			collapseAll: 'Collapse all',
		},
		chipTitleLacuna: 'Folio missing in the manuscript',
	},
};

/** @param {'en'|'de'} [locale] @returns {RegisterContent} */
export function folioRegisterContent(locale = 'de') {
	return FOLIO_REGISTER_CONTENT[locale] ?? FOLIO_REGISTER_CONTENT.de;
}
