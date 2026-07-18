<script>
  import Popover from './Popover.svelte';
  import LexiconButton from './LexiconButton.svelte';

  /**
   * @type {{
   *   entry: { eva: string, de: string, heb?: string },
   *   id?: string,
   *   trigger?: import('svelte').Snippet,
   * }}
   */
  let { entry, id = undefined, trigger: customTrigger = undefined } = $props();
</script>

<Popover {id} hover={true}>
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
</style>
