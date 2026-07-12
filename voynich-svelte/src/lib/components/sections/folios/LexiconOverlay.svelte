<script>
  import Dialog from '$lib/components/Dialog.svelte';
  import LexiconDetail from '$lib/components/LexiconDetail.svelte';

  /**
   * @type {{
   *   entry: { eva: string, heb?: string, de?: string, uncertain?: boolean, confidenceStars?: number, morph?: string, corpusType?: string, anchorFolio?: string, folioCount?: number, register?: string, textFunc?: string, candidate?: boolean, note?: string, rulesApplied?: string[], relatedTo?: { type: string, eva: string } },
   *   onClose?: () => void,
   * }}
   */
  let { entry, onClose } = $props();
</script>

<Dialog
  title="Lexikon"
  ariaLabel="Lexikon: {entry.eva}"
  storageKey="lexiconOverlayPosition"
  defaultPosition={{ left: 460, top: 120 }}
  {onClose}
  class="lexicon-overlay-dialog"
  tilt
>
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
