<script>
  import { STATS } from "$lib";

  let { subtitle = '', disclaimer = '' } = $props();
</script>

<footer class="page-footer">
	<p>Voynich-Manuskript Mapping · Version {STATS.version} · {STATS.date}</p>
	{#if subtitle}
		<p>{@html subtitle}</p>
	{/if}
	{#if disclaimer}
		<p class="disclaimer">{@html disclaimer}</p>
	{/if}
	<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">Impressum & Datenschutz</a>
</footer>

<style>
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
		color: var(--ink-f);
		text-decoration: none;

		&:hover { color: var(--ink); }
	}
</style>