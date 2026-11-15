/**
 * Shared state for the validation/api page sidebars so the global header
 * burger menu can render the live sidebar on mobile while the page still
 * drives scrollspy, filtering and section selection.
 */
export const sidebar = $state({
	/** @type {'validation'|'api'|null} */
	page: null,
	/** @type {string} */
	active: '',
	/** @type {string} */
	filter: '',
	/** @type {Array<{ id: string, label: string, archived?: boolean, status: { level: 'pass'|'warn'|'fail'|'neutral'|'pending', label: string } }>} */
	items: [],
	/** @type {import('./components/sections/api/api.data.js').ApiCategory[]} */
	categories: [],
	/** @type {(id: string) => void} */
	onSelect: () => {},
});
