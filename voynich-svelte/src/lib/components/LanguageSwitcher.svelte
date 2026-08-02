<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLocale, tt, setLocale } from '$lib/i18n/locale.svelte.js';
	import { linkFor } from '$lib/i18n/link.js';
	import { persistLocale } from '$lib/i18n/persistence.js';
	import Button from './Button.svelte';

	const other = $derived(getLocale() === 'en' ? 'de' : 'en');

	function switchLang() {
		const next = other;
		const u = $page.url;
		persistLocale(/** @type {'en'|'de'} */ (next));
		setLocale(/** @type {'en'|'de'} */ (next));
		goto(linkFor(/** @type {'en'|'de'} */ (next), u.pathname) + u.search);
	}
</script>

<Button
	variant="filled"
	shape="pill"
	size="sm"
	title={tt('lang.switchTo', { lang: tt(`lang.${other}`) })}
	aria-label={tt('lang.switchTo', { lang: tt(`lang.${other}`) })}
	onclick={switchLang}
>{getLocale() === 'en' ? 'EN' : 'DE'}</Button>
