<script>
  import { goto } from '$app/navigation';
  import { STATS, PAGE_FOOTER_SUBTITLE } from '$lib';
  import { FOOTER_CONTENT as C } from '$lib/components/footer.content.js';
  import Button from '$lib/components/Button.svelte';

  let { subtitle = PAGE_FOOTER_SUBTITLE, disclaimer = '' } = $props();

  function exportMarkdown() {
    window.open('/voynich-entzifferungssystem.md', '_blank');
  }
</script>

<footer class="page-footer">
	<div class="footer-actions">
		<Button variant="outline" size="xs" onclick={() => goto('/voynich-entzifferungssystem#print')} title="Exportieren oder drucken">
			Drucken
		</Button>
		<Button variant="outline" size="xs" onclick={exportMarkdown} title="Markdown-Export in neuem Tab öffnen">
			Markdown
		</Button>
		<Button variant="outline" size="xs" onclick={() => goto('/api')} title="REST-API-Endpunkte">
			API
		</Button>
	</div>

	<p class="footer-ordering">{@html C.orderingHtml}</p>
	<p>Voynich-Manuskript Entzifferungssystem · Version {STATS.version} · {STATS.date}</p>
	{#if subtitle}
		<p>{@html subtitle}</p>
	{/if}
	{#if disclaimer}
		<p class="disclaimer">{@html disclaimer}</p>
	{/if}
	<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">{C.legalLink}</a>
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

	.footer-actions {
		display: flex;
		justify-content: center;
		gap: .4rem;
		margin-bottom: 1.2rem;
	}

	.footer-ordering {
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: .6rem;
	}

	.legal-link {
		display: inline-block;
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-decoration: none;

		&:hover { color: var(--ink); }
	}

	@media print {
		.footer-actions { display: none !important; }
	}
</style>