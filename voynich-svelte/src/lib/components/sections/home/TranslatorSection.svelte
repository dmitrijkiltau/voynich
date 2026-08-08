<script>
import { STATS, FOLIO_PAGES, isConf5 } from '$lib';
import InfoCard from '$lib/components/InfoCard.svelte';
import Chip from '$lib/components/Chip.svelte';
import Button from '$lib/components/Button.svelte';
import Section from '$lib/components/Section.svelte';
import { folioSlug, deriveParagraphInfo } from '$lib/eva-utils.js';
import { lookupWord, lexLookup, computeFolioReadability, r6Prognosis } from '$lib/lexicon-lookup.js';
import { getLexiconKind } from '$lib/components/sections/lexicon/lexicon.data.js';
import { MAPPING } from '$lib/components/sections/methodology/mapping.data.js';
import { slide } from 'svelte/transition';
import { page } from '$app/stores';
import { getLocale } from '$lib/i18n/locale.svelte.js';
import { pick } from '$lib/i18n/messages.js';
import { translatorContent } from './translator.content.js';
import { toStars } from '$lib';
import { stripPrefixes, checkR41, checkR65, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from './gibberish.utils.js';

	const C = $derived(translatorContent(getLocale()));

	let { input = $bindable('') } = $props();

	const EXAMPLES = [
		{ label: 'f103r P.23', text: 'daiin sheckhy lchedy chckhy shol' },
		{ label: 'f57r P.5',   text: 'qokcho daiin cheeodam' },
		{ label: 'f57r P.9',   text: 'sar al daiindy qokaiin taiir' },
		{ label: 'f103r P.17', text: 'or aiin sheol daiin' },
		{ label: 'f103r P.42', text: 'tshey sheol chalal' },
		{ label: 'f6v/f7v',    text: 'lor lshol kaiim' },
		{ label: 'f13r P.1',   text: 'torshor opchy shol dy qopchy shol' },
		{ label: 'f20r P.13',  text: 'chor chor cheey tchey' },
		{ label: 'f77r P.21',  text: 'cheeol daiin sheol' },
		{ label: 'f21r P.7',   text: 'shoeor cheor chokeody cho cthor shy' },
		{ label: 'f21v P.6',   text: 'sho tsho chotshol chol todaiin daiin' },
		{ label: 'f72r1 R1',   text: 'otam otam chotam daiin sheol' },
		{ label: 'f23r P.6',   text: 'tshol daiidal daiin dal' },
		{ label: 'f23v P.6',   text: 'tshol otshor olsar' },
	];

	// ── Folio JSON eager-load (shared pattern with FolioRegister) ────────────
	const _folios = /** @type {Record<string, any>} */ (
		import.meta.glob('../../../folios/*.json', { eager: true })
	);

	/** @param {string} pageId @returns {any} */
	function getLocalFolioData(pageId) {
		const mod = _folios[`../../../folios/${folioSlug(pageId)}.json`];
		return mod ? (mod.default ?? mod) : null;
	}

	// ── Lookup helpers ────────────────────────────────────────────────────────
	// lexLookup and lookupWord are imported from $lib/lexicon-lookup.js

	/**
	 * Fallback for lone EVA graphemes (e.g. inserted from the mapping grid):
	 * shows the character mapping instead of [x?]. Deliberately not part of
	 * lookupWord — readability stats and the API must keep lexicon semantics.
	 * @param {string} w
	 * @returns {{ eva: string, heb: string, de: string, matchType: 'grapheme' } | null}
	 */
	function graphemeLookup(w) {
		const m = MAPPING.find(e => e.eva === w);
		return m ? { eva: w, heb: m.heb, de: m.name, matchType: 'grapheme' } : null;
	}

	// ── Paragraph model ───────────────────────────────────────────────────────
	// Each non-empty line in `input` is one paragraph.

	const paragraphs = $derived(
		input.split(/[\n=]+/).map(s => s.trim()).filter(Boolean)
	);

	const paraResults = $derived(
		paragraphs.map((para, i) => {
			const words = para.split(/[\s·,.]+/).map(s => s.trim()).filter(Boolean);
			// Rich structural metadata from last JSON load, valid while textarea matches.
			const loadedInfo = (input === _inputFromLoad) ? loadedParaInfos?.[i] : null;
			const results = words.map((w, j) => {
				const lt = loadedInfo?.tokens?.[j];
				let wordText = w;
				/** @type {import('$lib/eva-utils.js').EvaMarker[]} */
				const extraMarkers = [];
				while (wordText.endsWith('-') || wordText.endsWith('=')) {
					if (wordText.endsWith('-')) {
						wordText = wordText.slice(0, -1);
						if (!extraMarkers.includes('lineEnd')) extraMarkers.push('lineEnd');
					}
					if (wordText.endsWith('=')) {
						wordText = wordText.slice(0, -1);
						if (!extraMarkers.includes('colophon')) extraMarkers.push('colophon');
					}
				}
				const match = lt?.word === wordText;
				return {
					word: wordText,
					lookup: lookupWord(wordText) ?? graphemeLookup(wordText),
					grammar: checkWordGrammar(wordText),
					postMarkers: match ? (lt?.postMarkers ?? []) : extraMarkers,
					uncertain: match ? (lt?.uncertain ?? false) : false,
				};
			});
			// Grapheme fallbacks don't count as known — coverage means lexicon-known words.
			const knownCount = results.filter(r => r.lookup && r.lookup.matchType !== 'grapheme').length;
			const isLineEnd = results.some(r => r.postMarkers.includes('lineEnd'));
			const isColophon = results.some(r => r.postMarkers.includes('colophon'));
			return { id: loadedInfo?.id ?? `P.${i + 1}`, raw: para, words, results, knownCount, totalCount: words.length, isLineEnd, isColophon };
		})
	);

	const _totalWords = $derived(paraResults.reduce((s, p) => s + p.totalCount, 0));
	const _totalKnown = $derived(paraResults.reduce((s, p) => s + p.knownCount, 0));

	const loadedReadability = $derived.by(() => {
		if (input !== _inputFromLoad || !_inputFromLoad || !loadedFolioId) return null;
		const data = getLocalFolioData(loadedFolioId);
		return data ? computeFolioReadability(data) : null;
	});

	// ── Paragraph/title grouping ──────────────────────────────────────────────
	// Phrases (P.n) are grouped into paragraphs, and titles (T.n) into their own
	// single-phrase group, at the manuscript's `=` marker (colophon post-marker):
	// consecutive phrases share one group until a colophon closes it. Without a
	// loaded folio structure to source that marker from, every phrase closes its
	// own paragraph.
	const analysis = $derived.by(() => {
		const usingLoadedStructure = Boolean(input === _inputFromLoad && _inputFromLoad && loadedParaInfos?.length);
		let closed = true;
		let paraNum = 0;
		let titleNum = 0;
		let paragraphCount = 0;
		let titleCount = 0;
		let phraseCount = 0;
		const groupHeaders = paraResults.map(p => {
			const isTitle = p.id.startsWith('T');
			let header = null;
			if (closed) {
				header = isTitle ? C.panels.titleLabel(++titleNum) : C.panels.paragraphLabel(++paraNum);
				isTitle ? titleCount++ : paragraphCount++;
			}
			if (!isTitle) phraseCount++;
			closed = !usingLoadedStructure || p.isColophon;
			return header;
		});
		return { groupHeaders, paragraphCount, titleCount, phraseCount };
	});

	// ── Accordion state ───────────────────────────────────────────────────────
	// Index of the currently open phrase; -1 = all collapsed.
	let openPhrase = $state(0);
	let accordionEl = $state(/** @type {HTMLElement | null} */ (null));

	// ── Folio loader ──────────────────────────────────────────────────────────

	let folioMsg     = $state('');
	let folioType    = $state('');
	let loadedFolioId = $state('');

	// Rich paragraph infos from the last JSON-loaded folio.
	// Only valid while `input` matches `_inputFromLoad` (i.e. user has not edited the textarea).
	/** @type {import('$lib/eva-utils.js').ParagraphInfo[] | null} */
	let loadedParaInfos  = $state(null);
	let _inputFromLoad   = $state('');

	const R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy'];

	/**
	 * Run grammar checks on a word (R41 prefix hierarchy, R65 glyph position classes,
	 * R40 root cap, D1/D2).
	 * Detects R41 connective tokens (prefix chain + relative suffix, no lexical root).
	 * @param {string} word
	 * @returns {{ r41: { valid: boolean, reason?: string }, r65: { valid: boolean, reason?: string }, r40: string | null, d1: boolean, d2: boolean, rootCons: number | null, prefixes: string[], root: string, connective: boolean } | null}
	 */
	function checkWordGrammar(word) {
		const w = word.toLowerCase().trim();
		if (lexLookup(w)) return null;
		// R65 prüft das vollständige Token (Frequenzbasis über rohe Wortformen erhoben)
		const r65 = checkR65(w);
		const { prefixes, root } = stripPrefixes(w);
		if (!prefixes.length && r65.valid) return null;
		if (!prefixes.length) {
			return { r41: { valid: true }, r65, r40: null, d1: false, d2: false, rootCons: null, prefixes: [], root: w, connective: false };
		}
		const r41 = checkR41(prefixes);

		// R41 Konnektiv: Präfixkette + Relativsuffix, keine lexikalische Wurzel
		if (r41.valid && R41_RELATIVE_SUFFIXES.includes(root)) {
			return { r41, r65, r40: null, d1: false, d2: false, rootCons: null, prefixes, root, connective: true };
		}

		let r40 = null;
		let d1 = false;
		let d2 = false;
		let rootCons = null;
		if (r41.valid) {
			const { count, tokens } = analyzeRoot(root);
			rootCons = count;
			r40 = count <= 3 ? 'cap' : 'pass';
			d1 = tokens.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === tokens[i - 1]);
			d2 = tokens.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(tokens[i - 1]));
		}
		return { r41, r65, r40, d1, d2, rootCons, prefixes, root, connective: false };
	}

	/**
	 * Extract majority-voted ParagraphInfo objects from a local folio JSON.
	 * Skips erased-key L.* rows; includes P, Q, T and any other paragraph types.
	 * Sorts by section letter, section number, then line number (e.g. P1.3 < P2.1 < Q.9).
	 * @param {any} data
	 * @returns {import('$lib/eva-utils.js').ParagraphInfo[] | null}
	 */
	function extractParaInfosFromJson(data) {
		const paras = data?.transcriptions?.paragraphs;
		if (!paras) return null;

		/** @param {string} k @returns {[string, number, number]} */
		function parseKey(k) {
			const dot = k.indexOf('.');
			const pre  = dot >= 0 ? k.slice(0, dot) : k;
			const line = dot >= 0 ? parseInt(k.slice(dot + 1), 10) : 0;
			const m = pre.match(/^([A-Za-z]+)(\d*)$/);
			return [m?.[1] ?? pre, parseInt(m?.[2] || '0', 10), line];
		}

		return Object.entries(paras)
			.filter(([id]) => !/^L/i.test(id))
			.sort(([a], [b]) => {
				const [la, na, ia] = parseKey(a);
				const [lb, nb, ib] = parseKey(b);
				return la.localeCompare(lb) || na - nb || ia - ib;
			})
			.map(([id, variants]) =>
				deriveParagraphInfo(id, /** @type {Record<string,string>} */ (variants))
			)
			.filter(info => info.tokens.length > 0);
	}

	/** @param {string} pageId */
	function fetchFolio(pageId) {
		const localData = getLocalFolioData(pageId);
		if (localData) {
			const infos = extractParaInfosFromJson(localData);
			if (infos?.length) {
				const text = infos.map(info => info.tokens.map(t => {
				let w = t.word;
				if (t.postMarkers.includes('lineEnd')) w += '-';
				if (t.postMarkers.includes('colophon')) w += '=';
				return w;
			}).join(' ')).join('\n');
				_inputFromLoad = text;
				input = text;
				loadedParaInfos = infos;
				loadedFolioId = pageId;
				openPhrase = 0;
				folioMsg  = C.folioStatus.local(pageId, infos.length);
				folioType = 'ok';
				return;
			}
		}
		folioMsg  = C.folioStatus.error(`${pageId} nicht gefunden`);
		folioType = 'error';
	}

	$effect(() => {
		const loadId = $page.url.searchParams.get('load');
		if (loadId && !loadedFolioId) {
			fetchFolio(loadId);
		}
	});
</script>

<Section id="translator-tool">
	<h2 class="tool-title">{C.title}</h2>

	<div class="tool">
		<div class="tool-intro">
			<p class="dropcap">{@html C.intro}</p>
		</div>
		
		<InfoCard tone="red" title={C.methodNote.title} class="method-note">
			<p style="margin:0">{@html C.methodNote.text(STATS.lexicon.toString())}</p>
		</InfoCard>

		<div class="tool-area" aria-label={C.title}>
			<!-- ── Top grid: Input | Folio ── -->
			<div class="top-grid">

				<!-- Col 1: Input -->
				<div class="input-col">
					<header class="col-header">
						<span class="lbl-xs panel-label" id="lbl-input">{C.panels.input}</span>
						<div class="input-col-badges">
							{#if input === _inputFromLoad && _inputFromLoad && loadedFolioId}
								<Chip corpus={getLocalFolioData(loadedFolioId)?.languageClass}>{loadedFolioId}</Chip>
							{/if}
						</div>
					</header>
					<div class="textarea-wrap">
						<textarea
							class="eva-input"
							bind:value={input}
							placeholder={C.inputPlaceholder}
							rows="6"
							aria-labelledby="lbl-input"
						></textarea>
						{#if input}
							<div class="clear-btn-wrap">
								<Button variant="ghost" tone="danger" size="icon" shape="square" onclick={() => input = ''} aria-label={C.clearAriaLabel} title={C.clearAriaLabel}>
									✕
								</Button>
							</div>
						{/if}
					</div>
					<div class="example-btns" role="group" aria-label={C.examplesAriaLabel}>
						{#each EXAMPLES as ex (ex.label)}
							<Button variant="ghost" size="xs" mono onclick={() => input = ex.text} title={ex.text}>{ex.label}</Button>
						{/each}
					</div>
				</div>

				<!-- Col 2: Folio loader -->
				<div class="folio-col" aria-label={C.folioAreaAriaLabel}>
					<header class="col-header">
						<span class="lbl-xs panel-label" id="lbl-folio">{C.panels.folio}</span>
					</header>

					<div class="folio-keyboard" role="navigation" aria-labelledby="lbl-folio">
					{#each FOLIO_PAGES as group (group.q)}
						<details class="folio-group">
							<summary class="folio-group-label">{pick(group.label, getLocale())}</summary>
								<div class="folio-btns">
									{#each group.pages as page (page)}
										<Button
											variant="ghost"
											size="xs"
											mono
											active={loadedFolioId === page && input === _inputFromLoad && Boolean(_inputFromLoad)}
											activeVariant="soft"
											tone="warning"
											onclick={() => fetchFolio(page)}
											aria-label={C.folioLoadAriaLabel(page)}
										>{page}</Button>
									{/each}
								</div>
							</details>
						{/each}
					</div>

					{#if input === _inputFromLoad && _inputFromLoad && loadedParaInfos?.length}
						<div class="folio-para-list">
							{#each loadedParaInfos as info, i (info.id)}
								<Button
									variant="ghost"
									size="2xs"
									mono
									active={openPhrase === i}
									activeVariant="soft"
									tone="warning"
									onclick={() => { openPhrase = i; accordionEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }}
								>{info.id}</Button>
							{/each}
						</div>
					{/if}

					{#if folioMsg}
						<p class="folio-status" class:ok={folioType === 'ok'} class:error={folioType === 'error'}>
							{folioMsg}
						</p>
					{/if}
				</div>

			</div>

			<!-- ── Paragraph accordion ── -->
			{#if paraResults.length > 0}
				<div class="para-accordion" bind:this={accordionEl}>

					<!-- Accordion control bar -->
					<div class="para-acc-bar">
						<span class="lbl-xs panel-label">{C.panels.analysis}</span>
						<div class="para-acc-chips">
							<Chip mono>{C.panels.paragraphCountLabel(analysis.paragraphCount)}</Chip>
							<Chip mono>{C.panels.titleCountLabel(analysis.titleCount)}</Chip>
							<Chip mono>{C.panels.phraseCountLabel(analysis.phraseCount)}</Chip>
							{#if loadedReadability}
								<Chip mono variant="green" title={C.readabilityFolioLabel(loadedReadability.pct, loadedReadability.known, loadedReadability.total)}>
									L: {loadedReadability.pct} %
								</Chip>
							{/if}
						</div>
					</div>

					{#each paraResults as p, i (i)}
						{#if analysis.groupHeaders[i]}
							<div class="para-group-hd">{analysis.groupHeaders[i]}</div>
						{/if}
						<div class="para-item">

							<!-- Accordion header (only when multiple phrases) -->
							{#if paraResults.length > 1}
								<Button
									variant="ghost"
									fullWidth
									active={openPhrase === i}
									activeVariant="soft"
									onclick={() => { openPhrase = openPhrase === i ? -1 : i; }}
									aria-expanded={openPhrase === i}
								>
									<span class="para-hd-chevron">{openPhrase === i ? '▼' : '▶'}</span>
									<span class="para-hd-id">{C.panels.phraseLabel(i + 1)}</span>
									<span class="para-hd-preview">{p.raw.length > 60 ? p.raw.slice(0, 60) + '…' : p.raw}{p.isColophon ? '=' : ''}</span>
									{@const ratio = p.totalCount > 0 ? p.knownCount / p.totalCount : 0}
								<span
									class="para-hd-cov"
									class:para-hd-cov--high={ratio >= .8}
									class:para-hd-cov--mid={ratio >= .5 && ratio < .8}
									class:para-hd-cov--low={ratio < .5}
									title={C.paraCountTitle(p.knownCount, p.totalCount)}
								>{p.knownCount}/{p.totalCount}</span>
								</Button>
							{/if}

							<!-- Accordion body -->
							{#if paraResults.length === 1 || openPhrase === i}
								<div class="para-body" transition:slide={{ duration: 150 }}>

									<!-- Hebrew -->
									<div class="para-subsec">
										<span class="lbl-xs panel-label" id="lbl-heb-{i}">{C.panels.hebrew}</span>
										<div
											class="result-heb"
											aria-labelledby="lbl-heb-{i}"
											aria-live="polite"
											lang="he"
											dir="rtl"
										>
											{p.results.map(r => r.lookup ? r.lookup.heb : `[${r.word}?]`).join('  ·  ')}
										</div>
									</div>

									<!-- German -->
									<div class="para-subsec">
										<span class="lbl-xs panel-label" id="lbl-de-{i}">{C.panels.german}</span>
										<div
											class="result-de"
											aria-labelledby="lbl-de-{i}"
											aria-live="polite"
										>
											{p.results.map(r => r.lookup ? r.lookup.de : '???').join(' | ')}
										</div>
									</div>

									<!-- Token analysis -->
									<div class="para-subsec">
										<span class="lbl-xs panel-label">{C.panels.tokens}</span>
										<div class="token-row" role="list" aria-label={C.tokensAriaLabel(p.id)}>
											{#each p.results as r, j (r.word + '-' + j)}
												{@const r6 = r6Prognosis(r.word, r.postMarkers)}
												<span
													class="tok"
													class:found={r.lookup?.matchType === 'found'}
													class:prefix={r.lookup?.matchType === 'prefix'}
													class:grapheme={r.lookup?.matchType === 'grapheme'}
													class:unknown={!r.lookup}
													class:tok--uncertain={r.uncertain}
													role="listitem"
													title={r.lookup ? r.lookup.de : C.unknown}
												>
													<span class="tok-eva">{r.word}{r.uncertain ? '·' : ''}</span>
													<span class="tok-heb" lang="he" dir="rtl">{r.lookup ? r.lookup.heb : '?'}</span>
													{#if r.grammar || r6}
														<span class="tok-grammar">
															{#if r6}
																<span class="gr-flag {r6 === 'death' ? 'gr-prog-death' : 'gr-prog-heal'}" title={r6 === 'death' ? C.grammar.r6Death : C.grammar.r6Heal}>R6</span>
															{/if}
															{#if r.grammar}
																{#if !r.grammar.r65.valid}
																	<span class="gr-flag gr-invalid" title={C.grammar.r65Fail(r.grammar.r65.reason ?? '')}>R65</span>
																{/if}
																{#if r.grammar.connective}
																	<span class="gr-flag gr-connective" title={C.grammar.connective}>KON</span>
																{:else}
																	{#if !r.grammar.r41.valid}
																		<span class="gr-flag gr-invalid" title={C.grammar.r41Fail(r.grammar.r41.reason ?? '')}>R41</span>
																	{/if}
																	{#if r.grammar.r40 === 'cap'}
																		<span class="gr-flag gr-cap" title={C.grammar.r40Cap}>R40</span>
																	{/if}
																	{#if r.grammar.d1}
																		<span class="gr-flag gr-warn" title={C.grammar.d1}>D1</span>
																	{/if}
																	{#if r.grammar.d2}
																		<span class="gr-flag gr-warn" title={C.grammar.d2}>D2</span>
																	{/if}
																{/if}
															{/if}
														</span>
													{/if}
												</span>
												{#if r.postMarkers.includes('plant')}
													<span class="tok-mrk tok-mrk--plant" aria-hidden="true" title={"{plant}"}>✿</span>
												{/if}
												{#if r.postMarkers.includes('lineEnd')}
													<span class="tok-mrk tok-mrk--line-end" aria-hidden="true" title={C.markLineEnd}>↵</span>
												{/if}
												{#if r.postMarkers.includes('colophon')}
													<span class="tok-mrk tok-mrk--colophon" aria-hidden="true" title={C.markColophon}>⊢</span>
												{/if}
											{/each}
										</div>
									</div>

									<!-- Word-for-word table -->
									<div class="para-subsec">
										<span class="lbl-xs panel-label">{C.panels.gloss}</span>
										<div class="table-wrap">
											<table class="gloss-table" aria-label={C.glossAriaLabel(p.id)}>
												<thead>
													<tr>
														<th scope="col">{C.glossColumns.eva}</th>
														<th scope="col">{C.glossColumns.heb}</th>
														<th scope="col">{C.glossColumns.de}</th>
														<th scope="col">{C.glossColumns.conf}</th>
														<th scope="col">{C.glossColumns.type}</th>
													</tr>
												</thead>
												<tbody>
													{#each p.results as r, j ('g-' + p.id + '-' + r.word + '-' + j)}
														<tr class:row-unknown={!r.lookup}>
															<td class="g-eva" class:g-eva--uncertain={r.uncertain}>{r.word}</td>
															<td class="g-heb" lang="he" dir="rtl">{r.lookup ? r.lookup.heb : '—'}</td>
															<td class="g-de">{r.lookup ? r.lookup.de : C.unknown}</td>
															<td class="g-st" class:g5={r.lookup && isConf5(r.lookup.confidenceStars)}>{r.lookup ? toStars(r.lookup.confidenceStars) : '—'}</td>
															<td class="lbl-xs g-kind">
																{r.lookup ? (r.lookup.kind ?? getLexiconKind(r.lookup)) : '—'}
																{#if r.postMarkers.includes('plant')}<span class="g-mrk g-mrk--plant" title={"{plant}"}>✿</span>{/if}
																{#if r.postMarkers.includes('lineEnd')}<span class="g-mrk g-mrk--line-end" title={C.markLineEnd}>↵</span>{/if}
																{#if r.postMarkers.includes('colophon')}<span class="g-mrk g-mrk--colophon" title={C.markColophon}>⊢</span>{/if}
															</td>
														</tr>
													{/each}
												</tbody>
											</table>
										</div>
									</div>

								</div>
							{/if}
						</div>
					{/each}

				</div>
			{/if}
		</div>
	</div>
</Section>

<style>
	.tool-title {
		text-align: center;
	}

  .tool {
    display: flex;
		justify-content: space-between;
    flex-wrap: wrap;
    gap: 0 2rem;

    & > .tool-intro, & > :global(.method-note) {
      flex: 0 1 480px;
    }

    & :global(.method-note) {
      margin-top: 0;
      font-size: var(--text-xs);
    }
  }

	/* ── Shell ─────────────────────────────────────────── */

	.tool-area {
		flex: 1 1 960px;
		container-type: inline-size;
		background: var(--glass-sm);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		padding: 1.25rem 1.5rem 1rem;
		margin: 1rem 0 1.5rem;
	}

	/* ── Top grid ─────────────────────────────────────── */

	.top-grid {
		display: grid;
		grid-template-columns: 1fr minmax(220px, 320px);
		gap: 1.2rem;
		align-items: start;

		@container (max-width: 680px) {
			grid-template-columns: 1fr;
		}
	}

	.col-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: .4rem;
		min-height: 1.4rem;
	}

	/* ── Panel labels ─────────────────────────────────── */

	.panel-label {
		letter-spacing: .16em;
	}

	/* ── Coverage + folio badges ─────────────────────── */

	.input-col-badges {
		display: flex;
		align-items: center;
		gap: .3rem;
	}

	/* ── EVA input ────────────────────────────────────── */

	.eva-input {
		width: 100%;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: var(--glass-lg);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		padding: .55rem .75rem;
		resize: vertical;
		min-height: 100px;
		line-height: 1.7;
		outline: none;
		transition: border-color var(--t-norm), background var(--t-norm);

		&:focus {
			border-color: var(--gold);
			background: var(--glass-xl);
			box-shadow: 0 0 0 3px color-mix(in srgb, var(--gold) 12%, transparent);
		}

		&::placeholder {
			color: var(--ink-f);
			opacity: .55;
			font-style: italic;
		}
	}

	/* ── Example buttons ──────────────────────────────── */

	.example-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
		margin-top: .6rem;
	}

	/* ── Textarea wrapper ───────────────────── */

	.textarea-wrap {
		position: relative;

		& .clear-btn-wrap {
			position: absolute;
			top: .4rem;
			right: .4rem;
			opacity: 0;
			transition: opacity var(--t-norm);
		}

		&:hover .clear-btn-wrap,
		&:focus-within .clear-btn-wrap {
			opacity: 1;
		}
	}

	/* ── Hebrew / German output ───────────────────────── */

	.result-heb {
		max-height: 10rem;
		font-family: var(--font-hebrew);
		font-size: var(--text-xl);
		direction: rtl;
		line-height: 2.1;
		color: var(--blue);
		background: var(--glass-sm);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-md);
		padding: .45rem .75rem;
		word-break: break-word;
		overflow: auto;
	}

	.result-de {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: var(--text-base);
		color: var(--ink-l);
		padding: .45rem 0 .45rem .75rem;
		border-left: 2px solid var(--gold);
		min-height: 1.8rem;
		line-height: 1.5;
	}

	/* ── Folio panel ──────────────────────────────────── */

	.folio-col {
		display: flex;
		flex-direction: column;
		gap: 0;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-md);
		overflow: hidden;
		background: var(--glass-sm);
	}

	.folio-col .col-header {
		background: var(--parch-l);
		border-bottom: 1px solid var(--parch-dk);
		padding: .38rem .7rem;
		margin-bottom: 0;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50%       { opacity: .35; }
	}

	.folio-keyboard {
		display: flex;
		flex-direction: column;
		gap: 0;
		overflow: auto;
		max-height: 260px;
	}

	.folio-group {
		border-bottom: 1px solid var(--parch-dk);

		&:last-child { border-bottom: none; }
	}

	.folio-group-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		color: var(--ink-l);
		background: var(--parch-l);
		padding: .3rem .6rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		transition: background var(--t-fast);

		&::after {
			content: '▶';
			font-size: var(--text-xs);
			opacity: .4;
			transition: transform var(--t-fast);
			flex-shrink: 0;
		}

		.folio-group[open] &::after { transform: rotate(90deg); }
		&:hover { background: var(--parch-dk); }

		&:focus-visible {
			outline: 2px solid var(--gold);
			outline-offset: -2px;
		}
	}

	.folio-btns {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
		padding: .4rem .6rem;
		background: var(--glass-sm);
	}

	.folio-para-list {
		display: flex;
		flex-wrap: wrap;
		gap: .2rem;
		padding: .4rem .6rem;
		border-top: 1px solid var(--parch-dk);
		background: var(--glass-xs);
	}

	.folio-status {
		padding: .3rem .7rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		border-top: 1px solid var(--parch-dk);
		background: var(--glass-sm);
		margin: 0;
		line-height: 1.4;

		&.ok    { color: var(--green); }
		&.error { color: var(--red); }
	}

	/* ── Paragraph accordion ─────────────────────────── */

	.para-accordion {
		margin-top: 1.1rem;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-md);
		overflow: hidden;
	}

	.para-acc-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .75rem;
		padding: .38rem .75rem;
		background: var(--parch-l);
		border-bottom: 1px solid var(--parch-dk);
	}

	.para-acc-chips {
		display: flex;
		align-items: center;
		gap: .3rem;
	}

	.para-group-hd {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--ink-l);
		background: var(--tint-xs);
		padding: .3rem .75rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.para-item {
		border-bottom: 1px solid color-mix(in srgb, var(--parch-dk) 70%, transparent);

		&:last-child { border-bottom: none; }

		& :global(.btn--full) {
			justify-content: flex-start;
			gap: .55rem;
			padding: .33rem .75rem;
		}
	}

	.para-hd-chevron {
		font-size: var(--text-xs);
		color: var(--ink-f);
		flex-shrink: 0;
		width: 1ch;
		line-height: 1;
	}

	.para-hd-id {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--gold);
		font-weight: 700;
		flex-shrink: 0;
		white-space: nowrap;
	}

	.para-hd-preview {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		flex: 1;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.para-hd-cov {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		background: var(--tint-xs);
		border: 1px solid var(--parch-dk);
		padding: 0 .35rem;
		flex-shrink: 0;

		&.para-hd-cov--high {
			background: color-mix(in srgb, var(--green) 10%, var(--parch-d));
			border-color: color-mix(in srgb, var(--green) 30%, transparent);
			color: var(--green);
		}

		&.para-hd-cov--mid {
			background: color-mix(in srgb, var(--gold) 12%, var(--parch-d));
			border-color: color-mix(in srgb, var(--gold) 35%, transparent);
			color: var(--gold);
		}

		&.para-hd-cov--low {
			background: color-mix(in srgb, var(--red) 10%, var(--parch-d));
			border-color: color-mix(in srgb, var(--red) 30%, transparent);
			color: var(--red);
		}
	}

	.para-body {
		padding: .75rem .75rem .9rem;
		background: var(--glass-sm);
		display: flex;
		flex-direction: column;
		gap: .9rem;
		border-top: 1px solid color-mix(in srgb, var(--parch-dk) 60%, transparent);
	}

	.para-subsec {
		display: flex;
		flex-direction: column;
		gap: .28rem;
	}

	/* ── Token row ────────────────────────────────────── */

	.token-row {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
		padding: .35rem .4rem;
		background: var(--tint-xs);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-md);
		min-height: 2.2rem;
		align-items: center;
	}

	.tok {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
		padding: .2rem .4rem;
		border: 1px solid transparent;
		cursor: default;
		transition: transform var(--t-fast);

		&:hover { transform: translateY(-1px); }

		&.found   { background: color-mix(in srgb, var(--green) 7%, transparent);   border-color: color-mix(in srgb, var(--green) 25%, transparent); }
		&.prefix  { background: color-mix(in srgb, var(--gold) 9%, transparent); border-color: color-mix(in srgb, var(--gold) 28%, transparent); }
		&.grapheme { background: var(--tint-xs); border-color: var(--parch-dk); color: var(--ink-l); }
		&.unknown { background: color-mix(in srgb, var(--red) 5%, transparent);  border-color: color-mix(in srgb, var(--red) 20%, transparent); }

		&.tok--uncertain { opacity: .72; }
	}

	.tok-eva {
		font-family: var(--font-mono);
		color: var(--ink-f);
		font-size: var(--text-mono);
		line-height: 1.2;
	}

	.tok-heb {
		font-family: var(--font-hebrew);
		font-size: var(--text-sm);
		color: var(--blue);
		line-height: 1.3;
	}

	/* ── Grammar flags in token row ────────────────────── */

	.tok-grammar {
		display: flex;
		gap: .15rem;
		margin-top: .1rem;
	}

	.gr-flag {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		line-height: 1;
		padding: .08rem .22rem;
		white-space: nowrap;
	}

	.gr-invalid   { background: color-mix(in srgb, var(--red) 12%, transparent); color: var(--red); }
	.gr-cap       { background: color-mix(in srgb, var(--gold) 12%, transparent); color: var(--gold); }
	.gr-warn      { background: color-mix(in srgb, var(--gold) 8%, transparent); color: var(--gold); }
	.gr-connective { background: color-mix(in srgb, var(--blue) 10%, transparent); color: var(--blue); }
	.gr-prog-death { background: color-mix(in srgb, var(--red) 8%, transparent); color: var(--red-dk); }
	.gr-prog-heal  { background: color-mix(in srgb, var(--green) 10%, transparent); color: var(--green); }

	/* Structural marker glyphs in the token row */

	.tok-mrk {
		display: inline-flex;
		align-items: center;
		font-size: var(--text-xs);
		line-height: 1;
		opacity: .55;
		user-select: none;
		flex-shrink: 0;

		&.tok-mrk--plant    { color: var(--green); opacity: .7; font-size: var(--text-xs); }
		&.tok-mrk--line-end { color: var(--ink-f); }
		&.tok-mrk--colophon { color: var(--gold);  opacity: .8; }
	}

	/* Marker glyphs in the type column */

	.g-mrk {
		margin-left: .25rem;
		font-size: var(--text-xs);
		opacity: .6;
		cursor: default;

		&.g-mrk--plant    { color: var(--green); }
		&.g-mrk--line-end { color: var(--ink-f); }
		&.g-mrk--colophon { color: var(--gold); }
	}

	/* ── Gloss table ──────────────────────────────────── */

	.gloss-table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-xs);

		& th {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .1em;
			text-transform: uppercase;
			color: var(--ink-f);
			padding: .3rem .5rem;
			border-bottom: 1.5px solid var(--border);
			text-align: left;
		background: var(--tint-xs);
			white-space: nowrap;
		}

		& td {
			padding: .28rem .5rem;
			border-bottom: 1px solid var(--parch-dk);
			vertical-align: baseline;
		}

		& tr:last-child td  { border-bottom: none; }
		& tr:hover td       { background: color-mix(in srgb, var(--parch) 45%, transparent); }
		& tr.row-unknown td { opacity: .6; }

		& .g-eva { font-family: var(--font-mono); color: var(--ink-eva); white-space: nowrap;
			&.g-eva--uncertain { opacity: .72; font-style: italic; }
		}
		& .g-heb { font-family: var(--font-hebrew); font-size: var(--text-sm); color: var(--blue); }
		& .g-de  { font-style: italic; color: var(--ink-l); }
		& .g-st  {
			color: var(--gold);
			font-size: var(--text-xs);
			white-space: nowrap;
			&.g5 { color: var(--red-dk); }
		}
		& .g-kind {
			letter-spacing: .08em;
			white-space: nowrap;
		}
	}

	@media print {
		#translator-tool {
			display: none;
		}
	}
</style>
