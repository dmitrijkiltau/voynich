<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import Section from '$lib/components/Section.svelte';
  import { exploreMoreContent } from './explore-more.content.js';

  const C = $derived(exploreMoreContent(getLocale()));
</script>

<Section id="weiterfuehrend">
  <h2>{C.title}</h2>

  <div class="tiles-grid">
    {#each C.tiles as tile (tile.href)}
      <a href={tile.href} class="tile">{tile.label}</a>
    {/each}
  </div>
</Section>

<style>
  .tiles-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: .8rem;

    @media (max-width: 768px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  .tile {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 1rem;
    background: var(--parch-l);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .06em;
    color: var(--red);
    text-decoration: none;
    transition: all var(--t-norm);

    &:hover {
      background: var(--parch);
      border-color: var(--gold);
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }
  }
</style>
