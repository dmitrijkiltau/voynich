<script>
  import Dialog from '$lib/components/Dialog.svelte';
  import LexiconDetail from '$lib/components/LexiconDetail.svelte';

  /**
   * @type {{
   *   entry: { eva: string, heb?: string, de?: string, uncertain?: boolean, confidenceStars?: number, morph?: string, evidence?: string, corpusType?: string, folioCount?: number, layer?: string, register?: string, textFunc?: string, candidate?: boolean, note?: string, rulesApplied?: string[], relatedTo?: { type: string, eva: string } },
   *   onClose?: () => void,
   * }}
   */
  let { entry, onClose } = $props();
</script>

<Dialog
  title={entry.eva}
  storageKey="lexiconOverlayPosition"
  defaultPosition={{ left: 460, top: 120 }}
  {onClose}
  class="lexicon-overlay-dialog"
>
  <LexiconDetail {entry} onNavigate={onClose} />
</Dialog>

<style>
  :global(.lexicon-overlay-dialog) {
    min-width: 300px;
    max-width: min(90vw, 380px);
    max-height: 70dvh;
  }
</style>
