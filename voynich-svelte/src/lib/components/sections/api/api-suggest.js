/**
 * "Did you mean" for unknown /api/* paths: finds the documented endpoint a
 * mistyped or misplaced path most likely meant.
 */

/** @param {string} path @returns {string[]} segments after the leading "api" */
const segments = (path) => path.split('/').filter(Boolean).slice(1);

/**
 * Levenshtein distance between two strings.
 * @param {string} a
 * @param {string} b
 */
function editDistance(a, b) {
	let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		const cur = [i];
		for (let j = 1; j <= b.length; j++) {
			cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
		}
		prev = cur;
	}
	return prev[b.length];
}

/**
 * Closest documented endpoint for an unknown API path, with route parameters
 * (`:eva`, `:slug`, …) filled from the request. Two passes:
 * 1. the endpoint matches the END of the request (extra leading segments, as in
 *    /api/validation/zipf → /api/zipf), fewest extra segments wins;
 * 2. otherwise the smallest edit distance over the whole path (typos such as
 *    /api/lexikon/daiin → /api/lexicon/daiin), only if it stays within 30 % of
 *    the endpoint's fixed (non-parameter) characters, since parameters match anything.
 * Matching ignores case; parameter values keep the request's spelling.
 * @param {string} pathname - requested path, e.g. "/api/validation/zipf"
 * @param {string[]} patterns - documented paths, e.g. "/api/lexicon/:eva"
 * @returns {string | null}
 */
export function suggestApiPath(pathname, patterns) {
	const raw = segments(pathname);
	const req = raw.map((s) => s.toLowerCase());
	if (!req.length) return null;

	/** @type {{ path: string, extra: number } | null} */
	let tail = null;
	/** @type {{ path: string, distance: number } | null} */
	let near = null;

	for (const pattern of patterns) {
		const pat = segments(pattern);

		const offset = req.length - pat.length;
		if (offset >= 0 && pat.every((s, i) => s.startsWith(':') || s === req[offset + i])) {
			const path = `/api/${pat.map((s, i) => (s.startsWith(':') ? raw[offset + i] : s)).join('/')}`;
			if (!tail || offset < tail.extra) tail = { path, extra: offset };
		}

		if (pat.some((s, i) => s.startsWith(':') && req[i] === undefined)) continue;
		const distance = editDistance(req.join('/'), pat.map((s, i) => (s.startsWith(':') ? req[i] : s)).join('/'));
		const fixed = pat.filter((s) => !s.startsWith(':')).join('/').length;
		const limit = Math.max(1, Math.floor(fixed * 0.3));
		if (distance <= limit && (!near || distance < near.distance)) {
			near = { path: `/api/${pat.map((s, i) => (s.startsWith(':') ? raw[i] : s)).join('/')}`, distance };
		}
	}

	return tail?.path ?? near?.path ?? null;
}
