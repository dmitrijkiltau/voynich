<script>
  import { goto } from '$app/navigation';
  import { getStats, pageFooterSubtitle } from '$lib';
  import { FOOTER_CONTENT as C } from '$lib/components/footer.content.js';
  import { getLocale, tt, link } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';
  import Button from '$lib/components/Button.svelte';
  import { page } from '$app/state';
  import { isArchivedPath } from '$lib/components/nav.data.js';

  let { subtitle = '', disclaimer = '' } = $props();

  const S = $derived(getStats(getLocale()));
  const resolvedSubtitle = $derived(subtitle || pageFooterSubtitle(getLocale()));

  // Archived pages print and export the archive's own document.
  const archived = $derived(isArchivedPath(page.url.pathname));
  const documentPath = $derived(archived ? '/archive/system' : '/decipherment-system');

  function exportMarkdown() {
    window.open(link(`${documentPath}.md`), '_blank');
  }
</script>

<footer class="page-footer content-width">
	<div class="footer-actions">
		<Button variant="outline" size="xs" onclick={() => goto(link(`${documentPath}#print`))} title={tt('footer.export.title')}>
			{tt('footer.print')}
		</Button>
		<Button variant="outline" size="xs" onclick={exportMarkdown} title={tt(archived ? 'footer.markdown.archive.title' : 'footer.markdown.title')}>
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
	<nav class="legal-links" aria-label={tt('footer.legal')}>
		<a href={link('/imprint')} class="legal-link">{pick(C.imprintLink, getLocale())}</a>
		<a href={link('/privacy')} class="legal-link">{pick(C.privacyLink, getLocale())}</a>
	</nav>
</footer>

<style>
	.page-footer {
		padding: 2rem 1.8rem 5rem;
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

		& .legal-links {
			display: flex;
			justify-content: center;
			gap: 1rem;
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
