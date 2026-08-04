<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import InfoCard from '$lib/components/InfoCard.svelte';
  import { assumptionsContent } from './assumptions.content.js';

  const C = $derived(assumptionsContent(getLocale()));
</script>

<section class="section assumptions" id="grundannahmen">
  <div class="section-heading">
    <h2>{C.title}</h2>
    <p class="section-heading-desc">{C.description}</p>
  </div>

  <div class="assumptions-grid">
    {#each C.cards as card (card.title)}
      <InfoCard title={card.title} tone="red">
        <p>{@html card.textHtml}</p>
      </InfoCard>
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
