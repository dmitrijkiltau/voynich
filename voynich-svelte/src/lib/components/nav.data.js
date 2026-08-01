/**
 * @typedef {{ label: string, href: string, match?: string, children?: NavItem[] }} NavItem
 */

/** @type {NavItem[]} */
export const NAV_TREE = [
	{ label: 'Startseite', href: '/' },
	{
		label: 'Folios', href: '/folios', match: '/folio', children: [
			{ label: 'Folio-Register', href: '/folios#folio-register' },
			{ label: 'Sprache A', href: '/folios#language-a' },
		],
	},
	{
		label: 'Lexikon', href: '/lexikon', children: [
			{ label: 'Übersicht', href: '/lexikon#lexicon-filter' },
			{ label: 'Stammwörter', href: '/lexikon#lexicon-stems' },
			{ label: 'Abgeleitete Wörter', href: '/lexikon#lexicon-derived' },
			{ label: 'Häufigkeiten', href: '/lexikon#lexicon-frequencies' },
		],
	},
	{
		label: 'Grammatik', href: '/grammatik', children: [
			{ label: 'Grammatik', href: '/grammatik#grammar' },
			{ label: 'Grammatikregeln', href: '/grammatik#grammar-rules' },
		],
	},
	{
		label: 'Methodik', href: '/methodik', children: [
			{ label: 'Methodik', href: '/methodik#methodology' },
			{ label: 'Zeichenmapping', href: '/methodik#mapping' },
			{ label: 'Wortklassen', href: '/methodik#word-classes' },
			{ label: 'Randsterne', href: '/methodik#margin-stars' },
		],
	},
	{
		label: 'Validierung', href: '/validierung', children: [
			{ label: 'Rückwärtstest', href: '/validierung#backwards-test' },
			{ label: 'CUT-Test', href: '/validierung#cut' },
			{ label: 'Segmentierung', href: '/validierung#segmentation' },
			{ label: 'Edge-Check', href: '/validierung#edge-check' },
			{ label: 'Gibberish-Test', href: '/validierung#gibberish' },
			{ label: 'Wortlänge', href: '/validierung#word-length' },
			{ label: 'Entropie', href: '/validierung#entropy' },
			{ label: 'Offene Probleme', href: '/validierung#open-problems' },
		],
	},
];

/**
 * Leitet die SectionNav-Items ({id, label}) eines Routen-Eintrags
 * aus dessen NAV_TREE-Kindern ab, damit Header-Navigation und
 * In-Page-Nav nicht getrennt gepflegt werden müssen.
 * @param {string} href
 * @returns {Array<{id: string, label: string}>}
 */
export function getSectionNavItems(href) {
	const entry = NAV_TREE.find((item) => item.href === href);
	return (entry?.children ?? [])
		.filter((child) => child.href.includes('#'))
		.map((child) => ({ id: child.href.split('#')[1], label: child.label }));
}
