<script>
	import { pushState, replaceState } from '$app/navigation';
	import { STATS } from '$lib';
	import { CONTENT } from '$lib/content.js';
	import TranslatorSection from '$lib/components/sections/TranslatorSection.svelte';
	import MappingSection from '$lib/components/sections/MappingSection.svelte';
	import ReferencesSection from '$lib/components/sections/ReferencesSection.svelte';
	import SummarySection from '$lib/components/sections/SummarySection.svelte';
	import MethodologySection from '$lib/components/sections/MethodologySection.svelte';
	import BacktestSection from '$lib/components/sections/BacktestSection.svelte';
	import WordClassesSection from '$lib/components/sections/WordClassesSection.svelte';
	import LanguageASection from '$lib/components/sections/LanguageASection.svelte';
	import MarginStarsSection from '$lib/components/sections/MarginStarsSection.svelte';
	import GibberishSection from '$lib/components/sections/GibberishSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/OpenProblemsSection.svelte';
	import FloatingEvaBar from '$lib/components/FloatingEvaBar.svelte';

	let evaInput          = $state('');
	let activeSection     = $state('abstract');
	let translatorVisible = $state(false);

	const folioCoverage = Math.round((STATS.foliosAnalyzed / STATS.foliosTotal) * 100);

	function openPalette() {
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	}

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
		const syncFromHash = () => {
			const hashId = window.location.hash.slice(1);
			if (hashId && sections.some((s) => s.id === hashId)) activeSection = hashId;
		};

		const initialHash = window.location.hash.slice(1);
		if (initialHash && sections.some((s) => s.id === initialHash)) {
			activeSection = initialHash;
		} else {
			const current = sections.find((s) => {
				const rect = s.getBoundingClientRect();
				return rect.top <= 180 && rect.bottom > 180;
			});
			if (current) activeSection = current.id;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries.filter((e) => e.isIntersecting);
				if (!visible.length) return;
				// @ts-ignore
				const current = visible.reduce((best, entry) => {
					if (!best) return entry;
					// @ts-ignore
					return Math.abs(entry.boundingClientRect.top) < Math.abs(best.boundingClientRect.top)
						? entry : best;
				}, null);
				if (current) setActiveSection(current.target.id, true);
			},
			{ threshold: [0, 0.15, 0.35, 0.6], rootMargin: '-18% 0px -62% 0px' }
		);

		for (const s of sections) observer.observe(s);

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
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		setActiveSection(id, true);
		if (location.hash !== `#${id}`) pushState(`#${id}`, {});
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

	const NAV_ITEMS = CONTENT.nav;
</script>

<svelte:head>
	<title>Entzifferungsanalyse des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch — Voynich Mapping {STATS.version}</title>
	<meta
		name="description"
		content="Formales Zeichenmapping des Voynich-Manuskripts (EVA → Mischna-Hebräisch / Jüdisch-Aramäisch): {STATS.lexicon} bestätigte Lexeme, {STATS.rules} Grammatikregeln, Rückwärtstest {STATS.backtest}. Transparenter, falsifizierbarer Entzifferungsansatz."
	/>
</svelte:head>

<main class="main-content">
	<!-- ── Hero ─────────────────────────────────────────── -->
	<section class="hero">
		<div class="lbl-xs kicker">Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}</div>
		<h1 class="hero-h1">Die Entschlüsselung des Voynich-Manuskripts: Linguistische Analyse auf Basis hebräisch-aramäischer Wurzeln.</h1>
		<p class="hero-sub">Formales Zeichenmapping EVA → Hebräisch-Aramäisch, ergänzt durch Rückwärtstests und statistische Validierung — ein transparenter, falsifizierbarer Entzifferungsansatz.</p>
		<button class="cmd-bar" onclick={openPalette}>
			<span class="cmd-placeholder">Springe zu Folio (z. B. f4v), suche ein Lexem oder eine Grammatikregel …</span>
			<kbd class="cmd-kbd">⌘K</kbd>
		</button>
	</section>

	<!-- ── KPI Dashboard ─────────────────────────────────── -->
	<section class="kpi-section">
		<div class="kpi-card kpi-card--ring">
			<div class="kpi-ring" style="--pct: {folioCoverage}">
				<div class="kpi-ring-inner">
					<span class="kpi-value">{folioCoverage}%</span>
				</div>
			</div>
			<span class="kpi-label">Analysierte Folios</span>
			<span class="kpi-sub">{STATS.foliosAnalyzed} von {STATS.foliosTotal} Seiten</span>
		</div>
		<div class="kpi-card">
			<span class="kpi-value">{STATS.lexicon}</span>
			<span class="kpi-label">Identifizierte Lexeme</span>
			<span class="kpi-sub">★★★ oder höher bestätigt</span>
		</div>
		<div class="kpi-card">
			<span class="kpi-value">{STATS.rules}</span>
			<span class="kpi-label">Grammatik- & Validierungsregeln</span>
			<span class="kpi-sub">{STATS.validatedRules} unabhängig validiert</span>
		</div>
	</section>

	<!-- ── Gateways ──────────────────────────────────────── -->
	<section class="gateways">
		<div class="gateway-card">
			<h2 class="gateway-title">Folio-Explorer</h2>
			<div class="gateway-chips">
				<span class="chip">Kräuter A</span>
				<span class="chip">Kräuter B</span>
				<span class="chip">Astronomisch</span>
				<span class="chip">Zodiak</span>
				<span class="chip">Biologisch</span>
				<span class="chip">Pharmazeutisch</span>
				<span class="chip">Rezepte</span>
			</div>
			<a href="/folios" class="gateway-cta">Alle Folios durchsuchen →</a>
		</div>
		<div class="gateway-card">
			<h2 class="gateway-title">Wurzel-Lexikon</h2>
			<p class="gateway-desc">Wurzeln, Verbformen und Partikeln mit hebräisch-aramäischer Etymologie und Konfidenzbewertung.</p>
			<a href="/lexikon" class="gateway-cta">Zum Lexikon →</a>
		</div>
		<div class="gateway-card">
			<h2 class="gateway-title">Regelwerk & Grammatik</h2>
			<p class="gateway-desc">Formale Restriktionen und statistische Validierung gegen Pseudo-Übersetzungen.</p>
			<a href="/grammatik" class="gateway-cta">Regeln & Validierung prüfen →</a>
		</div>
	</section>

	<!-- ── Methodische Einführung ─────────────────────────── -->
	<section class="intro-section">
		<h2 class="intro-h2">Wie funktioniert die Entschlüsselung?</h2>
		<div class="intro-grid">
			<div class="intro-text">
				<p>Das EVA-Transkriptionssystem (Extensible Voynich Alphabet) bildet die Grundlage: Jedes EVA-Zeichen wird deterministisch einem hebräischen oder aramäischen Konsonanten zugeordnet, entsprechend dem konsonantischen Schema des Mischna-Hebräischen. Semantische Validierung und Rückwärtstests sichern die Konsistenz — die vollständige Darstellung findet sich in Abschnitt <a href="#methodology">II (Methodik)</a> und <a href="#mapping">IV (Zeichenmapping)</a>.</p>
			</div>
			<div class="intro-table-wrap">
				<table class="mapping-preview">
					<caption class="mapping-caption">Ausgewählte Zeichenzuordnungen EVA → Hebräisch</caption>
					<thead><tr><th>EVA</th><th>Hebräisch</th><th>Name</th></tr></thead>
					<tbody>
						<tr><td class="mono">a</td><td class="heb">אַ</td><td>Alef / Patach</td></tr>
						<tr><td class="mono">o</td><td class="heb">ע/ֹ</td><td>Ayin / Ḥolam</td></tr>
						<tr><td class="mono">ch</td><td class="heb">כ/ח</td><td>Kaf / Ḥet</td></tr>
						<tr><td class="mono">sh</td><td class="heb">שׁ</td><td>Šin</td></tr>
						<tr><td class="mono">k</td><td class="heb">כ</td><td>Kaf (weich)</td></tr>
						<tr><td class="mono">t</td><td class="heb">ת/ט</td><td>Tav / Ṭet</td></tr>
						<tr><td class="mono">y</td><td class="heb">יְ/וֹ</td><td>Yod-Vav</td></tr>
						<tr><td class="mono">d</td><td class="heb">ד</td><td>Dalet</td></tr>
					</tbody>
				</table>
			</div>
		</div>
	</section>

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

	<!-- V. RÜCKWÄRTSTEST -->
	<BacktestSection />

	<!-- VI. REFERENZEN -->
	<ReferencesSection onInsert={insertEva} />

	<!-- VII. WORTKLASSEN -->
	<WordClassesSection />

	<!-- VIII. SPRACHE A -->
	<LanguageASection />

	<!-- IX. RANDSTERNE -->
	<MarginStarsSection />

	<!-- X. GIBBERISH-TEST -->
	<GibberishSection />

	<!-- XI. OFFENE PROBLEME -->
	<OpenProblemsSection />

	<footer class="page-footer">
		<p>Voynich-Manuskript — Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}</p>
		<p class="disclaimer">Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein.<br>
		Konfidenzbewertungen beziehen sich auf Konsistenz im vorliegenden Korpus.</p>
		<div class="footer-links">
			<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">Impressum & Datenschutz</a>
			<span class="footer-sep" aria-hidden="true">·</span>
			<span class="footer-built">Built with Svelte &amp; Open Source</span>
		</div>
	</footer>
</main>

<FloatingEvaBar bind:input={evaInput} onTranslate={() => scrollTo('translator-tool')} hidden={translatorVisible} />

<style>
	/* ── Main content ───────────────────────────────────── */

	.main-content {
		max-width: var(--content-max, 1200px);
		margin: 0 auto;
		padding: 0 2.5rem 6rem;

		@media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
		@media (max-width: 768px)  { padding: 0 1rem 4rem; }
	}

	/* ── Hero ───────────────────────────────────────────── */

	.hero {
		text-align: center;
		padding: 5rem 0 3.5rem;
		border-bottom: 1.5px solid var(--border);
		position: relative;

		&::after {
			content: '✦ ✦ ✦';
			position: absolute;
			bottom: -.7rem;
			left: 50%;
			transform: translateX(-50%);
			padding: 0 .8rem;
			background: var(--parch);
			color: var(--red);
			font-size: .75rem;
			letter-spacing: .4em;
		}

		& .kicker {
			letter-spacing: .22em;
			margin-bottom: 1rem;
		}
	}

	.hero-h1 {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 400;
		line-height: 1.25;
		color: var(--red);
		max-width: 740px;
		margin: 0 auto .9rem;

		@media (max-width: 768px) { font-size: var(--text-xl); }
	}

	.hero-sub {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: var(--text-md);
		color: var(--ink-l);
		max-width: 580px;
		margin: 0 auto 2rem;
		line-height: 1.6;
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

	/* ── KPI Dashboard ───────────────────────────────────── */

	.kpi-section {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		padding: 2.5rem 0;
		border-bottom: 1px solid var(--parch-dk);

		@media (max-width: 640px) { grid-template-columns: 1fr; }
	}

	.kpi-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: .3rem;
		padding: 1.4rem 1rem;
		background: var(--parch-d);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		text-align: center;

		& .kpi-value {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			color: var(--red);
			line-height: 1;
		}

		& .kpi-label {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .1em;
			color: var(--ink-l);
		}

		& .kpi-sub {
			font-size: var(--text-2xs);
			color: var(--ink-f);
			letter-spacing: .05em;
		}
	}

	.kpi-ring {
		--pct: 0;
		width: 80px;
		height: 80px;
		border-radius: 50%;
		background: conic-gradient(var(--red) calc(var(--pct) * 1%), var(--parch-dk) 0);
		display: grid;
		place-items: center;
		margin-bottom: .3rem;
	}

	.kpi-ring-inner {
		width: 62px;
		height: 62px;
		border-radius: 50%;
		background: var(--parch);
		display: grid;
		place-items: center;

		& .kpi-value { font-size: var(--text-md); }
	}

	/* ── Gateways ────────────────────────────────────────── */

	.gateways {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.2rem;
		padding: 2.5rem 0;
		border-bottom: 1px solid var(--parch-dk);

		@media (max-width: 768px) { grid-template-columns: 1fr; }
	}

	.gateway-card {
		display: flex;
		flex-direction: column;
		gap: .8rem;
		padding: 1.5rem 1.2rem;
		background: var(--parch-d);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		border-top: 3px solid var(--red);
	}

	.gateway-title {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 400;
		color: var(--red);
		margin: 0;
	}

	.gateway-desc {
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		color: var(--ink-l);
		line-height: 1.55;
		flex: 1;
		margin: 0;
	}

	.gateway-chips {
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

	.gateway-cta {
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

	/* ── Methodische Einführung ──────────────────────────── */

	.intro-section {
		padding: 3rem 0 2.5rem;
		border-bottom: 1.5px solid var(--border);
	}

	.intro-h2 {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 400;
		color: var(--ink);
		margin: 0 0 1.8rem;
	}

	.intro-grid {
		display: grid;
		grid-template-columns: 1fr 320px;
		gap: 2.5rem;
		align-items: start;

		@media (max-width: 900px) { grid-template-columns: 1fr; }
	}

	.intro-text {
		& p {
			font-family: var(--font-serif);
			font-size: var(--text-base);
			color: var(--ink-l);
			line-height: 1.7;
			margin: 0;

			& a {
				color: var(--red);
				text-decoration: none;

				&:hover { text-decoration: underline; }
			}
		}
	}

	.intro-table-wrap {
		position: sticky;
		top: calc(var(--nav-h, 52px) + 1rem);
	}

	.mapping-preview {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-sm);

		& .mapping-caption {
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .12em;
			color: var(--ink-f);
			text-align: left;
			padding-bottom: .6rem;
			caption-side: top;
		}

		& th {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .08em;
			color: var(--ink-f);
			font-weight: 400;
			text-align: left;
			padding: .3rem .6rem;
			border-bottom: 1.5px solid var(--border);
		}

		& td {
			padding: .35rem .6rem;
			border-bottom: 1px solid var(--parch-dk);
			color: var(--ink-l);
			font-family: var(--font-serif);

			&.mono { font-family: var(--font-mono); color: var(--ink-eva); }
			&.heb  { font-family: var(--font-hebrew); direction: rtl; }
		}

		& tr:last-child td { border-bottom: none; }
	}

	/* ── TOC (print-only) ────────────────────────────────── */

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

			& .toc-dim { opacity: .4; }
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

	.footer-links {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: .6rem;
		flex-wrap: wrap;
		margin-top: .8rem;
	}

	.footer-sep { color: var(--parch-dk); }

	.footer-built {
		font-size: var(--text-sm);
		color: var(--ink-f);
	}

	.legal-link {
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-decoration: none;

		&:hover { color: var(--ink); }
	}

	/* ── Print ──────────────────────────────────────────── */

	@media print {
		.toc { display: block; }
		.main-content { padding: 0; }
	}
</style>
