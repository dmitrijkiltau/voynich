<script>
	import MethodDisclosure from './MethodDisclosure.svelte';

	/**
	 * @typedef {{ title: string, titlePrint?: string, coverageLabel?: string, noteHtml?: string, method?: string, children: import('svelte').Snippet }} Props
	 */
	/** @type {Props} */
	let { title, titlePrint = '', coverageLabel = '', noteHtml = '', method = '', children } = $props();
</script>

<div class="protocol-section">
	<div class="protocol-head protocol-head--wrap">
		<span class="lbl-xs protocol-title" class:no-print={!!titlePrint}>{title}</span>
		{#if titlePrint}
			<span class="lbl-xs protocol-title print-only">{titlePrint}</span>
		{/if}
	</div>

	{#if coverageLabel || noteHtml}
		<div class="cut-phase-note">
			{#if coverageLabel}<div class="coverage-badge">{coverageLabel}</div>{/if}
			{#if noteHtml}<p>{@html noteHtml}</p>{/if}
			{#if method}<MethodDisclosure text={method} />{/if}
		</div>
	{/if}

	{@render children()}
</div>

<style>
	.coverage-badge {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		background: color-mix(in srgb, var(--gold) 8%, transparent);
		border: 1px solid color-mix(in srgb, var(--gold) 25%, transparent);
		padding: .18rem .55rem;
		margin-bottom: .6rem;
	}

	.cut-phase-note {
		padding: .9rem;
		padding-bottom: 0;

		& > p {
			font-size: var(--text-xs);
			line-height: 1.6;
			color: var(--ink-l);
			font-style: italic;
		}
	}

	@media print {
		.cut-phase-note,
		.no-print { display: none !important; }
	}
</style>
