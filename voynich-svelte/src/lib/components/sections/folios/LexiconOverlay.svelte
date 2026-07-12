<script>
  import Dialog from '$lib/components/Dialog.svelte';
  import LexiconDetail from '$lib/components/LexiconDetail.svelte';
  import Button from '$lib/components/Button.svelte';

  /**
   * @type {{
   *   entry: { eva: string, heb?: string, de?: string, uncertain?: boolean, confidenceStars?: number, morph?: string, corpusType?: string, anchorFolio?: string, folioCount?: number, register?: string, textFunc?: string, candidate?: boolean, note?: string, rulesApplied?: string[], relatedTo?: { type: string, eva: string } },
   *   onClose?: () => void,
   *   pinned?: boolean,
   *   onTogglePin?: () => void,
   *   defaultPosition?: { left: number, top: number },
   * }}
   */
  let { entry, onClose, pinned = false, onTogglePin, defaultPosition = { left: 460, top: 120 } } = $props();
</script>

<Dialog
  title="Lexikon"
  ariaLabel="Lexikon: {entry.eva}"
  storageKey="lexiconOverlayPosition:{entry.eva}"
  {defaultPosition}
  {onClose}
  class="lexicon-overlay-dialog"
  tilt
>
  {#snippet header()}
    <Button
      variant="ghost" size="icon" shape="square"
      active={pinned} activeVariant="soft" tone="primary"
      onclick={onTogglePin}
      title={pinned ? 'Lösen' : 'Anheften'}
      aria-label={pinned ? 'Karte lösen' : 'Karte anheften'}
      aria-pressed={pinned}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="12" y1="17" x2="12" y2="22"/>
        <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>
      </svg>
    </Button>
  {/snippet}
  <LexiconDetail {entry} onNavigate={onClose} standalone={false} />
</Dialog>

<style>
  :global(.app-dialog.lexicon-overlay-dialog) {
    width: min(88vw, 320px);
    aspect-ratio: 5 / 7;
    height: auto;
    max-height: 85dvh;
    resize: none;
  }
</style>
