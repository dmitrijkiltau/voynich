<script>
	import { STATS } from '$lib';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import Button from '$lib/components/Button.svelte';
	import Section from '$lib/components/Section.svelte';
	import { goto } from '$app/navigation';
	import { getLocale, link } from '$lib/i18n/locale.svelte.js';
	import { pick } from '$lib/i18n/messages.js';
	import { translatorContent } from './translator.content.js';
	import { EXAMPLES, LOADABLE_FOLIO_GROUPS } from './translator.data.js';

	/**
	 * Homepage entry point to the translator. Mirrors the workbench layout of
	 * the full tool, but every action (submit, example, folio) opens the
	 * translator on its own page instead of analysing in place.
	 */

	const C = $derived(translatorContent(getLocale()));

	let { input = $bindable('') } = $props();

	/** @param {Record<string, string>} [params] */
	function openTranslator(params = {}) {
		const query = new URLSearchParams(params).toString();
		goto(link(`/translator${query ? `?${query}` : ''}`));
	}

	/** @param {SubmitEvent} e */
	function onSubmit(e) {
		e.preventDefault();
		const text = input.trim();
		openTranslator(text ? { q: text } : {});
	}

	/** Ctrl/Cmd+Enter submits; plain Enter keeps inserting new phrases. @param {KeyboardEvent} e */
	function onKeydown(e) {
		if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
			e.preventDefault();
			/** @type {HTMLTextAreaElement} */ (e.currentTarget).form?.requestSubmit();
		}
	}
</script>

<Section id="translator-tool">
	<h2 class="tool-title">{C.title}</h2>

	<div class="tr-lab">
		<!-- ── Intro + methodology ─────────────────────────── -->
		<div class="tr-meta">
			<p class="tr-intro">{@html C.intro}</p>
			<InfoCard dark tone="gold" title={C.methodNote.title} class="tr-method-note">
				<p style="margin:0">{@html C.methodNote.text(STATS.lexicon.toString())}</p>
			</InfoCard>
		</div>

		<!-- ── Workbench: input | folio ────────────────────── -->
		<div class="tr-workbench" aria-label={C.title}>

			<!-- Col 1: Input -->
			<form class="input-col" onsubmit={onSubmit}>
				<header class="col-header">
					<span class="lbl-xs panel-label" id="lbl-launch-input">{C.panels.input}</span>
				</header>
				<div class="textarea-wrap">
					<textarea
						class="eva-input"
						bind:value={input}
						onkeydown={onKeydown}
						placeholder={C.inputPlaceholder}
						rows="6"
						spellcheck="false"
						autocomplete="off"
						aria-labelledby="lbl-launch-input"
					></textarea>
					{#if input}
						<button type="button" class="tr-clear" onclick={() => input = ''} aria-label={C.clearAriaLabel} title={C.clearAriaLabel}>✕</button>
					{/if}
				</div>
				<div class="input-actions">
					<div class="example-btns" role="group" aria-label={C.examplesAriaLabel}>
						{#each EXAMPLES as ex (ex.label)}
							<Button variant="ghost" size="xs" mono dark onclick={() => openTranslator({ q: ex.text })} title={ex.text}>{ex.label}</Button>
						{/each}
					</div>
					<Button type="submit" variant="filled" tone="primary">{C.launcher.submit} →</Button>
				</div>
			</form>

			<!-- Col 2: Folio loader -->
			<div class="folio-col" aria-label={C.folioAreaAriaLabel}>
				<header class="col-header">
					<span class="lbl-xs panel-label" id="lbl-launch-folio">{C.panels.folio}</span>
				</header>

				<nav class="folio-keyboard" aria-labelledby="lbl-launch-folio">
					{#each LOADABLE_FOLIO_GROUPS as group (group.q)}
						<details class="folio-group">
							<summary class="folio-group-label">{pick(group.label, getLocale())}</summary>
							<div class="folio-btns">
								{#each group.pages as folioId (folioId)}
									<Button
										variant="ghost"
										size="xs"
										mono
										dark
										onclick={() => openTranslator({ load: folioId })}
										aria-label={C.folioLoadAriaLabel(folioId)}
									>{folioId}</Button>
								{/each}
							</div>
						</details>
					{/each}
				</nav>
			</div>

		</div>
	</div>
</Section>

<style>
	.tool-title {
		text-align: center;
	}

	/* ── Dark lab panel ───────────────────────────────── */

	.tr-lab {
		margin-top: .5rem;
		padding: 1.25rem 1.4rem 1.1rem;
		background: var(--dark-bg);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-lg);
		color: var(--dark-text);
		container-type: inline-size;

		& :global(a) {
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
			text-decoration-color: color-mix(in srgb, var(--gold) 40%, transparent);

			&:hover, &:focus-visible {
				color: var(--dark-text);
				text-decoration-color: var(--dark-border);
			}
		}
	}

	/* ── Intro / methodology ──────────────────────────── */

	.tr-meta {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(260px, 380px);
		gap: 1.4rem 2rem;
		align-items: start;
		padding-bottom: 1.2rem;
		margin-bottom: 1.2rem;
		border-bottom: 1px solid var(--dark-border);

		@container (max-width: 760px) {
			grid-template-columns: 1fr;
		}
	}

	.tr-intro {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: 1.65;
		color: var(--dark-text-dim);

		&::first-letter {
			float: left;
			font-family: var(--font-display);
			font-size: 3.2rem;
			line-height: .8;
			margin: .08rem .22rem 0 0;
			color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));
		}
	}

	:global(.tr-method-note) {
		margin: 0;
		font-size: var(--text-xs);
	}

	/* ── Panel labels ─────────────────────────────────── */

	.panel-label {
		letter-spacing: .16em;
		color: var(--dark-text-dim);
	}

	/* ── Workbench grid ───────────────────────────────── */

	.tr-workbench {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(230px, 300px);
		gap: 1.2rem;
		align-items: start;

		@container (max-width: 760px) {
			grid-template-columns: 1fr;
		}
	}

	.col-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .5rem;
		margin-bottom: .4rem;
		min-height: 1.4rem;
	}

	/* ── EVA input ────────────────────────────────────── */

	.input-col {
		display: flex;
		flex-direction: column;
		gap: .45rem;
		margin: 0;
	}

	.eva-input {
		width: 100%;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--dark-text);
		background: var(--dark-surface);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		padding: .55rem .75rem;
		resize: vertical;
		min-height: 100px;
		line-height: 1.7;
		outline: none;
		transition: border-color var(--t-norm), background var(--t-norm);

		&:focus {
			border-color: color-mix(in srgb, var(--gold) 55%, transparent);
			background: color-mix(in srgb, var(--dark-text) 4%, var(--dark-surface));
			box-shadow: 0 0 0 3px color-mix(in srgb, var(--gold) 12%, transparent);
		}

		&::placeholder {
			color: var(--dark-text-mid);
			opacity: .65;
			font-style: italic;
		}
	}

	/* ── Textarea wrapper / clear ─────────────────────── */

	.textarea-wrap {
		position: relative;

		& .tr-clear {
			position: absolute;
			top: .35rem;
			right: .35rem;
			display: grid;
			place-content: center;
			width: 1.6rem;
			height: 1.6rem;
			padding: 0;
			border: 1px solid transparent;
			border-radius: var(--radius-md);
			background: transparent;
			color: var(--dark-text-mid);
			font-family: var(--font-ui);
			font-size: var(--text-sm);
			line-height: 1;
			cursor: pointer;
			opacity: 0;
			transition: opacity var(--t-norm), color var(--t-fast), background var(--t-fast), border-color var(--t-fast);

			&:hover, &:focus-visible {
				background: color-mix(in srgb, var(--red) 16%, transparent);
				border-color: color-mix(in srgb, var(--red) 45%, transparent);
				color: color-mix(in srgb, var(--red) 75%, var(--dark-text));
			}

			&:focus-visible {
				outline: 2px solid color-mix(in srgb, var(--gold) 65%, var(--dark-text));
				outline-offset: 1px;
			}
		}

		&:hover .tr-clear,
		&:focus-within .tr-clear {
			opacity: 1;
		}
	}

	/* ── Examples + submit ────────────────────────────── */

	.input-actions {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: .6rem 1rem;

		@container (max-width: 480px) {
			flex-direction: column;
		}
	}

	.example-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
	}

	/* ── Folio panel ──────────────────────────────────── */

	.folio-col {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		overflow: hidden;
		background: var(--dark-surface);

		& .col-header {
			background: color-mix(in srgb, var(--dark-text) 6%, var(--dark-surface));
			border-bottom: 1px solid var(--dark-border);
			padding: .4rem .7rem;
			margin-bottom: 0;
		}
	}

	.folio-keyboard {
		display: flex;
		flex-direction: column;
		overflow: auto;
		max-height: 260px;
	}

	.folio-group {
		border-bottom: 1px solid var(--dark-border);

		&:last-child { border-bottom: none; }
	}

	.folio-group-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		color: var(--dark-text-dim);
		background: color-mix(in srgb, var(--dark-text) 3%, var(--dark-surface));
		padding: .3rem .6rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		cursor: pointer;
		transition: background var(--t-fast);

		&::after {
			content: '▸';
			font-size: var(--text-xs);
			opacity: .45;
			transition: transform var(--t-fast);
			flex-shrink: 0;
		}

		.folio-group[open] &::after { transform: rotate(90deg); }
		&:hover { background: color-mix(in srgb, var(--dark-text) 7%, var(--dark-surface)); }

		&:focus-visible {
			outline: 2px solid color-mix(in srgb, var(--gold) 65%, var(--dark-text));
			outline-offset: -2px;
		}
	}

	.folio-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
		padding: .4rem .6rem;
		background: var(--dark-bg);
	}

	/* ── Mobile ───────────────────────────────────────── */

	@container (max-width: 480px) {
		.tr-lab { padding: 1rem; }
	}

	@media print {
		.tr-lab { display: none; }
	}
</style>
