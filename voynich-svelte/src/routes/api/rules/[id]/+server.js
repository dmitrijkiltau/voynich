import { json } from '@sveltejs/kit';
import { RULES } from '$lib/components/sections/archive/model.js';
import { version } from '../../../../../package.json';

export function GET({ params }) {
	const id = params.id;
	const rule = RULES.find((/** @type {{ id: string }} */ r) => r.id.toLowerCase() === id.toLowerCase());
	if (!rule) {
		return json({ error: 'not found' }, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
	}
	return json({ version, data: rule }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}
