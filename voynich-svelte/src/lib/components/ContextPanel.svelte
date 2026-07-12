<script>
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import LexiconDetail from '$lib/components/LexiconDetail.svelte';
	import RuleDetail from '$lib/components/RuleDetail.svelte';
	import Button from '$lib/components/Button.svelte';
</script>

<div class="panel-overlay" class:visible={contextPanel.open} onclick={() => contextPanel.close()} aria-hidden="true"></div>

<aside class="context-panel" class:open={contextPanel.open} aria-label="Kontext-Panel">
	<div class="panel-header">
		<Button variant="ghost" size="icon" shape="square" onclick={() => contextPanel.close()} aria-label="Schließen">
			←
		</Button>
		<span class="panel-badge">{contextPanel.type === 'lexicon' ? 'Lexikon' : 'Regel'}</span>
	</div>

	<div class="panel-body">
		{#if contextPanel.type === 'lexicon' && contextPanel.data}
			<LexiconDetail entry={contextPanel.data} onNavigate={() => contextPanel.close()} />

		{:else if contextPanel.type === 'rule' && contextPanel.data}
			<RuleDetail rule={contextPanel.data} onNavigate={() => contextPanel.close()} />

		{:else}
			<div class="panel-empty">
				<p>Wähle ein Wort oder eine Regel im Text aus, um Details zu sehen.</p>
			</div>
		{/if}
	</div>
</aside>

<style>
	.panel-overlay {
		display: none;
		position: fixed;
		top: var(--nav-h, 52px);
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, .2);
		z-index: calc(var(--z-nav) - 1);

		&.visible {
			display: block;
		}
	}

	.context-panel {
		position: fixed;
		top: var(--nav-h, 52px);
		right: 0;
		width: var(--context-panel-w);
		max-width: 100vw;
		height: calc(100dvh - var(--nav-h, 52px));
		background: var(--parch);
		border-left: 1px solid var(--border);
		box-shadow: var(--shadow-panel);
		z-index: var(--z-nav);
		display: flex;
		flex-direction: column;
		transform: translateX(100%);
		transition: transform var(--t-slower) ease;

		&.open {
			transform: translateX(0);

			@media (max-width: 1024px) {
				box-shadow: -6px 0 30px rgba(0, 0, 0, .15);
			}
		}

		@media (max-width: 1024px) {
			width: min(92vw, var(--context-panel-w));
		}
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .6rem;
		padding: 1rem 1.2rem;
		border-bottom: 1px solid var(--border);
		flex-shrink: 0;
	}

	.panel-badge {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		padding: .15rem .4rem;
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		text-transform: uppercase;
		letter-spacing: .08em;
		flex-shrink: 0;
	}

	.panel-body {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 1.2rem 3rem;

		&::-webkit-scrollbar { width: 4px; }
	}

	.panel-empty {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		padding: 2rem;

		& p {
			font-style: italic;
			color: var(--ink-f);
			font-size: var(--text-sm);
			text-align: center;
		}
	}

</style>
