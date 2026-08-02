<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import CardAccent from '$lib/components/CardAccent.svelte';
  import { assumptionsContent } from './assumptions.content.js';

  const C = $derived(assumptionsContent(getLocale()));
</script>

<section class="section assumptions" id="grundannahmen">
  <h2>{C.title}</h2>

  <div class="assumptions-grid">
    {#each C.cards as card (card.title)}
      <CardAccent title={card.title}>
        <p>{@html card.textHtml}</p>
      </CardAccent>
    {/each}
  </div>
</section>

<style>
  .assumptions-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.2rem;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }
</style>
