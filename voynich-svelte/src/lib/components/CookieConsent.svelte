<script>
	import { browser } from '$app/environment';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import Button from './Button.svelte';
	import { FOOTER_CONTENT } from './footer.content.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { pick } from '$lib/i18n/messages.js';
	import {
		ACTIVE_CATEGORIES,
		acceptAll,
		closeConsent,
		getConsent,
		hasConsent,
		isConsentOpen,
		isResolved,
		loadConsent,
		openConsent,
		rejectAll,
		saveSelection,
		toggleConsent,
	} from '$lib/consent.svelte.js';

	let categories = $state({ ...getConsent() });
	let panelEl = $state(/** @type {HTMLElement|null} */ (null));
	let fabEl = $state(/** @type {HTMLButtonElement|null} */ (null));
	let reduced = $state(false);
	let wasOpen = $state(false);

	$effect(() => {
		if (browser) loadConsent();
	});

	$effect(() => {
		if (browser && isResolved() && !hasConsent()) openConsent();
	});

	$effect(() => {
		if (!browser) return;
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduced = mq.matches;
		const on = () => (reduced = mq.matches);
		mq.addEventListener('change', on);
		return () => mq.removeEventListener('change', on);
	});

	$effect(() => {
		if (isConsentOpen()) {
			categories = { ...getConsent() };
			requestAnimationFrame(() => panelEl?.focus());
		}
	});

	$effect(() => {
		const open = isConsentOpen();
		if (wasOpen && !open) requestAnimationFrame(() => fabEl?.focus());
		wasOpen = open;
	});

	$effect(() => {
		if (!isConsentOpen()) return;
		function onKeydown(/** @type {KeyboardEvent} */ e) {
			if (e.key === 'Escape') closeConsent();
		}
		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});

	/** @param {'necessary'|'analytics'|'comfort'} cat */
	function toggleCategory(cat) {
		if (cat === 'necessary') return;
		categories[cat] = !categories[cat];
	}
</script>

<button
	class="cc-fab"
	class:hidden={isConsentOpen()}
	bind:this={fabEl}
	type="button"
	aria-label={tt('cookie.ariaIcon')}
	aria-haspopup="dialog"
	aria-expanded={isConsentOpen()}
	onclick={toggleConsent}
>
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5z" />
		<line x1="8.5" y1="8.5" x2="8.51" y2="8.5" />
		<line x1="12" y1="15" x2="12.01" y2="15" />
		<line x1="15.5" y1="12" x2="15.51" y2="12" />
	</svg>
</button>

{#if isConsentOpen()}
	<div
		class="cc-panel"
		bind:this={panelEl}
		role="dialog"
		aria-label={tt('cookie.title')}
		tabindex="-1"
		transition:fly={{ y: 14, duration: reduced ? 0 : 200, easing: cubicOut }}
	>
		<header class="cc-head">
			<h2 class="cc-title">{tt('cookie.title')}</h2>
			<Button variant="ghost" size="icon" shape="square" onclick={closeConsent} aria-label={tt('common.close')}>✕</Button>
		</header>

		<p class="cc-text">{tt('cookie.text')}</p>

		<ul class="cc-cats">
			{#each ACTIVE_CATEGORIES as cat (cat)}
				<li class="cc-cat">
					<label class="cc-cat-row">
						<input
							type="checkbox"
							checked={categories[cat]}
							disabled={cat === 'necessary'}
							onchange={() => toggleCategory(cat)}
						/>
						<span class="cc-cat-name">
							{tt('cookie.' + cat)}
							{#if cat === 'necessary'}
								<span class="cc-cat-note">({tt('cookie.necessaryAlwaysOn')})</span>
							{/if}
						</span>
					</label>
					<span class="cc-cat-desc">{tt('cookie.' + cat + 'Desc')}</span>
				</li>
			{/each}
		</ul>

		<a class="cc-legal" href="https://kiltau.com/legal-notice" target="_blank" rel="noopener noreferrer">
			{pick(FOOTER_CONTENT.legalLink, getLocale())}
		</a>

		<footer class="cc-actions">
			<Button variant="outline" size="sm" onclick={acceptAll}>{tt('cookie.acceptAll')}</Button>
			<Button variant="outline" size="sm" onclick={() => saveSelection(categories)}>{tt('cookie.saveSelection')}</Button>
			<Button variant="outline" size="sm" onclick={rejectAll}>{tt('cookie.rejectAll')}</Button>
		</footer>
	</div>
{/if}

<style>
	.cc-fab {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: calc(var(--z-nav) + 1);
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--parch);
		color: var(--ink);
		box-shadow: var(--shadow-panel);
		cursor: pointer;
		opacity: 1;
		transition: opacity var(--t-norm) ease, background var(--t-norm) ease;

		&.hidden {
			visibility: hidden;
			opacity: 0;
			pointer-events: none;
		}

		&:hover {
			background: var(--parch-d);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 2px;
		}
	}

	.cc-panel {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: var(--z-overlay);
		width: min(22rem, calc(100vw - 2rem));
		max-height: min(85dvh, 32rem);
		overflow-y: auto;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--parch);
		box-shadow: var(--shadow-xl);
		display: grid;
		gap: .75rem;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;

		&::-webkit-scrollbar {
			width: 5px;
		}

		&::-webkit-scrollbar-thumb {
			background: var(--border);
			border-radius: var(--radius-sm);
		}

		& .cc-head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: .5rem;

			& .cc-title {
				margin: 0;
				font-family: var(--font-smallcaps);
				font-size: var(--text-sm);
				letter-spacing: .06em;
				color: var(--ink);
			}
		}

		& .cc-text {
			margin: 0;
			font-size: var(--text-xs);
			line-height: 1.5;
			color: var(--ink-l);
		}

		& .cc-cats {
			margin: 0;
			padding: 0;
			list-style: none;
			display: grid;
			gap: .5rem;

			& .cc-cat {
				padding: .5rem .65rem;
				border: 1px solid var(--parch-dk);
				border-radius: var(--radius-sm);
				background: color-mix(in srgb, var(--parch-d) 35%, var(--parch));
				display: grid;
				gap: .15rem;

				& .cc-cat-row {
					display: flex;
					align-items: center;
					gap: .5rem;
					cursor: pointer;

					& input[type="checkbox"] {
						accent-color: var(--red);
						width: 1rem;
						height: 1rem;
					}

					&:has(input:disabled) {
						cursor: default;
						opacity: .85;
					}

					& .cc-cat-name {
						font-family: var(--font-smallcaps);
						font-size: var(--text-xs);
						letter-spacing: .05em;
						color: var(--ink);

						& .cc-cat-note {
							color: var(--ink-f);
						}
					}
				}

				& .cc-cat-desc {
					font-size: var(--text-xs);
					line-height: 1.45;
					color: var(--ink-f);
				}
			}
		}

		& .cc-legal {
			justify-self: start;
			font-size: var(--text-xs);
			color: var(--red);
			text-decoration: underline;
			text-underline-offset: 2px;

			&:hover {
				color: var(--red-dk);
			}
		}

		& .cc-actions {
			display: flex;
			flex-wrap: wrap;
			gap: .5rem;
		}
	}

	@media print {
		.cc-fab,
		.cc-panel {
			display: none !important;
		}
	}
</style>
