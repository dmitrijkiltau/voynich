import { redirectArchivedCheck } from '$lib/archived-check-redirect.js';

/** @type {import('./$types').PageServerLoad} */
export function load({ url }) {
	redirectArchivedCheck(url);
}
