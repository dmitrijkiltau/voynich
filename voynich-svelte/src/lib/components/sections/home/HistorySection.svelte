<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { historyContent } from './history.content.js';

  const C = $derived(historyContent(getLocale()));
</script>

<section class="section history" id="geschichte">
  <h2>{C.title}</h2>

  <ol class="timeline">
    {#each C.milestones as milestone (milestone.years)}
      <li class="milestone">
        <span class="milestone-years">{milestone.years}</span>
        <h3>{milestone.title}</h3>
        <p>{@html milestone.textHtml}</p>
      </li>
    {/each}
  </ol>
</section>

<style>
  .timeline {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
    border-left: 2px solid var(--border);
  }

  .milestone {
    position: relative;
    padding-left: 1.6rem;

    &::before {
      content: '';
      position: absolute;
      left: -6px;
      top: .35rem;
      width: 10px;
      height: 10px;
      background: var(--red);
      border-radius: 50%;
    }
  }

  .milestone-years {
    display: block;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .08em;
    color: var(--gold);
    margin-bottom: .2rem;
  }

  .milestone h3 {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 400;
    color: var(--red);
    margin: 0 0 .35rem;
  }

  .milestone p {
    font-family: var(--font-serif);
    font-size: var(--text-xs);
    color: var(--ink);
    line-height: 1.6;
    margin: 0;
  }
</style>
