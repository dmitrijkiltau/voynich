import { redirect } from '@sveltejs/kit';
import { ARCHIVED_CHECKS } from '$lib/components/sections/validierung/validation.data.js';
import { linkFor, localeFromPath } from '$lib/i18n/link.js';

/**
 * Old links to a test of the archived model (`/validation?check=cut`) lead to the
 * archive's own validation page now. Called from the load function of both
 * validation routes; does nothing for the model-independent checks.
 * @param {URL} url
 */
export function redirectArchivedCheck(url) {
	const check = url.searchParams.get('check');
	if (check && ARCHIVED_CHECKS.includes(check)) {
		redirect(308, linkFor(localeFromPath(url.pathname), `/archive/validation?check=${check}`));
	}
}
