import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib';
import { version } from '../../../../../package.json';

export function GET({ params }) {
	const eva = params.eva.toLowerCase();
	const entry = LEXICON.find((/** @type {{ eva: string }} */ e) => e.eva === eva);
	if (!entry) {
		return json({ error: 'not found' }, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
	}
	return json({ version, data: entry }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}
