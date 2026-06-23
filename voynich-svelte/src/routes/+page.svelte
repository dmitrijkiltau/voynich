<script>
	import { STATS, FOLIO_SECTIONS } from '$lib';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import TranslatorSection from '$lib/components/sections/home/TranslatorSection.svelte';
	import ReferencesSection from '$lib/components/sections/home/ReferencesSection.svelte';
	import SummarySection from '$lib/components/sections/home/SummarySection.svelte';
	import GibberishSection from '$lib/components/sections/home/GibberishSection.svelte';
	import MorphologyBuilder from '$lib/components/sections/home/MorphologyBuilder.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	const navItems = [
		{ id: 'abstract',        label: 'Zusammenfassung' },
		{ id: 'translator-tool', label: 'Übersetzer' },
		{ id: 'morphology',      label: 'Morphologie' },
		{ id: 'references',      label: 'Referenzen' },
		{ id: 'gibberish',       label: 'Gibberish-Test' },
	];

	let activeSection = $state('abstract');
	let menuOpen      = $state(false);

	function openPalette() {
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	}

	$effect(() => {
		const el = document.querySelector('#translator-tool .eva-input');
		if (!el) return;
		const obs = new IntersectionObserver(
			([entry]) => { evaBar.hidden = entry.isIntersecting; },
			{ threshold: 0.05 }
		);
		obs.observe(el);
		return () => obs.disconnect();
	});

	$effect(() => {
		const sections = [...document.querySelectorAll('main .section[id]')];
		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries.filter(e => e.isIntersecting);
				if (!visible.length) return;
				// @ts-ignore
				const current = visible.reduce((best, entry) => {
					if (!best) return entry;
					// @ts-ignore
					return Math.abs(entry.boundingClientRect.top) < Math.abs(best.boundingClientRect.top)
						? entry : best;
				}, null);
				if (current) activeSection = current.target.id;
			},
			{ threshold: [0, 0.15, 0.35, 0.6], rootMargin: '-18% 0px -62% 0px' }
		);
		for (const s of sections) observer.observe(s);
		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<title>Entzifferungsanalyse des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch — Voynich Mapping {STATS.version}</title>
	<meta
		name="description"
		content="Formales Zeichenmapping des Voynich-Manuskripts (EVA → Mischna-Hebräisch / Jüdisch-Aramäisch): {STATS.lexicon} bestätigte Lexeme, {STATS.rules} Grammatikregeln, Rückwärtstest {STATS.backtest}. Transparenter, falsifizierbarer Entzifferungsansatz."
	/>
</svelte:head>

<div class="app-shell">
	<DashboardSidebar
		bind:activeId={activeSection}
		bind:menuOpen
		{navItems}
		stats={STATS}
		onNavigate={(/** @type {string} */ id) => {
			document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
			activeSection = id;
			menuOpen = false;
		}}
	/>

	<main class="main-content">
		<PageHeader
			kicker="Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}"
			title="Die Entschlüsselung des Voynich-Manuskripts"
			subtitle="Linguistische Analyse auf Basis hebräisch-aramäischer Wurzeln"
		/>

		<button class="cmd-bar" onclick={openPalette}>
			<span class="cmd-placeholder">Springe zu Folio (z. B. f4v), suche ein Lexem oder eine Grammatikregel …</span>
			<kbd class="cmd-kbd">⌘K</kbd>
		</button>

		<div class="overview">
			<div class="ov-card">
				<div class="ov-kpi">
					<div class="kpi-ring" style="--pct: {STATS.folioCoverage}">
						<div class="kpi-ring-inner"><span class="ov-num">{STATS.folioCoverage}%</span></div>
					</div>
				</div>
				<h2 class="ov-title">Folio-Explorer</h2>
				<p class="ov-meta">Analysierte Folios · {STATS.foliosAnalyzed} von {STATS.foliosTotal}</p>
				<div class="ov-chips">
					{#each FOLIO_SECTIONS as section, i ('section-' + i)}
						<span class="chip">{section}</span>
					{/each}
				</div>
				<a href="/folios" class="ov-cta">Alle Folios durchsuchen →</a>
			</div>
			<div class="ov-card">
				<div class="ov-kpi">
					<span class="ov-num">{STATS.lexicon}</span>
				</div>
				<h2 class="ov-title">Wurzel-Lexikon</h2>
				<p class="ov-meta">Identifizierte Lexeme · ★★★ oder höher bestätigt</p>
				<p class="ov-desc">Wurzeln, Verbformen und Partikeln mit hebräisch-aramäischer Etymologie und Konfidenzbewertung.</p>
				<a href="/lexikon" class="ov-cta">Zum Lexikon →</a>
			</div>
			<div class="ov-card">
				<div class="ov-kpi">
					<span class="ov-num">{STATS.rules}</span>
				</div>
				<h2 class="ov-title">Regelwerk & Grammatik</h2>
				<p class="ov-meta">Grammatik- & Validierungsregeln · {STATS.validatedRules} unabhängig validiert</p>
				<p class="ov-desc">Formale Restriktionen und statistische Validierung gegen Pseudo-Übersetzungen.</p>
				<a href="/grammatik" class="ov-cta">Regeln & Validierung prüfen →</a>
			</div>
		</div>

		<SummarySection />

		<TranslatorSection bind:input={evaBar.text} />

		<section class="section" id="morphology">
			<h2>Morphologie-Baukasten</h2>
			<MorphologyBuilder />
		</section>

		<ReferencesSection onInsert={evaBar.insert} />

		<GibberishSection />

		<PageFooter
			subtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
			disclaimer="Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein.<br>
		Konfidenzbewertungen beziehen sich auf Konsistenz im vorliegenden Korpus."
		/>
	</main>
</div>


<style>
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
		}
	}

	.main-content {
		min-width: 0;
		padding: 0 2.5rem 6rem;

		@media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
		@media (max-width: 768px)  { padding: 0 1rem 4rem; }
	}

	.cmd-bar {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
		width: min(540px, 90%);
		padding: .75rem 1rem;
		background: var(--parch-d);
		border: 1.5px solid var(--border);
		border-radius: var(--radius-lg);
		cursor: pointer;
		transition: all var(--t-norm);
		font-family: var(--font-serif);
		margin: 1.5rem auto 2rem;
		display: flex;

		&:hover {
			border-color: var(--gold);
			background: rgba(255, 255, 255, .7);
			box-shadow: 0 2px 12px rgba(0, 0, 0, .08);
		}

		& .cmd-placeholder {
			flex: 1;
			text-align: left;
			font-size: var(--text-sm);
			color: var(--ink-f);
		}

		& .cmd-kbd {
			font-family: var(--font-mono);
			font-size: var(--text-xs);
			color: var(--ink-f);
			background: var(--parch);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius);
			padding: .15rem .4rem;
			white-space: nowrap;
		}
	}

	.overview {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.2rem;
		padding: 0 0 2.5rem;
		border-bottom: 1px solid var(--parch-dk);

		@media (max-width: 768px) { grid-template-columns: 1fr; }
	}

	.ov-card {
		display: flex;
		flex-direction: column;
		gap: .7rem;
		padding: 1.5rem 1.2rem;
		background: var(--parch-d);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		border-top: 3px solid var(--red);
	}

	.ov-kpi {
		display: flex;
		justify-content: center;
		align-items: center;
		padding-bottom: .2rem;
	}

	.ov-num {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		color: var(--red);
		line-height: 1;
	}

	.kpi-ring {
		--pct: 0;
		width: 74px;
		height: 74px;
		border-radius: 50%;
		background: conic-gradient(var(--red) calc(var(--pct) * 1%), var(--parch-dk) 0);
		display: grid;
		place-items: center;
	}

	.kpi-ring-inner {
		width: 58px;
		height: 58px;
		border-radius: 50%;
		background: var(--parch);
		display: grid;
		place-items: center;

		& .ov-num { font-size: var(--text-md); }
	}

	.ov-title {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 400;
		color: var(--red);
		margin: 0;
	}

	.ov-meta {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .08em;
		color: var(--ink-f);
		margin: 0;
	}

	.ov-desc {
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		color: var(--ink-l);
		line-height: 1.55;
		flex: 1;
		margin: 0;
	}

	.ov-chips {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
		flex: 1;
	}

	.chip {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .08em;
		padding: .2rem .55rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		color: var(--ink-l);
		background: rgba(255, 255, 255, .4);
	}

	.ov-cta {
		display: inline-block;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		color: var(--red);
		text-decoration: none;
		border-top: 1px dotted var(--parch-dk);
		padding-top: .7rem;
		margin-top: auto;
		transition: color var(--t-norm);

		&:hover { color: var(--red-dk); }
	}

	@media print {
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>
