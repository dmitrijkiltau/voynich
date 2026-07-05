<script>
  import { STATS } from '$lib';
  import { SUMMARY_CONTENT as C } from './summary.content.js';
</script>

<section class="section" id="aktueller-stand">
  <h2>{C.title}</h2>
  <p>{@html C.statsHtml(STATS)}</p>
  <p>{C.audienceHtml}</p>
</section>
