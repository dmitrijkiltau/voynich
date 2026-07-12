<script>
  import Dialog from '$lib/components/Dialog.svelte';
  import FolioDetail from './FolioDetail.svelte';

  /**
   * @type {{
   *   folioData: any,
   *   folioId: string,
   *   onClose?: () => void,
   * }}
   */
  let { folioData = null, folioId = '', onClose } = $props();
</script>

<Dialog
  title="Folio-Details"
  storageKey="folioDetailPosition"
  defaultPosition={{ left: 90, top: 140 }}
  {onClose}
  class="folio-detail-dialog"
  persistSize
>
  <FolioDetail {folioData} {folioId} />
</Dialog>

<style>
  :global(.app-dialog.folio-detail-dialog) {
    min-width: 560px;
    max-width: min(92vw, 900px);
    max-height: 420px;
  }
</style>
