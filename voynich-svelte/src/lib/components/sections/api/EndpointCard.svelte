<script>
	import { slide } from 'svelte/transition';
	import { untrack } from 'svelte';
	import { STATS } from '$lib';
	import Chip from '$lib/components/Chip.svelte';
	import Button from '$lib/components/Button.svelte';
	import ApiCodeBlock from './ApiCodeBlock.svelte';
	import { ENDPOINT_CARD_CONTENT as C } from './endpoint-card.content.js';
  import { SvelteURLSearchParams } from 'svelte/reactivity';

	/** @type {{
	 *   endpoint: import('./api.data.js').ApiEndpoint,
	 *   badgeVariant: 'default' | 'red' | 'blue' | 'green' | 'gold',
	 *   badgeLabel: string,
	 *   isOpen: boolean,
	 *   onToggle: () => void,
	 * }} */
	let { endpoint, badgeVariant, badgeLabel, isOpen, onToggle } = $props();

	let values = $state(
		untrack(() => Object.fromEntries((endpoint.params ?? []).map((p) => [p.name, p.default !== undefined ? String(p.default) : ''])))
	);
	let trying = $state(false);
	let result = $state(/** @type {{ status: number, ok: boolean, body: string } | null} */ (null));
	let tryError = $state('');

	const missingRequired = $derived(
		(endpoint.params ?? []).some((p) => p.required && !String(values[p.name] ?? '').trim())
	);

	function buildUrl() {
		let path = endpoint.path;
		const query = new SvelteURLSearchParams();
		for (const p of endpoint.params ?? []) {
			const raw = String(values[p.name] ?? '').trim();
			if (!raw) continue;
			if (p.in === 'path') {
				path = path.replace(`:${p.name}`, encodeURIComponent(raw));
			} else {
				query.set(p.name, raw);
			}
		}
		const qs = query.toString();
		return qs ? `${path}?${qs}` : path;
	}

	const previewUrl = $derived(buildUrl());

	async function runTry() {
		if (missingRequired || trying) return;
		trying = true;
		tryError = '';
		result = null;
		try {
			const res = await fetch(previewUrl);
			const text = await res.text();
			let body = text;
			try {
				body = JSON.stringify(JSON.parse(text), null, 2);
			} catch { /* not JSON, show as-is */ }
			result = { status: res.status, ok: res.ok, body };
		} catch {
			tryError = C.tryError;
		} finally {
			trying = false;
		}
	}
</script>

<div class="endpoint" id={endpoint.id}>
	<button class="endpoint-head" onclick={onToggle} aria-expanded={isOpen}>
		<span class="http-method">{endpoint.method}</span>
		<code class="endpoint-path">{endpoint.path}</code>
		<Chip variant={badgeVariant}>{badgeLabel}</Chip>
		<span class="ep-arrow">{isOpen ? '▾' : '▸'}</span>
	</button>

	{#if isOpen}
		<div class="endpoint-body" transition:slide={{ duration: 200 }}>
			<p class="endpoint-desc">{@html endpoint.descHtml}</p>

			{#if endpoint.params?.length}
				<h3 class="ep-h">{C.paramsHeading}</h3>
				<table class="dt api-table">
					<thead><tr><th>{C.paramsTable.param}</th><th>{C.paramsTable.type}</th><th>{C.paramsTable.default}</th><th>{C.paramsTable.desc}</th></tr></thead>
					<tbody>
						{#each endpoint.params as p (p.name)}
							<tr>
								<td><code>{p.in === 'path' ? `:${p.name}` : p.name}</code></td>
								<td>{p.type}{p.required ? ` ${C.paramsTable.required}` : ''}</td>
								<td>{p.default !== undefined ? `${p.default}` : '—'}</td>
								<td>{p.desc}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}

			{#if endpoint.responseExample}
				<h3 class="ep-h">{C.responseHeading}</h3>
				<ApiCodeBlock code={JSON.stringify({ version: STATS.version, ...endpoint.responseExample }, null, 2)} />
			{/if}

			{#if endpoint.examples?.length}
				<h3 class="ep-h">{C.examplesHeading}</h3>
				<div class="examples">
					{#each endpoint.examples as ex (ex.label)}
						<div class="example">
							<strong>{ex.label}</strong>
							<ApiCodeBlock code={ex.code} />
						</div>
					{/each}
				</div>
			{/if}

			<h3 class="ep-h">{C.tryHeading}</h3>
			<div class="try-it">
				{#if endpoint.params?.length}
					<div class="try-fields">
						{#each endpoint.params as p (p.name)}
							<label class="try-field">
								<span class="lbl-2xs try-label">{p.in === 'path' ? `:${p.name}` : p.name}{p.required ? ' *' : ''}</span>
								{#if p.type === 'boolean'}
									<select class="try-input" bind:value={values[p.name]}>
										<option value="">—</option>
										<option value="true">true</option>
										<option value="false">false</option>
									</select>
								{:else if p.type === 'number'}
									<input class="try-input" type="number" min={p.min} max={p.max} placeholder={p.placeholder ?? ''} bind:value={values[p.name]} />
								{:else}
									<input class="try-input" type="text" placeholder={p.placeholder ?? ''} bind:value={values[p.name]} />
								{/if}
							</label>
						{/each}
					</div>
				{/if}

				<div class="try-actions">
					<Button variant="filled" tone="primary" size="sm" onclick={runTry} disabled={trying || missingRequired}>
						{trying ? C.tryRunning : C.tryButton}
					</Button>
					<code class="try-url">{previewUrl}</code>
				</div>

				{#if missingRequired}
					<p class="try-hint">{C.tryHint}</p>
				{/if}

				{#if tryError}
					<p class="try-error">{tryError}</p>
				{/if}

				{#if result}
					<div class="try-result">
						<span class="status-badge" class:status-ok={result.ok} class:status-err={!result.ok}>{result.status}</span>
						<ApiCodeBlock code={result.body} />
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>

<style>
	.endpoint {
		scroll-margin-top: 1.5rem;
	}

	.endpoint-head {
		display: flex;
		align-items: center;
		gap: .7rem;
		padding: .75rem .8rem;
		width: 100%;
		text-align: left;
		border: none;
		background: transparent;
		font: inherit;
		cursor: pointer;
		transition: background var(--t-fast);
		-webkit-tap-highlight-color: transparent;

		&:hover {
			background: rgba(255, 255, 255, .5);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: -2px;
		}
	}

	.http-method {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		font-weight: 700;
		color: var(--parch);
		background: var(--green);
		padding: .15rem .55rem;
		letter-spacing: .05em;
		display: inline-block;
	}

	.ep-arrow {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-left: auto;
		flex-shrink: 0;
	}

	.endpoint-path {
		font-family: var(--font-mono);
		font-size: var(--text-md);
		color: var(--ink-eva);
	}

	.endpoint-body {
		padding: 0 .8rem 1rem;
	}

	.endpoint-desc {
		font-size: var(--text-sm);
		color: var(--ink-l);
		line-height: 1.7;
		margin-bottom: 0;

		& :global(code) {
			font-family: var(--font-mono);
			font-size: var(--text-xs);
			color: var(--ink-eva);
		}
	}

	.ep-h {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		color: var(--ink-f);
		margin-bottom: .5rem;
		margin-top: 1.2rem;
	}

	.api-table {
		font-size: var(--text-sm);
		width: 100%;

		& th {
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .1em;
			color: var(--ink-f);
			text-align: left;
			padding: .35rem .6rem .35rem 0;
			border-bottom: 1px solid var(--border);
		}

		& td {
			padding: .35rem .6rem .35rem 0;
			vertical-align: top;
			line-height: 1.6;
			color: var(--ink-l);
		}

		& code {
			font-family: var(--font-mono);
			font-size: var(--text-xs);
			color: var(--ink-eva);
		}
	}

	.examples {
		display: flex;
		flex-direction: column;
		gap: .8rem;

		& .example {
			font-size: var(--text-sm);
			color: var(--ink-l);
			line-height: 1.7;

			& strong {
				display: block;
				margin-bottom: .25rem;
			}
		}
	}

	/* ── Live-Test panel ────────────────────────────── */

	.try-it {
		border: 1px solid var(--parch-dk);
		background: rgba(255, 255, 255, .3);
		padding: .8rem;
	}

	.try-fields {
		display: flex;
		flex-wrap: wrap;
		gap: .7rem;
		margin-bottom: .8rem;
	}

	.try-field {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.try-label {
		letter-spacing: .1em;
		color: var(--ink-f);
	}

	.try-input {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: rgba(255, 255, 255, .55);
		border: 1px solid var(--border);
		padding: .28rem .5rem;
		min-width: 9rem;
		outline: none;

		&:focus {
			border-color: var(--gold);
			background: rgba(255, 255, 255, .8);
		}
	}

	.try-actions {
		display: flex;
		align-items: center;
		gap: .7rem;
		flex-wrap: wrap;
	}

	.try-url {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		overflow-wrap: anywhere;
	}

	.try-hint {
		font-size: var(--text-xs);
		color: var(--gold);
		margin-top: .5rem;
	}

	.try-error {
		font-size: var(--text-xs);
		color: var(--red);
		margin-top: .5rem;
	}

	.try-result {
		margin-top: .8rem;
		display: flex;
		flex-direction: column;
		gap: .4rem;
		align-items: flex-start;
	}

	.status-badge {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		font-weight: 700;
		padding: .1rem .5rem;
		border: 1px solid var(--border);
	}

	.status-ok {
		color: var(--green);
		border-color: color-mix(in srgb, var(--green) 40%, transparent);
		background: color-mix(in srgb, var(--green) 8%, transparent);
	}

	.status-err {
		color: var(--red);
		border-color: color-mix(in srgb, var(--red) 40%, transparent);
		background: color-mix(in srgb, var(--red) 8%, transparent);
	}

	.try-result :global(.code-block-wrapper) {
		width: 100%;
	}
</style>
