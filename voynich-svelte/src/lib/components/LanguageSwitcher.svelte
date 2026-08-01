<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLocale, tt, setLocale } from '$lib/i18n/locale.svelte.js';
	import { linkFor } from '$lib/i18n/link.js';
	import { persistLocale } from '$lib/i18n/persistence.js';

	/** @param {string} next */
	function switchLang(next) {
		if (next === getLocale()) return;
		const u = $page.url;
		persistLocale(/** @type {'en'|'de'} */ (next));
		setLocale(/** @type {'en'|'de'} */ (next));
		goto(linkFor(/** @type {'en'|'de'} */ (next), u.pathname) + u.search);
	}
</script>

<div class="lang-switcher" role="group" aria-label={tt('header.lang')}>
	{#each ['en', 'de'] as l (l)}
		<button
			type="button"
			class="lang-btn"
			class:lang-btn--active={getLocale() === l}
			aria-pressed={getLocale() === l}
			aria-label={tt(`lang.${l}`)}
			onclick={() => switchLang(l)}
		>{l === 'en' ? 'EN' : 'DE'}</button>
	{/each}
</div>

<style>
	.lang-switcher {
		display: inline-flex;
		align-items: center;
		gap: .2rem;
		padding: .15rem;
		border: 1px solid var(--parch-dk);
		background: var(--glass-md);
	}

	.lang-btn {
		appearance: none;
		border: none;
		background: none;
		font-family: var(--font-smallcaps);
		font-size: var(--text-mono);
		letter-spacing: .08em;
		color: var(--ink-f);
		padding: .2rem .45rem;
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover {
			color: var(--ink);
		}
	}

	.lang-btn--active {
		color: var(--red);
		background: var(--parch);
	}
</style>
