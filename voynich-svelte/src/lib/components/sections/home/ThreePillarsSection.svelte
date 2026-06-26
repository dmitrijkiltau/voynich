<script>
  import { STATS } from '$lib';
  import { THREE_PILLARS_CONTENT as C } from './three-pillars.content.js';
</script>

<section class="three-pillars">
  <h2>{C.title}</h2>

  <div class="pillars-grid">
    {#each C.pillars as pillar (pillar.title)}
      <div class="pillar-card reveal">
        <h3>{pillar.title}</h3>
        <p><strong>{@html typeof pillar.strongHtml === 'function' ? pillar.strongHtml(STATS) : pillar.strongHtml}</strong></p>
        <p>{@html typeof pillar.descHtml === 'function' ? pillar.descHtml(STATS) : pillar.descHtml}</p>
        {#if pillar.link}
          <a href={pillar.link} class="pillar-cta">{pillar.linkLabel}</a>
        {/if}
      </div>
    {/each}
  </div>
</section>

<style>
  .three-pillars {
    container-type: inline-size;
    padding: 3rem 0 2rem;
  }

  .three-pillars h2 {
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: 400;
    color: var(--red);
    text-align: center;
    margin-bottom: 2rem;
  }

  .pillars-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.2rem;

    @container (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .pillar-card {
    display: flex;
    flex-direction: column;
    gap: .6rem;
    padding: 1.5rem 1.2rem;
    background: var(--parch-d);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    border-top: 3px solid var(--red);
    transition: all var(--t-norm);
    will-change: transform, box-shadow;

    &:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-md);
    }
  }

  .pillar-card h3 {
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: 400;
    color: var(--red);
    margin: 0;
  }

  .pillar-card p {
    font-family: var(--font-serif);
    font-size: var(--text-sm);
    color: var(--ink);
    line-height: 1.55;
    margin: 0;
  }

  .pillar-card p:first-of-type {
    margin-top: -.2rem;
  }

  .pillar-cta {
    display: inline-block;
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .1em;
    color: var(--red);
    text-decoration: none;
    border-top: 1px dotted var(--parch-dk);
    padding-top: .7rem;
    margin-top: auto;
    transition: color var(--t-norm);

    &:hover { color: var(--red-dk); }
  }
</style>
