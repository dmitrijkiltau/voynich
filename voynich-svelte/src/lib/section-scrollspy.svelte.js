import { goto } from '$app/navigation';
import { sidebar } from './sidebar.svelte.js';

/**
 * Shared scroll behaviour for the validation/api sidebar pages: both render
 * an overview hero followed by a flat list of anchored sections, keep the
 * URL hash and sidebar highlight in sync while scrolling, and restore the
 * scroll position when a page loads with a hash already in the URL.
 */

/** Restore scroll position for a hash present in the URL on load. Call from `onMount`. */
export function restoreScrollFromHash() {
	const hash = window.location.hash.slice(1);
	if (!hash) return;
	sidebar.active = hash;
	requestAnimationFrame(() => {
		document.getElementById(hash)?.scrollIntoView({ block: 'start' });
	});
}

/**
 * Deterministic scroll-spy: picks the last section whose top has passed the
 * detection line. Avoids the flicker an IntersectionObserver threshold
 * causes when two short sections are briefly in-band at the same time.
 * Call at component top level — tracks whatever reactive state `getIds` reads.
 * @param {() => string[]} getIds - section ids in document order, excluding `overviewId`
 * @param {string} overviewId
 */
export function watchSectionScroll(getIds, overviewId) {
	$effect(() => {
		const targets = /** @type {HTMLElement[]} */ (
			[overviewId, ...getIds()].map((id) => document.getElementById(id)).filter(Boolean)
		);
		if (!targets.length) return;

		function updateActive() {
			const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
			const line = navH + 32;
			let current = targets[0];
			for (const el of targets) {
				if (el.getBoundingClientRect().top - line <= 0) current = el;
				else break;
			}
			sidebar.active = current.id === overviewId ? '' : current.id;
			const hash = current.id === overviewId ? '' : `#${current.id}`;
			if (window.location.hash !== hash) goto(hash || window.location.pathname, { shallow: true, replace: true });
		}

		let ticking = false;
		function onScroll() {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				updateActive();
				ticking = false;
			});
		}

		requestAnimationFrame(updateActive);
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
}

/**
 * Sidebar click handler: highlight, sync the hash, and smooth-scroll to the target.
 * @param {string} id
 * @param {string} overviewId
 */
export function scrollToSection(id, overviewId) {
	sidebar.active = id;
	goto(id ? `#${id}` : window.location.pathname, { shallow: true, replace: true });
	document.getElementById(id || overviewId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
