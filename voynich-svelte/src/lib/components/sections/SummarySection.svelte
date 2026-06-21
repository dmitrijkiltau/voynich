<script>
  import { STATS } from '$lib';
  import Box from '$lib/components/Box.svelte';
  import { CONTENT } from '$lib/content.js';

  const C = CONTENT.summary;
</script>

<section class="section" id="abstract">
  <h2>{C.title}</h2>
  <div class="abstract-grid">
    <div id="abstract-text">
      <p class="dropcap">{C.abstract}</p>
      <p>{C.hypothesis}</p>
    </div>

    <div class="abstract-changelog hidden-print">
      <Box variant="hl" title={C.correctionsTitle(STATS.version)}>
        <ul>
          {#each STATS.changelog as change, index (index)}
            <li>{change}</li>
          {/each}
        </ul>
      </Box>
    </div>
  </div>
</section>

<style>
  #abstract {
    container-type: inline-size;

    & .abstract-grid {
      display: grid;
      justify-content: space-between;
      align-items: start;
      gap: 0 2rem;

      @container (min-width: 768px) {
        grid-template-columns: minmax(320px, 568px) minmax(320px, 640px);
      }

      & .abstract-changelog {
        grid-column: 1 / -1;
      }

      & .abstract-changelog {
        margin-top: 2rem;
      }
    }
  }
</style>
