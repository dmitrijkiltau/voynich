<script>
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { FOLIO_PAGES, LACUNA, STATS } from '$lib';
  import Button from '$lib/components/Button.svelte';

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
    status === 404 ? 'Seite nicht gefunden' :
    status === 500 ? 'Serverfehler' :
    'Fehler'
  );

  const MESSAGES = [
    'Diese Seite existiert nicht. Wie eine Lücke im Manuskript.',
    'Die angefragte Route konnte nicht gefunden werden. Vielleicht ist sie in einer anderen Lage verborgen?',
    'Diese Seite ist nicht entzifferbar. Wie ein Folio in unbekannter Schrift.',
    'Hier klafft eine Lücke im Codex. Diese Seite ist nicht überliefert.',
    'Nicht gefunden. Vielleicht hilft die Suche, oder ein Blick in ein benachbartes Folio.',
  ];

  let message = $state(MESSAGES[Math.floor(Math.random() * MESSAGES.length)]);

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
  <title>{status} · {errorTitle} — Voynich Mapping {STATS.version}</title>
</svelte:head>

<main class="error-page">
  <div class="error-card">
    <p class="kicker">Voynich Mapping</p>
    <h1>{status} · {errorTitle}</h1>

    {#if excerpt}
      <button class="excerpt-block" onclick={reshuffleExcerpt} title="Neues Zitat">
        <span class="excerpt-text">{excerpt.text}</span>
        <span class="excerpt-ref">{excerpt.folioId} · {excerpt.paraId}</span>
      </button>
    {:else}
      <p class="message fallback">—</p>
    {/if}

    <p class="message">{message}</p>

    <div class="nav-actions">
      <Button href="/">Startseite</Button>
      <Button href="/folios">Folios</Button>
      <Button href="/lexikon">Lexikon</Button>
      <Button href="/grammatik">Grammatik</Button>
      <Button variant="ghost" onclick={randomFolio}>Zum Folio</Button>
    </div>

    <p class="search-hint">Oder mit <kbd class="kbd">⌘K</kbd> durchsuchen</p>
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
    background: rgba(255, 255, 255, 0.22);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.06);
  }

  .kicker {
    font-family: var(--font-smallcaps);
    font-size: 0.7rem;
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
    border-radius: var(--radius);
    background: rgba(255, 255, 255, 0.18);
    cursor: pointer;
    transition: background var(--t-fast), border-color var(--t-fast);
    font: inherit;

    &:hover {
      background: rgba(255, 255, 255, 0.35);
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
    font-size: 0.6rem;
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
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--ink-f);
  }

  .kbd {
    font-family: var(--font-smallcaps);
    display: inline-block;
    padding: 0.1em 0.35em;
    border: 1px solid var(--parch-dk);
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.3);
    font-size: 0.75em;
  }
</style>
