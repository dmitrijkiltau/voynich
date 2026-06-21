<script>
import { pushState, replaceState, goto } from '$app/navigation';
import { STATS } from '$lib';
	import { CONTENT } from '$lib/content.js';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import TranslatorSection from '$lib/components/sections/TranslatorSection.svelte';
	import MappingSection from '$lib/components/sections/MappingSection.svelte';
	import LexiconSection from '$lib/components/sections/LexiconSection.svelte';
	import GrammarSection from '$lib/components/sections/GrammarSection.svelte';
	import GrammarRulesSection from '$lib/components/sections/GrammarRulesSection.svelte';
	import ReferencesSection from '$lib/components/sections/ReferencesSection.svelte';
	import SummarySection from '$lib/components/sections/SummarySection.svelte';
	import MethodologySection from '$lib/components/sections/MethodologySection.svelte';
	import BacktestSection from '$lib/components/sections/BacktestSection.svelte';
	import WordClassesSection from '$lib/components/sections/WordClassesSection.svelte';
	import LanguageASection from '$lib/components/sections/LanguageASection.svelte';
	import MarginStarsSection from '$lib/components/sections/MarginStarsSection.svelte';
	import GibberishSection from '$lib/components/sections/GibberishSection.svelte';
	import FolioRegister from '$lib/components/FolioRegister.svelte';
	import OpenProblemsSection from '$lib/components/sections/OpenProblemsSection.svelte';
	import FloatingEvaBar from '$lib/components/FloatingEvaBar.svelte';
	let evaInput           = $state('');
	let activeSection      = $state('abstract');
	let menuOpen           = $state(false);
	let lexiconFilter      = $state('');
	let translatorVisible  = $state(false);

	$effect(() => {
		const el = document.querySelector('#translator-tool .eva-input');
		if (!el) return;
		const obs = new IntersectionObserver(
			([entry]) => { translatorVisible = entry.isIntersecting; },
			{ threshold: 0.05 }
		);
		obs.observe(el);
		return () => obs.disconnect();
	});

	// scrollProgress handled by +layout.svelte

	const NAV_ITEMS = CONTENT.nav;
	const NAV_ROUTES = Object.fromEntries(NAV_ITEMS.map(n => [n.id, n.route]));

	const SECTION_SELECTOR = 'main .section[id]';

	/** @param {string} id */
	function setActiveSection(id, updateHash = false) {
		if (!id || activeSection === id) return;
		activeSection = id;
		if (updateHash && location.hash !== `#${id}`) {
			replaceState(`#${id}`, {});
		}
	}

	// Scrollspy via IntersectionObserver
	$effect(() => {
		const sections = [...document.querySelectorAll(SECTION_SELECTOR)];
		const initialHash = window.location.hash.slice(1);
		const syncFromHash = () => {
			const hashId = window.location.hash.slice(1);
			if (hashId && sections.some((section) => section.id === hashId)) {
				activeSection = hashId;
			}
		};

		if (initialHash && sections.some((section) => section.id === initialHash)) {
			activeSection = initialHash;
		} else {
			const current = sections.find((section) => {
				const rect = section.getBoundingClientRect();
				return rect.top <= 180 && rect.bottom > 180;
			});
			if (current) activeSection = current.id;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries.filter((entry) => entry.isIntersecting);
				if (!visible.length) return;

				// @ts-ignore
				const current = visible.reduce((best, entry) => {
					if (!best) return entry;
					// @ts-ignore
					return Math.abs(entry.boundingClientRect.top) < Math.abs(best.boundingClientRect.top)
						? entry
						: best;
				}, null);

				if (current) setActiveSection(current.target.id, true);
			},
			{
				threshold: [0, 0.15, 0.35, 0.6],
				rootMargin: '-18% 0px -62% 0px',
			}
		);

		for (const section of sections) {
			observer.observe(section);
		}

		window.addEventListener('popstate', syncFromHash);
		window.addEventListener('hashchange', syncFromHash);

		return () => {
			observer.disconnect();
			window.removeEventListener('popstate', syncFromHash);
			window.removeEventListener('hashchange', syncFromHash);
		};
	});

	/** @param {string} id */
	function scrollTo(id) {
		const route = NAV_ROUTES[id];
		if (route && route !== '/') {
			goto(route);
			menuOpen = false;
			return;
		}
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		setActiveSection(id, true);
		if (location.hash !== `#${id}`) {
			pushState(`#${id}`, {});
		}
		menuOpen = false;
	}

	/** @param {string} text */
	function insertEva(text) {
		const cur = evaInput;
		evaInput = cur + (cur && !cur.endsWith(' ') ? ' ' : '') + text + ' ';
	}

	/** @param {string} char */
	function insertEvaChar(char) {
		evaInput += char;
	}

	/** @param {string} eva */
	function linkLexiconFilter(eva) {
		lexiconFilter = lexiconFilter === eva ? '' : eva;
		scrollTo('derived');
	}
</script>

<!-- Mobile top bar -->
<header class="mobile-header">
	<span class="mobile-title">Voynich · Mapping-Dokument v{STATS.version}</span>
	<button class="menu-toggle" onclick={() => menuOpen = !menuOpen} aria-label="Navigation öffnen/schließen">
		{menuOpen ? '✕' : '☰'}
	</button>
</header>

<!-- Mobile overlay -->
{#if menuOpen}
	<div class="menu-overlay visible" onclick={() => menuOpen = false} aria-hidden="true"></div>
{/if}

<div class="app-shell">
	<!-- Sidebar -->
	<DashboardSidebar
		bind:activeId={activeSection}
		bind:menuOpen
		navItems={NAV_ITEMS}
		stats={STATS}
		onNavigate={scrollTo}
	/>

	<!-- Main content -->
	<main class="main-content">
		<header class="page-header">
			<div class="lbl-xs kicker">Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}</div>
			<h1>Voynich-Manuskript</h1>
			<div class="subtitle">EVA → Hebräisch-Aramäisch · Zeichenmapping, Lexikon und Grammatikregeln</div>
			<div class="meta-line">
				<span>Sprachen A &amp; B · Folios {STATS.foliosAll}</span>
			</div>
		</header>

		<FolioRegister />

		<!-- Print-only table of contents -->
		<nav class="toc" aria-label="Inhaltsangabe">
			<h2 class="toc-title">Inhaltsangabe</h2>
			<ol class="toc-list">
				{#each NAV_ITEMS as item (item.id)}
					<li class:toc-dim={item.id === 'tool'}>{item.label}</li>
				{/each}
			</ol>
		</nav>

		<!-- I. ZUSAMMENFASSUNG -->
		<SummarySection />

		<!-- II. METHODOLOGIE -->
		<MethodologySection />

		<!-- III. ÜBERSETZER-TOOL -->
		<TranslatorSection bind:input={evaInput} />

		<!-- IV. ZEICHENMAPPING -->
		<MappingSection onInsert={insertEvaChar} />

		<!-- V. LEXIKON -->
		<LexiconSection onInsert={insertEva} bind:filter={lexiconFilter} />

		<!-- VI. GRAMMATIK -->
		<GrammarSection onLinkFilter={linkLexiconFilter} />

		<!-- VII. GRAMMATIKREGELN -->
		<GrammarRulesSection />

		<!-- VIII. RÜCKWÄRTSTEST -->
		<BacktestSection />

		<!-- IX. REFERENZEN -->
		<ReferencesSection onInsert={insertEva} />

		<!-- X. WORTKLASSEN -->
		<WordClassesSection />

		<!-- XI. SPRACHE A -->
		<LanguageASection />

		<!-- XII. RANDSTERNE -->
		<MarginStarsSection />

		<!-- XIII. GIBBERISH-TEST -->
		<GibberishSection />

		<!-- XIV. OFFENE PROBLEME -->
		<OpenProblemsSection />

		<footer class="page-footer">
			<p>Voynich-Manuskript — Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}</p>
			<p>Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}</p>
			<p class="disclaimer">Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein.<br>
			Konfidenzbewertungen beziehen sich auf Konsistenz im vorliegenden Korpus.</p>
			<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">Impressum & Datenschutz</a>
		</footer>
	</main>
</div>

<FloatingEvaBar bind:input={evaInput} onTranslate={() => scrollTo('translator-tool')} hidden={translatorVisible} />

<style>
	/* ── App shell ──────────────────────────────────────── */

	.app-shell {
		display: grid;
		grid-template-columns: var(--sidebar-w) 1fr;
		min-height: 100dvh;
		transition: margin-right var(--t-slower) ease;

		@media (min-width: 1024px) {
			margin-right: var(--context-panel-padding, 0px);
		}

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
			padding-top: var(--nav-h);
		}
	}

	/* ── Sidebar (handled by DashboardSidebar) ─────────── */

	.toc {
		display: none;

		& .toc-title {
			font-family: var(--font-display);
			font-size: 1.4rem;
			font-weight: 400;
			margin-bottom: 1rem;
			border-bottom: 1px solid var(--border);
			padding-bottom: .5rem;
		}

		& .toc-list {
			list-style: none;
			columns: 2;
			gap: 2rem;

			& li {
				padding: .25rem 0;
				font-family: var(--font-smallcaps);
				font-size: var(--text-sm);
				letter-spacing: .06em;
				border-bottom: 1px dotted var(--parch-dk);
			}

			& .toc-dim {
				opacity: .4;
			}
		}
	}

	/* ── Mobile header ──────────────────────────────────── */

	.mobile-header {
		display: none;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: var(--nav-h);
		z-index: var(--z-nav);
		background: var(--parch-d);
		border-bottom: 1px solid var(--border);
		align-items: center;
		padding: 0 1rem;
		gap: .8rem;

		@media (max-width: 768px) { display: flex; }

		& .mobile-title {
			font-family: var(--font-display);
			font-size: var(--text-md);
			color: var(--red);
			flex: 1;
		}

		& .menu-toggle {
			width: 36px;
			height: 36px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: var(--text-md);
			color: var(--ink-l);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius);
			background: rgba(255, 255, 255, .5);
			cursor: pointer;
			transition: all var(--t-norm);

			&:hover {
				background: rgba(255, 255, 255, .8);
				color: var(--ink);
			}
		}
	}

	.menu-overlay {
		display: none;
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, .3);
		z-index: var(--z-sticky);

		@media (max-width: 768px) {
			&.visible { display: block; }
		}
	}

	/* ── Main content ───────────────────────────────────── */

	.main-content {
		min-width: 0;
		padding: 0 2.5rem 6rem;

		@media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
		@media (max-width: 768px)  { padding: 0 1rem 4rem; }
	}

	/* ── Page header ────────────────────────────────────── */

	.page-header {
		text-align: center;
		padding: 6rem 0;
		margin-bottom: 2.8rem;
		border-bottom: 1.5px solid var(--border);
		position: relative;

		&::before, &::after {
			content: '✦ ✦ ✦';
			position: absolute;
			bottom: -.7rem;
			left: 50%;
			transform: translateX(-50%);
			padding: 0 .8rem;
			color: var(--red);
			font-size: .75rem;
			letter-spacing: .4em;
		}

		&::before {
			background: var(--parch);
			filter: blur(4px);
		}

		& .kicker {
			letter-spacing: .22em;
			margin-bottom: .9rem;
		}

		& h1 {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			font-weight: 400;
			line-height: 1.2;
			margin-bottom: .45rem;
			color: var(--red);
		}

		& .subtitle {
			font-family: var(--font-display);
			font-style: italic;
			font-size: var(--text-md);
			color: var(--ink-l);
			margin-bottom: 1.1rem;
		}

		& .meta-line {
			font-size: var(--text-sm);
			color: var(--ink-f);
			letter-spacing: .04em;

			& span { margin: 0 .4rem; }
		}
	}

	/* ── Page footer ────────────────────────────────────── */

	.page-footer {
		margin-top: 4rem;
		padding-top: 2rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-align: center;
		line-height: 1.7;

		& p { margin-bottom: .3rem; }

		& .disclaimer {
			margin-top: .5rem;
			font-size: var(--text-xs);
			opacity: .7;
		}
	}

	.legal-link {
		display: inline-block;
		font-size: var(--text-sm);
		color: var(--color-text);
		text-decoration: none;
	}

	/* ── Reading progress bar ───────────────────────────── */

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

	/* ── Print ──────────────────────────────────────────── */

	@media print {
		.reading-progress,
		.sidebar,
		.mobile-header,
		.menu-overlay,
		.print-btn {
			display: none !important;
		}

		.app-shell {
			display: block;
		}

		.main-content {
			padding: 0;
		}
	}
</style>
