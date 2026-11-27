<script>
  import { MAPPING } from '$lib/components/sections/archive/model.js';
  import InfoCard from '$lib/components/InfoCard.svelte';
  import Section from '$lib/components/Section.svelte';
  import MappingGrid from './MappingGrid.svelte';
  import { MAPPING_CONTENT as C } from './mapping.content.js';
</script>

<Section id="mapping">
  <h2>{C.title}</h2>
  <div class="mapping">
    <div class="mapping-intro">
      <p>{C.intro}</p>
      <InfoCard tone="red" title={C.specialRule.title}>
        <p style="margin:0;font-size:var(--text-xs)">{@html C.specialRule.text}</p>
      </InfoCard>
    </div>
    <MappingGrid {MAPPING} />
  </div>
</Section>

<style>
  .mapping {
    display: flex;
    align-items: start;
    flex-wrap: wrap;
    gap: 0 2rem;

    & > .mapping-intro {
      flex: 0 1 480px;
    }
  }
</style>
