<script>
	import '../app.css';
	import { goto } from '$app/navigation';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import ContextPanel from '$lib/components/ContextPanel.svelte';
	import CookieConsent from '$lib/components/CookieConsent.svelte';
	import FloatingEvaBar from '$lib/components/FloatingEvaBar.svelte';
	import LandingHeader from '$lib/components/LandingHeader.svelte';
	import SeoLinks from '$lib/components/SeoLinks.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import { setLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import { canonicalize } from '$lib/i18n/link.js';

	let { data, children } = $props();

	function onTranslate() {
		const el = document.getElementById('translator-tool');
		if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		else goto(link('/#translator-tool'));
	}

	let scrollProgress = $state(0);
	let paletteOpen = $state(false);

	const isFolioDetail = $derived(canonicalize($page.url.pathname).startsWith('/folio/'));

	$effect(() => {
		setLocale(data.locale);
		if (browser) document.documentElement.lang = data.locale;
	});

	$effect(() => {
		function updateProgress() {
			const docHeight = document.documentElement.scrollHeight - window.innerHeight;
			scrollProgress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
		}
		window.addEventListener('scroll', updateProgress, { passive: true });
		updateProgress();
		return () => window.removeEventListener('scroll', updateProgress);
	});

	$effect(() => {
		function onKeydown(/** @type {KeyboardEvent} */ e) {
			if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
				e.preventDefault();
				paletteOpen = !paletteOpen;
			}
		}
		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});


</script>

<SeoLinks />

<div class="reading-progress" role="progressbar" aria-valuenow={Math.round(scrollProgress)} aria-valuemin="0" aria-valuemax="100" aria-label={tt('layout.readingProgress')}>
	<div class="reading-progress-fill" style="width: {scrollProgress}%"></div>
</div>

<LandingHeader />

<CommandPalette bind:open={paletteOpen} />

<ContextPanel />

{@render children()}

<FloatingEvaBar bind:input={evaBar.text} hidden={evaBar.hidden} {onTranslate} />

{#if !isFolioDetail}
	<CookieConsent />
{/if}

<style>
	.reading-progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 3px;
		z-index: var(--z-progress);
		background: color-mix(in srgb, var(--ink) 6%, transparent);
		pointer-events: none;

		& .reading-progress-fill {
			height: 100%;
			background: linear-gradient(
				90deg,
				var(--red) 0%,
				color-mix(in srgb, var(--red) 65%, var(--gold)) 100%
			);
			transition: width 60ms linear;
			box-shadow: 0 0 10px color-mix(in srgb, var(--red) 60%, transparent);
		}
	}

	@media print {
		.reading-progress { display: none !important; }
	}
</style>
