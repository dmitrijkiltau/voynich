<script>
	import '../app.css';
	import { STATS } from '$lib';
	import { goto } from '$app/navigation';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import ContextPanel from '$lib/components/ContextPanel.svelte';
	import FloatingEvaBar from '$lib/components/FloatingEvaBar.svelte';
	import LandingHeader from '$lib/components/LandingHeader.svelte';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	let { children } = $props();

	function onTranslate() {
		const el = document.getElementById('translator-tool');
		if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		else goto('/#translator-tool');
	}

	let scrollProgress = $state(0);
	let paletteOpen = $state(false);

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

	// Sync panel open state to a CSS custom property on <html>
	$effect(() => {
		const root = document.documentElement;
		if (contextPanel.open) {
			root.style.setProperty('--context-panel-width', 'var(--context-panel-w)');
			root.style.setProperty('--context-panel-padding', 'var(--context-panel-w)');
		} else {
			root.style.setProperty('--context-panel-width', '0px');
			root.style.setProperty('--context-panel-padding', '0px');
		}
	});
</script>

<svelte:head>
	<title>Voynich Mapping {STATS.version} · {STATS.date}</title>
	<meta
		name="description"
		content="Hypothese: Das Voynich-Manuskript ist ein konsistentes EVA-zu-Hebräisch-Aramäisch-Mapping mit festem Zeichenmapping, Lexikon und Grammatikregeln."
	/>
	<link rel="icon" href="/favicon.svg" />
</svelte:head>

<div class="reading-progress" role="progressbar" aria-valuenow={Math.round(scrollProgress)} aria-valuemin="0" aria-valuemax="100" aria-label="Lesefortschritt">
	<div class="reading-progress-fill" style="width: {scrollProgress}%"></div>
</div>

<LandingHeader />

<CommandPalette bind:open={paletteOpen} />

<ContextPanel />

{@render children()}

<FloatingEvaBar bind:input={evaBar.text} hidden={evaBar.hidden} {onTranslate} />

<style>
	.reading-progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 3px;
		z-index: var(--z-progress);
		background: rgba(0, 0, 0, .06);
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
