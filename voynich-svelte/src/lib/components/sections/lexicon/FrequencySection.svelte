<script>
	import FrequencyPanel from './FrequencyPanel.svelte';

	let activeTab = $state('words');

	const TABS = [
		{ id: 'words', label: 'Wörter' },
		{ id: 'letters', label: 'Buchstaben' },
	];
</script>

<section class="section" id="lexicon-frequencies">
	<h2>Häufigkeiten</h2>
	<p class="intro">Häufigste EVA-Wörter und Buchstabenkombinationen im gesamten Korpus (gewichtet nach Paragraphen-Vorkommen). Bigramme und Trigramme sind Buchstabenkombinationen ab Länge 2 bzw. 3.</p>

	<div class="tab-bar">
		{#each TABS as tab ('tab-btn-' + tab.id)}
			<button
				class="tab-btn"
				class:tab-btn-active={activeTab === tab.id}
				onclick={() => { activeTab = tab.id; }}
			>{tab.label}</button>
		{/each}
	</div>

	<div class="panels">
		<div class="panel" class:panel-active={activeTab === 'words'}>
			<h3 class="panel-title">Wörter</h3>
			<FrequencyPanel type="words" />
		</div>
		<div class="panel" class:panel-active={activeTab === 'letters'}>
			<h3 class="panel-title">Buchstaben</h3>
			<FrequencyPanel type="letters" />
		</div>
	</div>
</section>

<style>
	#lexicon-frequencies {
		container-type: inline-size;
	}

	.intro {
		font-size: var(--text-sm);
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
		font-size: var(--text-sm);
		font-family: var(--font-serif);
		border: 1px solid var(--border);
		background: rgba(255, 255, 255, .5);
		color: var(--ink-l);
		cursor: pointer;
		transition: all var(--t-fast);

		&:hover {
			background: rgba(255, 255, 255, .9);
			color: var(--ink);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 1px;
		}
	}

	.tab-btn-active {
		background: var(--parch-d) !important;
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

	@media print {
		.tab-bar { display: none; }
		.panels { grid-template-columns: 1fr 1fr; }
		.panel { display: block; }
	}
</style>
