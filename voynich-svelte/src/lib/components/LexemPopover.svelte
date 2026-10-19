<script>
  import Popover from './Popover.svelte';
  import LexiconButton from './LexiconButton.svelte';
  import { link, tt } from '$lib/i18n/locale.svelte.js';

  /**
   * @type {{
   *   entry: { eva: string, de: string, heb?: string },
   *   id?: string,
   *   trigger?: import('svelte').Snippet,
   * }}
   */
  let { entry, id = undefined, trigger: customTrigger = undefined } = $props();

  /** @type {Popover | undefined} */
  let popoverRef = $state();
</script>

<!-- Hover shows it; a click toggles it too (touch devices have no hover). -->
<Popover {id} hover={true} clickToggle={true} bind:this={popoverRef}>
  {#snippet trigger()}
    {#if customTrigger}
      {@render customTrigger()}
    {:else}
      <LexiconButton eva={entry.eva}>{entry.eva}</LexiconButton>
    {/if}
  {/snippet}
  <span class="popover-de">{entry.de}</span>
  {#if entry.heb}
    <span class="popover-heb">{entry.heb}</span>
  {/if}
  <a class="popover-link" href={link('/lexicon/' + encodeURIComponent(entry.eva))} onclick={() => popoverRef?.hide()}>{tt('lexDetail.full')}</a>
</Popover>

<style>
  .popover-de {
    display: block;
    font-style: italic;
    line-height: 1.4;
  }

  .popover-heb {
    display: block;
    font-family: var(--font-hebrew);
    font-size: var(--text-lg);
    direction: rtl;
    margin-top: .25rem;
    line-height: 1.3;
    color: var(--blue);
  }

  .popover-link {
    display: inline-block;
    margin-top: .45rem;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .06em;
    color: var(--red);
    text-decoration: none;

    &:hover,
    &:focus-visible { text-decoration: underline; }
  }
</style>
