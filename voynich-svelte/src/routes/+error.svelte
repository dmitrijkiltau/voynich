<script>
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { FOLIO_PAGES, LACUNA, getStats } from '$lib';
  import { getLocale, tt, link } from '$lib/i18n/locale.svelte.js';
  import { pick, ERROR_QUIPS } from '$lib/i18n/messages.js';
  import Button from '$lib/components/Button.svelte';

  const S = $derived(getStats(getLocale()));

  const folioGlob = /** @type {Record<string, {default?: any}>} */ (
    import.meta.glob('../lib/folios/*.json', { eager: true })
  );

  /** @type {Record<string, any>} */
  const _folioData = {};
  for (const [, mod] of Object.entries(folioGlob)) {
    const d = mod.default ?? mod;
    if (d?.folio) _folioData[/** @type {string} */ (d.folio)] = d;
  }

  const status = $derived($page.status || 404);

  const errorTitle = $derived(
    status === 404 ? tt('error.notFound.title') :
    status === 500 ? tt('error.server.title') :
    'Error'
  );

  const quips = $derived(ERROR_QUIPS.map((q) => pick(q, getLocale())));

  const message = $derived(quips[Math.floor(Math.random() * quips.length)] ?? '');

  function pickRandomParagraph() {
    const candidates = FOLIO_PAGES
      .flatMap(q => q.pages)
      .filter(id => !LACUNA.has(id) && _folioData[id]?.transcriptions?.paragraphs);

    if (!candidates.length) return null;

    const folioId = candidates[Math.floor(Math.random() * candidates.length)];
    const paragraphs = _folioData[folioId].transcriptions.paragraphs;
    const paraIds = Object.keys(paragraphs);
    const paraId = paraIds[Math.floor(Math.random() * paraIds.length)];
    const para = paragraphs[paraId];
    const text = para.H || para.C || para.F || '';

    if (!text) return null;
    return { folioId, paraId, text };
  }

  let excerpt = $state(pickRandomParagraph());

  function reshuffleExcerpt() {
    excerpt = pickRandomParagraph();
  }

  function randomFolio() {
    if (!excerpt) return;
    goto('/folio/' + excerpt.folioId);
  }
</script>

<svelte:head>
  <title>{status} · {errorTitle} — {tt('brand.pageSuffix')} {S.version}</title>
</svelte:head>

<main class="error-page">
  <div class="error-card">
    <p class="kicker">{tt('brand.system')}</p>
    <h1>{status} · {errorTitle}</h1>

    {#if excerpt}
      <button class="excerpt-block" onclick={reshuffleExcerpt} title={tt('error.quote')}>
        <span class="excerpt-text">{excerpt.text}</span>
        <span class="excerpt-ref">{excerpt.folioId} · {excerpt.paraId}</span>
      </button>
    {:else}
      <p class="message fallback">—</p>
    {/if}

    <p class="message">{message}</p>

    <div class="nav-actions">
      <Button href={link('/')}>{tt('error.home')}</Button>
      <Button href={link('/folios')}>{tt('nav.folios')}</Button>
      <Button href={link('/lexicon')}>{tt('nav.lexicon')}</Button>
      <Button href={link('/grammar')}>{tt('nav.grammar')}</Button>
      <Button variant="ghost" onclick={randomFolio}>{tt('error.toFolio')}</Button>
    </div>

    <p class="search-hint">{tt('error.search.hint')}</p>
  </div>
</main>

<style>
  .error-page {
    min-height: calc(100dvh - 52px);
    display: grid;
    place-items: center;
    padding: 2rem;
  }

  .error-card {
    max-width: 36rem;
    width: 100%;
    text-align: center;
    padding: 3rem 2rem;
    background: var(--glass-sm);
    border: 1px solid var(--border);
    box-shadow: 0 12px 30px color-mix(in srgb, var(--ink) 6%, transparent);
  }

  .kicker {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-f);
    margin-bottom: 0.75rem;
  }

  h1 {
    font-family: var(--font-display);
    font-size: 2rem;
    font-weight: 400;
    line-height: 1.2;
    color: var(--red);
    margin-bottom: 1rem;
  }

  .excerpt-block {
    display: block;
    width: 100%;
    text-align: left;
    padding: 0.75rem 1rem;
    margin-bottom: 1rem;
    border: 1px solid var(--parch-dk);
    background: var(--glass-sm);
    cursor: pointer;
    transition: background var(--t-fast), border-color var(--t-fast);
    font: inherit;

    &:hover {
      background: var(--glass-sm);
      border-color: var(--border);
    }

    &:focus-visible {
      outline: 2px solid var(--red);
      outline-offset: 1px;
    }
  }

  .excerpt-text {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--ink-eva);
    line-height: 1.8;
    word-spacing: 0.2em;
    display: block;
    margin-bottom: 0.35rem;
    opacity: 0.8;
  }

  .excerpt-ref {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--ink-f);
    opacity: 0.6;
  }

  .message {
    margin-bottom: 1.8rem;
    color: var(--ink-l);
    font-style: italic;
    max-width: 28rem;
    margin-inline: auto;
  }

  .fallback {
    font-family: var(--font-mono);
    text-align: center;
    font-style: normal;
  }

  .nav-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
  }

  .search-hint {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--ink-f);
  }

  .kbd {
    font-family: var(--font-smallcaps);
    display: inline-block;
    padding: 0.1em 0.35em;
    border: 1px solid var(--parch-dk);
    background: var(--glass-sm);
    font-size: var(--text-xs);
  }
</style>
