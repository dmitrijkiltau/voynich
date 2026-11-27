<script>
	import { CLASSES } from './word-classes.data.js';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import Section from '$lib/components/Section.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { wordClassesContent } from './word-classes.content.js';
	import { LEXICON } from '$lib/components/sections/archive/model.js';

	const C = $derived(wordClassesContent(getLocale()));

	/** @type {{ onLinkFilter?: (eva: string) => void }} */
	let { onLinkFilter = undefined } = $props();

	const lexLookup = $derived(new Map(LEXICON.map(e => [e.eva, e])));

	/** @param {string} eva */
	function inLexicon(eva) {
		return lexLookup.has(eva.replace(/[·\s]/g, ''));
	}

	/** @param {string[]} words */
	function knownCount(words) {
		return words.filter(w => inLexicon(w)).length;
	}
</script>

<Section id="word-classes">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<div class="table-wrap">
		<table class="dt">
			<thead>
				<tr>
					<th>{C.columns.cls}</th>
					<th>{C.columns.words}</th>
					<th>{C.columns.fn}</th>
				</tr>
			</thead>
			<tbody>
				{#each CLASSES as c (c.cls)}
					<tr>
						<td>
							<strong>{c.cls}</strong>
							{#if c.rules?.length}
								<div class="class-rules">
									{#each c.rules as rule (rule)}
										<RuleButton id={rule}>{rule}</RuleButton>
									{/each}
								</div>
							{/if}
						</td>
						<td>
							{#if onLinkFilter}
								<div class="word-links">
									{#each c.words as w (w)}
										<button
											class="word-btn"
											class:found={inLexicon(w)}
											class:unknown={!inLexicon(w)}
											onclick={() => onLinkFilter(w.replace(/[·\s]/g, ''))}
											title={inLexicon(w) ? `${w}: ${lexLookup.get(w.replace(/[·\s]/g, ''))?.de ?? ''}` : `${w} (nicht im Lexikon)`}
										><Eva>{w}</Eva></button>
									{/each}
								</div>
							{:else}
								{#each c.words as w, i (w)}
									<span class="word-inline" class:found={inLexicon(w)} title={inLexicon(w) ? lexLookup.get(w.replace(/[·\s]/g, ''))?.de ?? '' : ''}><Eva>{w}</Eva>{i < c.words.length - 1 ? ' · ' : ''}</span>
								{/each}
							{/if}
							<div class="lex-count">
								{knownCount(c.words)}/{c.words.length} {C.inLexicon}
							</div>
						</td>
						<td class="meaning">{c.fn}</td>
					</tr>
				{/each}
			</tbody>
		</table>

		<InfoCard tone="green" title={C.exclTitle} class="excl-box">
			<p style="margin:0;font-size:var(--text-xs)">{@html C.exclIntroHtml}</p>
			<ul class="excl-list">
				<li><Eva>-ody</Eva>-Absätze und <Eva>chedy/shedy</Eva> nie im selben Paragraphen (f57r)</li>
				<li><Eva>sheol</Eva> dominant am Zeilenende; <Eva>daiin</Eva> dominant am Zeilenanfang</li>
				<li><Eva>chalal</Eva> ausschließlich <em>nach</em> <Eva>sheol</Eva>, nie davor</li>
			</ul>
		</InfoCard>
	</div>
</Section>

<style>


	:global(.excl-box) {
		margin-top: 1.2rem;
	}

	.excl-list {
		padding-left: 1.2rem;
		margin-top: .4rem;
		font-size: var(--text-xs);

		& li {
			margin-bottom: .2rem;
		}
	}

	.class-rules {
		display: flex;
		flex-wrap: wrap;
		gap: .2rem;
		margin-top: .25rem;
	}

	.word-links {
		display: flex;
		flex-wrap: wrap;
		gap: .15rem .35rem;
	}

	.word-btn {
		font-family: inherit;
		font-size: inherit;
		border: 1px solid transparent;
		padding: .1rem .25rem;
		cursor: pointer;
		background: none;
		transition: all var(--t-fast);

		&.found {
			color: var(--green);
		}

		&.unknown {
			color: var(--ink-f);
			opacity: .65;
		}

		&:hover, &:focus-visible {
			background: color-mix(in srgb, var(--gold) 10%, transparent);
			border-color: var(--gold);
			outline: none;
		}
	}

	.word-inline {
		transition: opacity var(--t-fast);

		&.found {
			color: var(--green);
		}
	}

	.lex-count {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		margin-top: .2rem;
	}
</style>
