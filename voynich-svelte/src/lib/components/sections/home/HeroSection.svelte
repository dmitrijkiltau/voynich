<script>
  import { STATS } from '$lib';
  import { HERO_CONTENT as C } from './hero.content.js';

  let { children = null } = $props();

	function openPalette() {
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	}
</script>

<header class="hero">
  <h1>{C.title}</h1>

  <p class="hero-intro">{@html C.introHtml}</p>

  <p>{@html C.frameworkHtml(STATS)}</p>
  
  <button class="cmd-bar" onclick={openPalette}>
		<span class="cmd-placeholder">Springe zu Folio (z. B. f4v), suche ein Lexem oder eine Grammatikregel …</span>
		<kbd class="cmd-kbd">⌘K</kbd>
	</button>

  <div class="kpi-grid">
    {#each C.kpis as kpi (kpi.href + kpi.label)}
      <a href={kpi.href} class="kpi-card">
        <span class="kpi-value">{typeof kpi.value === 'function' ? kpi.value(STATS) : kpi.value}</span>
        <span class="kpi-label">{kpi.label}</span>
        <span class="kpi-meta" title={kpi.metaTitle?.(STATS) ?? ''}>
          {typeof kpi.meta === 'function' ? kpi.meta(STATS) : kpi.meta}
        </span>
      </a>
    {/each}
  </div>

  <div class="hero-ctas">
    {#each C.ctas as cta (cta.href)}
      <a href={cta.href} class:cta-primary={cta.primary} class:cta-secondary={!cta.primary}>{cta.label}</a>
    {/each}
  </div>

  {@render children?.()}
</header>

<style>
  .hero {
    text-align: center;
    padding: 5rem 0 3rem;
    margin-bottom: 2rem;
  }

  .hero h1 {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    font-weight: 400;
    line-height: 1.2;
    margin-bottom: 1.2rem;
    color: var(--red);
    max-width: 700px;
    margin-left: auto;
    margin-right: auto;
  }

  .hero p {
    font-family: var(--font-serif);
    font-size: var(--text-base);
    color: var(--ink);
    line-height: 1.65;
    max-width: 680px;
    margin: 0 auto 1rem;
    text-align: left;
  }

  .hero p:last-of-type {
    margin-bottom: 2.5rem;
  }

	.cmd-bar {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: min(540px, 90%);
		padding: .75rem 1rem;
		background: var(--parch-d);
		border: 1.5px solid var(--border);
		border-radius: var(--radius-lg);
		cursor: pointer;
		transition: all var(--t-norm);
		font-family: var(--font-serif);
		margin: 1.5rem auto 0;

		&:hover {
			border-color: var(--gold);
			background: rgba(255, 255, 255, .7);
			box-shadow: 0 2px 12px rgba(0, 0, 0, .08);
		}

		& .cmd-placeholder {
			flex: 1;
			text-align: left;
			font-size: var(--text-sm);
			color: var(--ink-f);
		}

		& .cmd-kbd {
			font-family: var(--font-mono);
			font-size: var(--text-xs);
			color: var(--ink-f);
			background: var(--parch);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius);
			padding: .15rem .4rem;
			white-space: nowrap;
		}
	}

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
    margin: 3rem auto 2rem;

    @media (max-width: 768px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  .kpi-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .25rem;
    padding: 1.2rem .8rem;
    background: var(--parch-d);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    border-top: 3px solid var(--red);
    text-decoration: none;
    transition: all var(--t-norm);
    will-change: transform, box-shadow;

    &:hover {
      transform: scale(1.02);
      box-shadow: var(--shadow-md);
    }

    & .kpi-value {
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      color: var(--red);
      line-height: 1;
    }

    & .kpi-label {
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .08em;
      color: var(--ink-l);
    }

    & .kpi-meta {
      font-family: var(--font-serif);
      font-size: var(--text-2xs);
      color: var(--ink-f);
      line-height: 1.4;
      text-align: center;
    }
  }

  .hero-ctas {
    display: flex;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;

    & .cta-primary,
    & .cta-secondary {
      display: inline-block;
      font-family: var(--font-smallcaps);
      font-size: var(--text-xs);
      letter-spacing: .1em;
      padding: .6rem 1.2rem;
      border-radius: var(--radius);
      text-decoration: none;
      transition: all var(--t-norm);

      &:is(.cta-primary) {
        background: var(--red);
        color: var(--parch);

        &:hover {
          background: var(--red-dk);
        }
      }

      &:is(.cta-secondary) {
        border: 1px solid var(--border);
        color: var(--red);

        &:hover {
          background: var(--parch);
          border-color: var(--red);
        }
      }
    }
  }
</style>
