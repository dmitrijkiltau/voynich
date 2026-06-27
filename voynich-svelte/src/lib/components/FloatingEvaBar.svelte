<script>
  import { slide } from 'svelte/transition';
  import Button from './Button.svelte';

  let { input = $bindable(''), onTranslate, hidden = false } = $props();
</script>

{#if input.trim() && !hidden}
<div class="eva-bar" transition:slide={{ duration: 180, axis: 'y' }}>
  <div class="eva-bar-inner">
    <span class="lbl-2xs bar-label" aria-hidden="true">EVA</span>
    <input
      class="bar-input"
      type="text"
      bind:value={input}
      aria-label="EVA-Eingabe (schwebend)"
      spellcheck="false"
      autocomplete="off"
    />
    <Button variant="filled" tone="danger" size="sm" onclick={onTranslate}>
      Übersetzen ↑
    </Button>
    <Button variant="ghost" tone="danger" size="sm" onclick={() => (input = '')} aria-label="Eingabe löschen">
      ✕
    </Button>
  </div>
</div>
{/if}

<style>
  .eva-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: var(--z-nav);
    background: color-mix(in srgb, var(--parch-d) 94%, transparent);
    border-top: 1px solid var(--border);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    padding: .55rem 1rem;

    @media print { display: none; }
  }

  .eva-bar-inner {
    display: flex;
    align-items: center;
    gap: .5rem;
    max-width: calc(100% - var(--sidebar-w));
    margin-left: var(--sidebar-w);

    @media (max-width: 768px) {
      max-width: 100%;
      margin-left: 0;
    }
  }

  .bar-label {
    letter-spacing: .16em;
    color: var(--ink-f);
    flex-shrink: 0;
  }

  .bar-input {
    flex: 1;
    min-width: 0;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--ink);
    background: rgba(255, 255, 255, .65);
    border: 1px solid var(--border);
    padding: .3rem .6rem;
    outline: none;
    transition: border-color var(--t-norm), background var(--t-norm);

    &:focus {
      border-color: var(--gold);
      background: rgba(255, 255, 255, .9);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--gold) 20%, transparent);
    }
  }
</style>