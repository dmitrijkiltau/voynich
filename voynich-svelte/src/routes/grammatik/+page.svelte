<script>
	import { STATS, RULES } from '$lib';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import GrammarRulesSection from '$lib/components/sections/GrammarRulesSection.svelte';
	import GrammarSection from '$lib/components/sections/GrammarSection.svelte';

	const navItems = [
		{ id: 'grammar',       label: 'Grammatik' },
		{ id: 'grammar-rules', label: 'Grammatikregeln' },
	];

	let activeSection = $state('grammar');
	let menuOpen      = $state(false);
</script>

<svelte:head>
	<title>Grammatik — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Grammatikregeln des Voynich-Manuskripts: Präfix-System, Suffix-System, Verb-Paradigma und formale Grammatikregeln (R1–R59)." />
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
			kicker="Voynich-Manuskript · Version {STATS.version}"
			title="Grammatik"
			subtitle="{RULES.length} Regeln ({RULES.filter(r => !r.candidate).length} validiert)"
		/>

		<div class="section" id="grammar">
			<GrammarSection />
		</div>

		<div class="section" id="grammar-rules">
			<GrammarRulesSection />
		</div>

		<PageFooter
			subtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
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

	.page-footer {
		margin-top: 4rem;
		padding-top: 2rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-align: center;
		line-height: 1.7;

		& p { margin-bottom: .3rem; }
	}

	.legal-link {
		display: inline-block;
		font-size: var(--text-sm);
		color: var(--color-text);
		text-decoration: none;
	}

	@media print {
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>
