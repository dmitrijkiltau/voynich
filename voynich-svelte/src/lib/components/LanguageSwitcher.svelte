<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLocale, tt, setLocale } from '$lib/i18n/locale.svelte.js';
	import { linkFor } from '$lib/i18n/link.js';
	import { persistLocale } from '$lib/i18n/persistence.js';

	const other = $derived(getLocale() === 'en' ? 'de' : 'en');

	function switchLang() {
		const next = other;
		const u = $page.url;
		persistLocale(/** @type {'en'|'de'} */ (next));
		setLocale(/** @type {'en'|'de'} */ (next));
		goto(linkFor(/** @type {'en'|'de'} */ (next), u.pathname) + u.search);
	}
</script>

<button
	type="button"
	class="lang-switch"
	title={tt('lang.switchTo', { lang: tt(`lang.${other}`) })}
	aria-label={tt('lang.switchTo', { lang: tt(`lang.${other}`) })}
	onclick={switchLang}
>{getLocale() === 'en' ? 'EN' : 'DE'}</button>

<style>
	.lang-switch {
		appearance: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--parch-l);
		background: var(--red);
		border: 1px solid var(--red);
		border-radius: var(--radius-full);
		padding: .35rem .75rem .25rem;
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover {
			filter: brightness(1.1);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 2px;
		}
	}
</style>
