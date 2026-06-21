<script>
	/**
	 * @type {{
	 *   prev: { href: string, label: string, subtitle?: string } | null,
	 *   next: { href: string, label: string, subtitle?: string } | null
	 * }}
	 */
	let { prev, next } = $props();
</script>

<nav class="page-nav" aria-label="Seitennavigation">
	{#if prev}
		<a href={prev.href} class="nav-link nav-link--prev" rel="prev">
			<span class="nav-arrow">←</span>
			<span class="nav-body">
				<span class="nav-label">{prev.label}</span>
				{#if prev.subtitle}
					<span class="nav-subtitle">{prev.subtitle}</span>
				{/if}
			</span>
		</a>
	{/if}
	{#if next}
		<a href={next.href} class="nav-link nav-link--next" rel="next">
			<span class="nav-body nav-body--right">
				<span class="nav-label">{next.label}</span>
				{#if next.subtitle}
					<span class="nav-subtitle">{next.subtitle}</span>
				{/if}
			</span>
			<span class="nav-arrow">→</span>
		</a>
	{/if}
</nav>

<style>
	.page-nav {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--parch-dk);
	}

	.nav-link {
		display: flex;
		align-items: center;
		gap: .6rem;
		text-decoration: none;
		color: var(--ink);
		padding: .5rem .75rem;
		border-radius: var(--radius-md);
		border: 1px solid var(--border);
		transition: all var(--t-fast);
		max-width: 45%;
		background: rgba(255, 255, 255, .4);

		&:hover {
			background: color-mix(in srgb, var(--gold) 8%, transparent);
			border-color: var(--gold);
		}

		&--next {
			margin-left: auto;
			text-align: right;
		}

		&--prev {
			text-align: left;
		}
	}

	.nav-arrow {
		flex-shrink: 0;
		font-size: var(--text-md);
		color: var(--ink-f);
	}

	.nav-body {
		display: flex;
		flex-direction: column;
		gap: .15rem;
		min-width: 0;
	}

	.nav-body--right {
		align-items: flex-end;
	}

	.nav-label {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.nav-subtitle {
		font-size: var(--text-xs);
		color: var(--ink-f);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 100%;
	}

	@media (max-width: 480px) {
		.nav-link {
			max-width: 100%;
			flex: 1;
		}
	}
</style>
