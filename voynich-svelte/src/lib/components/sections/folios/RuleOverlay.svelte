<script>
  import Dialog from '$lib/components/Dialog.svelte';
  import RuleDetail from '$lib/components/RuleDetail.svelte';
  import Button from '$lib/components/Button.svelte';
  import { tt } from '$lib/i18n/locale.svelte.js';

  /**
   * @type {{
   *   rule: { id: string, corpus?: 'A' | 'B' | 'AB', focus: string, syntax: string, evidence?: string, confidenceStars?: number, status?: string, folioCount?: number, tokens?: string[] },
   *   onClose?: () => void,
   *   pinned?: boolean,
   *   onTogglePin?: () => void,
   *   defaultPosition?: { left: number, top: number },
   * }}
   */
  let { rule, onClose, pinned = false, onTogglePin, defaultPosition = { left: 520, top: 260 } } = $props();
</script>

<Dialog
  title={tt('overlay.rule.title')}
  ariaLabel={tt('overlay.rule.aria', { id: rule.id })}
  storageKey="ruleOverlayPosition:{rule.id}"
  {defaultPosition}
  {onClose}
  class="rule-overlay-dialog"
  tilt
>
  {#snippet header()}
    <Button
      variant="ghost" size="icon" shape="square"
      active={pinned} activeVariant="soft" tone="primary"
      onclick={onTogglePin}
      title={pinned ? tt('overlay.unpin') : tt('overlay.pin')}
      aria-label={pinned ? tt('overlay.unpin.aria') : tt('overlay.pin.aria')}
      aria-pressed={pinned}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="12" y1="17" x2="12" y2="22"/>
        <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>
      </svg>
    </Button>
  {/snippet}
  <RuleDetail {rule} onNavigate={onClose} standalone={false} />
</Dialog>

<style>
  :global(.app-dialog.rule-overlay-dialog) {
    width: min(90vw, 340px);
    aspect-ratio: 3 / 4;
    height: auto;
    max-height: 85dvh;
    resize: none;
  }
</style>
