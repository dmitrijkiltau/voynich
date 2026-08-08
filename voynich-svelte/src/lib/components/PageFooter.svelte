<script>
  import { goto } from '$app/navigation';
  import { getStats, pageFooterSubtitle } from '$lib';
  import { FOOTER_CONTENT as C } from '$lib/components/footer.content.js';
  import { getLocale, tt, link } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import Button from '$lib/components/Button.svelte';

  let { subtitle = '', disclaimer = '' } = $props();

  const S = $derived(getStats(getLocale()));
  const resolvedSubtitle = $derived(subtitle || pageFooterSubtitle(getLocale()));

  function exportMarkdown() {
    window.open(link('/decipherment-system.md'), '_blank');
  }
</script>

<footer class="page-footer content-width">
	<div class="footer-actions">
		<Button variant="outline" size="xs" onclick={() => goto(link('/decipherment-system#print'))} title={tt('footer.export.title')}>
			{tt('footer.print')}
		</Button>
		<Button variant="outline" size="xs" onclick={exportMarkdown} title={tt('footer.markdown.title')}>
			{tt('footer.markdown')}
		</Button>
		<Button variant="outline" size="xs" onclick={() => goto(link('/api'))} title={tt('footer.api.title')}>
			{tt('footer.api')}
		</Button>
	</div>

	<p class="footer-ordering">{@html pick(C.orderingHtml, getLocale())}</p>
	<p>{tt('footer.titleLine')} · Version {S.version} · {S.date}</p>
	{#if resolvedSubtitle}
		<p>{@html resolvedSubtitle}</p>
	{/if}
	{#if disclaimer}
		<p class="disclaimer">{@html disclaimer}</p>
	{/if}
	<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">{pick(C.legalLink, getLocale())}</a>
</footer>

<style>
	.page-footer {
		margin-top: 4rem;
		padding: 2rem 1.8rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-xs);
		color: var(--ink-f);
		text-align: center;
		line-height: 1.7;

		& p { margin-bottom: .3rem; }

		& .footer-actions {
			display: flex;
			justify-content: center;
			gap: .4rem;
			margin-bottom: 1.2rem;

			@media print {
				display: none !important;
			}
		}

		& .footer-ordering {
			font-style: italic;
			color: var(--ink-l);
			margin-bottom: .6rem;
		}

		& .legal-link {
			display: inline-block;
			font-size: var(--text-xs);
			color: var(--ink-f);
			text-decoration: none;

			&:hover { color: var(--ink); }
		}
	}
</style>
