import { browser } from '$app/environment';

export const CONSENT_COOKIE = 'voynich_consent';
export const CONSENT_STORAGE_KEY = 'voynich_consent';
export const CONSENT_VERSION = 1;
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Cookie categories a visitor can opt into. `necessary` is always enabled
 * (TTDSG § 25 (2) 1 — technically required cookies are exempt from consent).
 * @typedef {'necessary'|'analytics'|'comfort'} ConsentCategory
 */
export const CONSENT_CATEGORIES = /** @type {ConsentCategory[]} */ (['necessary', 'analytics', 'comfort']);

/**
 * Categories that are currently in use and therefore shown in the banner.
 * Extend this list when new cookie categories are introduced (e.g. analytics),
 * so visitors can opt into them at that point.
 * @type {ConsentCategory[]}
 */
export const ACTIVE_CATEGORIES = ['necessary'];

/** @type {Record<ConsentCategory, boolean>} */
const DEFAULTS = { necessary: true, analytics: false, comfort: false };

/**
 * Module-level consent store (runes). Mirrors the pattern of
 * `i18n/locale.svelte.js`: `resolved` flips once a stored decision has been
 * loaded (browser only); `choice` is true once the visitor has actively saved
 * or rejected a decision, so the banner stops re-prompting.
 */
const _consent = $state({
	resolved: false,
	choice: false,
	open: false,
	categories: { ...DEFAULTS },
});

/** @returns {boolean} true once the stored decision has been loaded (SSR-safe). */
export function isResolved() {
	return _consent.resolved;
}

/** @returns {boolean} true if a consent decision has already been saved. */
export function hasConsent() {
	return _consent.choice;
}

/** @returns {boolean} true while the consent panel is open. */
export function isConsentOpen() {
	return _consent.open;
}

/** Copy of the active categories, e.g. for future analytics gating. */
export function getConsent() {
	return { ..._consent.categories };
}

/**
 * Load a previously stored decision (localStorage first, cookie fallback).
 * A stored payload with a stale `CONSENT_VERSION` is ignored so the banner
 * re-prompts after a consent-model change. No-op on the server.
 */
export function loadConsent() {
	if (!browser || _consent.resolved) return;
	const parsed = readStored();
	if (parsed && parsed.v === CONSENT_VERSION && parsed.c && typeof parsed.c === 'object') {
		const next = { ...DEFAULTS };
		for (const cat of CONSENT_CATEGORIES) {
			if (typeof parsed.c[cat] === 'boolean') next[cat] = parsed.c[cat];
		}
		_consent.categories = next;
		_consent.choice = true;
	}
	_consent.resolved = true;
}

/** @returns {{ c?: Record<string, boolean>, v?: number } | null} */
function readStored() {
	if (!browser) return null;
	try {
		const ls = localStorage.getItem(CONSENT_STORAGE_KEY);
		if (ls) return JSON.parse(ls);
	} catch {
		// ignore storage errors
	}
	const match = document.cookie.split('; ').find((c) => c.startsWith(CONSENT_COOKIE + '='));
	if (match) {
		try {
			return JSON.parse(decodeURIComponent(match.split('=')[1]));
		} catch {
			// ignore malformed cookie
		}
	}
	return null;
}

/**
 * @param {Record<ConsentCategory, boolean>} next
 */
function apply(next) {
	_consent.categories = { ...DEFAULTS, ...next, necessary: true };
	persist();
	_consent.choice = true;
	_consent.open = false;
}

/** Accept all categories. */
export function acceptAll() {
	apply({ necessary: true, analytics: true, comfort: true });
}

/** Keep only the necessary cookie. */
export function rejectAll() {
	apply(DEFAULTS);
}

/**
 * @param {{ analytics?: boolean, comfort?: boolean }} selection
 */
export function saveSelection(selection) {
	apply({ ...DEFAULTS, ...selection });
}

export function openConsent() {
	_consent.open = true;
}

export function closeConsent() {
	_consent.open = false;
}

export function toggleConsent() {
	_consent.open = !_consent.open;
}

function persist() {
	if (!browser) return;
	const payload = JSON.stringify({
		c: _consent.categories,
		v: CONSENT_VERSION,
		saved: Date.now(),
	});
	try {
		localStorage.setItem(CONSENT_STORAGE_KEY, payload);
	} catch {
		// ignore storage errors
	}
	document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(payload)}; path=/; max-age=${CONSENT_MAX_AGE}; samesite=lax`;
}
