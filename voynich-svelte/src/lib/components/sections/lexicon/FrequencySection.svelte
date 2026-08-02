<script>
	import FrequencyPanel from './FrequencyPanel.svelte';
	import { tt } from '$lib/i18n/locale.svelte.js';

	let activeTab = $state('words');
	let visible = $state(false);

	const TABS = [
		{ id: 'words', label: () => tt('freq.tab.words') },
		{ id: 'letters', label: () => tt('freq.tab.letters') },
	];

	/** @param {HTMLElement} node */
	function loadWhenVisible(node) {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					visible = true;
					observer.disconnect();
				}
			},
			{ rootMargin: '400px' }
		);
		observer.observe(node);
		return {
			destroy() {
				observer.disconnect();
			},
		};
	}

	// Printing needs the panels mounted even if the section was never scrolled into view.
	$effect(() => {
		const expandForPrint = () => { visible = true; };
		window.addEventListener('beforeprint', expandForPrint);
		return () => window.removeEventListener('beforeprint', expandForPrint);
	});
</script>

<section class="section" id="lexicon-frequencies" use:loadWhenVisible>
	<h2>{tt('freq.title')}</h2>
	<p class="intro">{tt('freq.intro')}</p>

	<div class="tab-bar">
		{#each TABS as tab ('tab-btn-' + tab.id)}
			<button
				class="tab-btn"
				class:tab-btn-active={activeTab === tab.id}
				onclick={() => { activeTab = tab.id; }}
			>{tab.label()}</button>
		{/each}
	</div>

	{#if visible}
		<div class="panels">
			<div class="panel" class:panel-active={activeTab === 'words'}>
				<h3 class="panel-title">{tt('freq.tab.words')}</h3>
				<FrequencyPanel type="words" />
			</div>
			<div class="panel" class:panel-active={activeTab === 'letters'}>
				<h3 class="panel-title">{tt('freq.tab.letters')}</h3>
				<FrequencyPanel type="letters" />
			</div>
		</div>
	{:else}
		<p class="loading">{tt('freq.loading')}</p>
	{/if}
</section>

<style>
	#lexicon-frequencies {
		container-type: inline-size;
	}

	.intro {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-bottom: 1rem;
		max-width: 48rem;
	}

	.tab-bar {
		display: flex;
		gap: .25rem;
		margin-bottom: .75rem;
		flex-wrap: wrap;

		@container (min-width: 768px) {
			display: none;
		}
	}

	.tab-btn {
		padding: .35rem .85rem;
		font-size: var(--text-xs);
		font-family: var(--font-serif);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--glass-md);
		color: var(--ink-l);
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover {
			background: var(--glass-xl);
			color: var(--ink);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 1px;
		}
	}

	.tab-btn-active {
		background: var(--parch-l) !important;
		border-color: var(--parch-dk) !important;
		color: var(--ink) !important;
	}

	.panels {
		display: grid;
		grid-template-columns: 1fr;
		gap: 2rem;

		@container (min-width: 768px) {
			grid-template-columns: 1fr 1fr;
		}
	}

	.panel {
		display: none;
		min-width: 0;

		@container (min-width: 768px) {
			display: block;
		}
	}

	.panel-active {
		display: block;
	}

	.panel-title {
		font-size: var(--text-lg);
		margin-bottom: .5rem;

		@container (min-width: 768px) {
			display: none;
		}
	}

	.loading {
		font-style: italic;
		color: var(--ink-f);
		font-size: var(--text-xs);
	}

	@media print {
		.tab-bar { display: none; }
		.panels { grid-template-columns: 1fr 1fr; }
		.panel { display: block; }
	}
</style>
