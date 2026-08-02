<script>
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { heroContent } from './hero.content.js';

  const C = $derived(heroContent(getLocale()));

  let { children = null } = $props();

	function openPalette() {
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	}
</script>

<header class="hero">
  <h1>{C.title}</h1>

  <p class="hero-intro">{@html C.introHtml}</p>

  <button class="cmd-bar" onclick={openPalette}>
		<span class="cmd-placeholder">{C.cmdPlaceholder}</span>
		<kbd class="cmd-kbd">⌘K</kbd>
	</button>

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
    padding: 2.75rem 0 2rem;
    margin-bottom: 1.5rem;
  }

  .hero h1 {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 1rem;
    color: var(--red);
    max-width: 560px;
    margin-left: auto;
    margin-right: auto;
  }

  .hero p {
    font-family: var(--font-serif);
    font-size: var(--text-base);
    color: var(--ink);
    line-height: 1.65;
    max-width: 680px;
    margin: 0 auto .8rem;
  }

  .hero p:last-of-type {
    margin-bottom: 1.8rem;
  }

	.cmd-bar {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: min(540px, 90%);
		padding: .75rem 1rem;
		background: var(--parch-l);
		border: 1.5px solid var(--border);
		border-radius: var(--radius-lg);
		cursor: pointer;
		transition: all var(--t-norm);
		font-family: var(--font-serif);
		margin: 1.2rem auto;

		&:hover {
			border-color: var(--gold);
			background: color-mix(in srgb, var(--parch) 70%, transparent);
			box-shadow: var(--shadow-md);
		}

		& .cmd-placeholder {
			flex: 1;
			text-align: left;
			font-size: var(--text-xs);
			color: var(--ink-f);
		}

		& .cmd-kbd {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
      line-height: 1;
			color: var(--ink-f);
			background: var(--parch);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius-sm);
			padding: .65em .5rem 0.5em;
			white-space: nowrap;
		}
	}

  .hero-ctas {
    display: flex;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;

    & .cta-primary,
    & .cta-secondary {
      display: inline-flex;
      align-items: center;
      gap: .5rem;
      font-family: var(--font-serif);
      font-size: var(--text-xs);
      font-weight: 700;
      letter-spacing: .08em;
      text-transform: uppercase;
      padding: .9rem 1.6rem;
      border-radius: var(--radius-md);
      text-decoration: none;
      transition: all var(--t-norm);

      &:is(.cta-primary) {
        background: var(--red);
        color: var(--parch-l);
        box-shadow: var(--shadow-md);

        &:hover {
          background: var(--red-dk);
          box-shadow: var(--shadow-lg);
        }
      }

      &:is(.cta-secondary) {
        border: 1px solid var(--border);
        color: var(--ink);
        background: var(--parch-l);

        &:hover {
          background: var(--parch);
          border-color: var(--red);
          color: var(--red);
        }
      }
    }
  }
</style>
