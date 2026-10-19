<script>
	import FrequencyPanel from './FrequencyPanel.svelte';
	import Section from '$lib/components/Section.svelte';
	import { tt } from '$lib/i18n/locale.svelte.js';

	/** @typedef {'words' | 'letters'} FrequencyType */

	const TYPES = /** @type {FrequencyType[]} */ (['words', 'letters']);

	/** Narrow screens show one panel at a time. */
	let activeType = $state(/** @type {FrequencyType} */ ('words'));
</script>

<!-- Mounted only while the lexicon page's "Frequencies" view is active, so the data is fetched on demand. -->
<Section id="lexicon-frequencies" full paddingTop="0" paddingBottom="0">
	<div class="fq-lab">
		<div class="fq-head">
			<p class="fq-intro">{tt('freq.intro')}</p>
			<div class="fq-seg" role="group" aria-label={tt('freq.title')}>
				{#each TYPES as type (type)}
					<button aria-pressed={activeType === type} onclick={() => { activeType = type; }}>{tt('freq.tab.' + type)}</button>
				{/each}
			</div>
		</div>

		<div class="fq-panels">
			{#each TYPES as type (type)}
				<!-- div, not section: the global `section + section` spacing rule (app.css) would offset the second panel. -->
				<div class="fq-panel" class:fq-panel--active={activeType === type} role="region" aria-labelledby="fq-title-{type}">
					<h2 id="fq-title-{type}" class="fq-panel-title">{tt('freq.tab.' + type)}</h2>
					<FrequencyPanel {type} />
				</div>
			{/each}
		</div>
	</div>
</Section>

<style>
	.fq-lab {
		padding: 1.25rem 2.5rem 2rem;
		background: var(--dark-bg);
		color: var(--dark-text);

		@media (max-width: 1200px) { padding-inline: 1.8rem; }
		@media (max-width: 760px) { padding: 1rem; }
	}

	.fq-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: .75rem 1.5rem;
		margin-bottom: 1rem;
	}

	.fq-intro {
		margin: 0;
		max-width: 60rem;
		font-size: var(--text-sm);
		line-height: 1.55;
		color: var(--dark-text-dim);
	}

	.fq-seg {
		display: none;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		overflow: hidden;

		@media (max-width: 900px) { display: inline-flex; }

		& button {
			padding: 2px 12px;
			border: none;
			background: transparent;
			color: var(--dark-text-mid);
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .05em;
			cursor: pointer;
			transition: background var(--t-fast), color var(--t-fast);

			&:hover { color: var(--dark-text); }

			&[aria-pressed='true'] {
				color: var(--dark-text);
				background: color-mix(in srgb, var(--gold) 28%, var(--dark-surface));
			}

			& + button { border-left: 1px solid var(--dark-border); }
		}
	}

	.fq-panels {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;

		@media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
	}

	/* Each panel fills the viewport below the tool bar; its list scrolls inside it. */
	.fq-panel {
		display: flex;
		flex-direction: column;
		height: calc(100dvh - var(--nav-h) - var(--tool-bar-h, 0px) - 2.5rem);
		min-height: 24rem;
		min-width: 0;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		background: var(--dark-surface);
		overflow: hidden;

		@media (max-width: 900px) {
			display: none;

			&.fq-panel--active { display: flex; }
		}
	}

	.fq-panel-title {
		margin: 0;
		padding: .5rem .75rem;
		border-bottom: 1px solid var(--dark-border);
		font-family: var(--font-smallcaps);
		font-size: var(--text-sm);
		font-weight: 400;
		letter-spacing: .08em;
		color: var(--dark-text-dim);

		@media (max-width: 900px) { display: none; }
	}

	@media print {
		.fq-seg { display: none; }
		.fq-panels { grid-template-columns: 1fr 1fr; }
		.fq-panel { display: flex; height: auto; }
	}
</style>
