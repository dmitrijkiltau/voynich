<script>
  import Dialog from '$lib/components/Dialog.svelte';
  import { folioSlug } from '$lib/eva-utils.js';
  import { folioImageName } from './folio.data.js';
  import { getFolioPageData, REGISTER_LABEL } from './folio-register.data.js';
  import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
  import { pick } from '$lib/i18n/messages.js';

  /**
   * @type {{
   *   page: { id: string, label: string, st: string },
   *   onClose?: () => void,
   * }}
   */
  let { page, onClose } = $props();

  const data = $derived(getFolioPageData(page.id));
  const slug = $derived(folioSlug(page.id));
  const imageUrl = $derived(`/folios/images/${folioImageName(page.id)}.webp`);
  const plantName = $derived(data?.analysis?.contentLabel ?? '');
  const register = $derived(
    data?.registerType ? pick(REGISTER_LABEL[data.registerType] ?? data.registerType, getLocale()) : ''
  );
  const stars = $derived(data?.analysis?.confidenceStars ?? 0);
  const statusLabel = $derived(tt('status.' + page.st) || page.st);
  const href = $derived('/folio/' + slug);
</script>

<Dialog
  title={page.id}
  storageKey="folioPreviewPosition"
  defaultPosition={{ left: 140, top: 160 }}
  onClose={onClose}
  theme="dark"
  class="folio-preview-dialog"
>
  <div class="fp-grid">
    <div class="fp-image">
      <img src={imageUrl} alt={page.id} loading="eager">
    </div>
    <div class="fp-meta">
      <span class="fp-id">{page.id}</span>
      <span class="fp-status fp-status--{page.st}">{statusLabel}</span>
      {#if register}
        <span class="fp-register">{register}</span>
      {/if}
      {#if plantName}
        <span class="fp-plant">{plantName}</span>
      {/if}
      {#if stars}
        <span class="fp-stars">{stars}★</span>
      {/if}
      <a class="fp-open" href={href}>{tt('folio.preview.open')} →</a>
    </div>
  </div>
</Dialog>

<style>
  :global(.app-dialog.folio-preview-dialog) {
    min-width: 320px;
    max-width: min(92vw, 460px);
    max-height: min(80dvh, 560px);
  }

  .fp-grid {
    display: flex;
    gap: .75rem;
    align-items: stretch;
  }

  .fp-image {
    flex: 0 0 9.5rem;
    overflow: hidden;
    border: 1px solid var(--dark-border);
    background: color-mix(in srgb, var(--dark-text) 5%, var(--dark-surface));

    & img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 12%;
    }
  }

  .fp-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: .3rem;
    min-width: 0;
  }

  .fp-id {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    letter-spacing: .04em;
    color: var(--dark-text);
    line-height: 1.1;
  }

  .fp-status {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    padding: 1px 6px;
    border: 1px solid;

    &.fp-status--done      { background: color-mix(in srgb, var(--gold) 40%, transparent); border-color: color-mix(in srgb, var(--gold) 70%, transparent); color: var(--dark-text); font-weight: 600; }
    &.fp-status--confirmed { background: color-mix(in srgb, var(--gold) 22%, transparent); border-color: color-mix(in srgb, var(--gold) 50%, transparent); color: var(--dark-text-dim); }
    &.fp-status--partial   { background: color-mix(in srgb, var(--gold) 8%, transparent); border-color: var(--dark-border); border-style: dashed; color: var(--dark-text-dim); }
    &.fp-status--none      { background: color-mix(in srgb, var(--dark-text) 8%, transparent); border-color: var(--dark-border); color: var(--dark-text-dim); }
    &.fp-status--lacuna    { background: color-mix(in srgb, var(--dark-text) 5%, transparent); border-color: var(--dark-border); color: var(--dark-text-mid); }
  }

  .fp-register {
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--dark-text-dim);
  }

  .fp-plant {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--dark-text-mid);
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .fp-stars {
    font-family: var(--font-mono);
    font-size: var(--text-mono);
    color: var(--gold);
  }

  .fp-open {
    margin-top: auto;
    padding-top: .5rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .06em;
    color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
    text-decoration: none;
    transition: color var(--t-fast);

    &:hover { color: white; }
  }

  @media (max-width: 480px) {
    .fp-grid {
      flex-direction: column;

      & .fp-image {
        flex-basis: auto;
        height: 12rem;
      }
    }
  }
</style>
