<script>
  import DocumentShell from '$lib/components/DocumentShell.svelte';
  import ArchiveNav from '$lib/components/ArchiveNav.svelte';
  import ArchiveNotice from '$lib/components/ArchiveNotice.svelte';
  import ProblemFindings from '$lib/components/sections/validierung/ProblemFindings.svelte';
  import { getLocale } from '$lib/i18n/locale.svelte.js';
  import { summaryContent } from '$lib/components/sections/archive/summary.content.js';
  import { methodologyContent } from '$lib/components/sections/methodology/methodology.content.js';
  import { gibberishContent } from '$lib/components/sections/validierung/gibberish.content.js';
  import { referencesContent } from '$lib/components/sections/archive/references.content.js';
  import { wordClassesContent } from '$lib/components/sections/methodology/word-classes.content.js';
  import { archiveDocChrome } from '$lib/components/sections/archive/archive-doc.chrome.js';

  /** @type {{ data: ReturnType<typeof import('$lib/components/sections/archive/archive-document.data.js').buildArchiveDocumentData> }} */
  let { data } = $props();

  const L = $derived(archiveDocChrome(getLocale()));
  const SC = $derived(summaryContent(getLocale()));
  const MC = $derived(methodologyContent(getLocale()));
  const RC = $derived(referencesContent(getLocale()));
  const WC = $derived(wordClassesContent(getLocale()));
  const GC = $derived(gibberishContent(getLocale()));

  const toc = $derived([
    { id: 'abstract', label: SC.title },
    { id: 'methodology', label: MC.title },
    { id: 'mapping', label: L.mappingTitle },
    { id: 'lexicon', label: L.lexiconTitle(data.lexiconAll) },
    { id: 'grammar', label: L.grammarTitle },
    { id: 'rules', label: L.sections.rules },
    { id: 'backtest', label: L.backtestTitle },
    { id: 'gibberish', label: L.gibberishTitle },
    { id: 'references', label: L.refsTitle },
    { id: 'word-classes', label: L.wordClassesTitle },
    { id: 'language-a', label: L.languageATitle(data.langAFolios.length) },
    { id: 'margin-stars', label: L.marginStarsTitle },
    { id: 'open-problems', label: L.openProblemsTitle },
  ]);
</script>

<DocumentShell
  title={L.title}
  version={data.version}
  meta={[L.subtitle(data.version, data.date), L.languages(data.foliosAll)]}
  tocTitle={L.toc}
  {toc}
  footer={[`${L.title} · Version ${data.version} · ${data.date}`, L.footerStats(data.lexiconCount, data.rules.length, data.backtestTotal)]}
  note={L.docNote}
>
  {#snippet top()}
    <ArchiveNav />
    <ArchiveNotice />
  {/snippet}

  <p class="warn">{L.archiveStatus}</p>

  <!-- ── I. Zusammenfassung ── -->
  <section id="abstract" class="section sec-summary">
    <h2>{SC.title}</h2>
    <p class="dropcap">{SC.abstract}</p>
    <p>{SC.hypothesis}</p>

    <h3>{L.keyFindings}</h3>
    <table class="grid">
      <tbody>
        <tr><th>{L.sumProp}</th><th>{L.sumValue}</th></tr>
        <tr><td>{L.identifiedLanguage}</td><td>{L.mishnaHebrew}</td></tr>
        <tr><td>{L.textType}</td><td>{L.textTypeValue}</td></tr>
        <tr><td>{L.analyzedFolios}</td><td>{data.foliosAll}</td></tr>
        <tr><td>{L.confirmedWords}</td><td>{L.confirmedWordsValue(data.lexiconCount, data.lexiconAll, data.lexiconHapax)}</td></tr>
        <tr><td>{L.backtestRow}</td><td>{L.backtestRowValue(data.numI, data.pctI, data.numII, data.pctII, data.backtestNull.typeI.markov)}</td></tr>
        <tr><td>{L.grammarRulesRow}</td><td>{L.grammarRulesRowValue(data.rules.filter(r => r.corpus).length, data.rules.length - data.rules.filter(r => r.corpus).length)}</td></tr>
        <tr><td>{L.controlRow}</td><td>{L.controlRowValue}</td></tr>
      </tbody>
    </table>
  </section>

  <!-- ── II. Methodik ── -->
  <section id="methodology" class="section sec-methodology">
    <h2>{MC.title}</h2>

    <h3>{MC.backwardsTest.title}</h3>
    <p>{MC.backwardsTest.description}</p>

    <h3>{MC.confidence.title}</h3>
    <table class="grid">
      <thead><tr><th>{MC.confidence.confidenceStars}</th><th>{MC.confidence.label}</th><th>{MC.confidence.criteria}</th></tr></thead>
      <tbody>
        {#each data.confidenceScale as c ('confidence-' + c.confidenceStars)}
          <tr><td>{c.confidenceStars}</td><td>{c.label}</td><td>{c.criteria}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>{MC.anchorFolios.title}</h3>
    {#each data.anchorFolios as anchor ('anchor-' + anchor.folio)}
      <p><strong>{anchor.folio} · {anchor.subtitle}:</strong> {anchor.desc}</p>
      {#if anchor.eva}
        <p><code>{anchor.eva}</code> = {anchor.heb} {anchor.gloss}</p>
      {/if}
    {/each}
  </section>

  <!-- ── III. Zeichenmapping ── -->
  <section id="mapping" class="section sec-mapping">
    <h2>{L.mappingTitle}</h2>
    <p>{L.mappingIntro}</p>

    <table class="grid">
      <thead><tr><th>EVA</th><th>{L.colHebrew}</th><th>{L.colNameFn}</th></tr></thead>
      <tbody>
        {#each data.mapping as m ('mapping-' + m.eva)}
          <tr><td class="eva">{m.eva}</td><td class="heb">{m.heb}</td><td>{m.name}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.morphologicalPrefixes}</h3>
    <table class="grid">
      <thead><tr><th>{L.evaPrefix}</th><th>{L.colHebrew}</th><th>{L.meaningFn}</th></tr></thead>
      <tbody>
        {#each data.prefixes as p ('prefix-' + p.eva)}
          <tr><td class="eva">{p.eva}</td><td class="heb">{p.heb}</td><td>{p.de}</td></tr>
        {/each}
      </tbody>
    </table>

    <p>{@html L.r2extHtml}</p>
  </section>

  <!-- ── IV. Lexikon ── -->
  <section id="lexicon" class="section sec-lexicon">
    <h2>{L.lexiconTitle(data.lexiconAll)}</h2>
    <p>{L.lexiconIntro}</p>

    <table class="grid lexicon-grid">
      <thead><tr><th>EVA</th><th>{L.colHebrew}</th><th>{L.meaningCol}</th><th>{L.colType}</th><th>{L.colFolio}</th><th>{L.colStars}</th><th>{L.readingStatus}</th></tr></thead>
      <tbody>
        {#each data.lexicalEntries as e ('lexical-' + e.eva)}
          <tr>
            <td class="eva">{e.eva}</td>
            <td class="heb">{e.heb}</td>
            <td>{e.de}</td>
            <td>{e.kind}</td>
            <td class="folio">{e.folio}</td>
            <td class="stars">{e.stars}</td>
            <td>{L.readingStatusUntested}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── V. Grammatik ── -->
  <section id="grammar" class="section sec-grammar">
    <h2>{L.grammarTitle}</h2>

    <h3>{L.prefixSystem}</h3>
    <table class="grid">
      <thead><tr><th>{L.prefixCol}</th><th>{L.colHebrew}</th><th>{L.fnCol}</th><th>{L.exampleCol}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.grammarPrefixes as r ('grammar-prefix-' + r.eva)}
          <tr>
            <td class="eva">{r.eva}</td>
            <td class="heb">{r.heb}</td>
            <td>{r.fn}</td>
            <td>{r.ex_eva ?? '—'}</td>
            <td class="stars">{r.confidenceStars}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.suffixSystem}</h3>
    <table class="grid">
      <thead><tr><th>{L.suffixCol}</th><th>{L.colHebrew}</th><th>{L.fnCol}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.grammarSuffixes as r ('grammar-suffix-' + r.eva)}
          <tr>
            <td class="eva">{r.eva}</td>
            <td class="heb">{r.heb}</td>
            <td>{r.fn}</td>
            <td class="stars">{r.confidenceStars}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.verbParadigmHeading}</h3>
    <table class="grid">
      <thead><tr><th>EVA</th><th>{L.colHebrew}</th><th>{L.meaningCol}</th><th>{L.firstAttestation}</th><th>{L.statusCol}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.verbParadigm as r ('verb-paradigm-' + r.eva)}
          <tr>
            <td class="eva">{r.eva}</td>
            <td class="heb">{r.heb}</td>
            <td>{r.de}</td>
            <td class="folio">{r.folio}</td>
            <td>{r.candidate ? L.candidateCol : L.confirmedCol}</td>
            <td class="stars">{r.confidenceStars}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.prognosisSchemas}</h3>
    <p>{@html L.quireAHtml}</p>
    <p>{@html L.quireTHtml}</p>
  </section>

  <!-- ── VI. Grammatikregeln ── -->
  <section id="rules" class="section sec-rules">
    <h2>{L.sections.rules}</h2>
    <p>{@html L.rulesSummaryHtml(data.rules.length, data.rules.filter(r => r.corpus).length, data.rules.length - data.rules.filter(r => r.corpus).length)}</p>

    <table class="grid">
      <thead><tr><th>{L.colId}</th><th>{L.colFocus}</th><th>{L.colSyntax}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.rules as r ('rule-' + r.id)}
          <tr>
            <td class="id">{r.id}</td>
            <td>{r.focus}</td>
            <td>{r.syntax}</td>
            <td class="stars">{r.stars}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── VII. Rückwärtstest ── -->
  <section id="backtest" class="section sec-backtest">
    <h2>{L.backtestTitle}</h2>
    <p>{@html L.backtestSummaryHtml(data.backtestTotal, data.numI, data.pctI, data.numII, data.pctII)}</p>

    <table class="grid">
      <thead><tr><th>{L.colCategory}</th><th>{L.colResult}</th></tr></thead>
      <tbody>
        {#each data.backtestStats as st ('backtest-' + st.label)}
          <tr><td>{st.label}</td><td>{st.num}</td></tr>
        {/each}
      </tbody>
    </table>

    <p>{@html L.backtestClaim}</p>

    <h3>{L.nullTitle}</h3>
    <p>{L.nullIntro(data.backtestNull.draws, data.backtestNull.seed, data.controlMargin)}</p>
    <table class="grid">
      <thead><tr><th>{L.colNullClass}</th><th>{L.colNullObserved}</th><th>{L.colNullUnigram}</th><th>{L.colNullMarkov}</th><th>{L.colNullVerdict}</th></tr></thead>
      <tbody>
        {#each [['typeI', L.nullClassI], ['typeII', L.nullClassII], ['all', L.nullClassAll]] as [key, label] ('null-' + key)}
          {@const n = data.backtestNull[/** @type {'typeI'|'typeII'|'all'} */ (key)]}
          <tr><td>{label}</td><td>{n.observed} %</td><td>{n.unigram} %</td><td>{n.markov} %</td><td>{n.verdict === 'evidence' ? L.verdictEvidence : L.verdictDescriptive}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.typeI(data.numI, data.pctI)}</h3>
    {#each data.tested.filter(t => t.type === 'I') as t ('tested-I-' + t.pred)}
      <p><strong>{t.pred}</strong> → {t.heb}: {t.result}</p>
    {/each}

    <h3>{L.typeII(data.numII, data.pctII)}</h3>
    {#each data.tested.filter(t => t.type === 'II') as t ('tested-II-' + t.pred)}
      <p><strong>{t.pred}</strong> → {t.heb}: {t.result}</p>
    {/each}
  </section>

  <!-- ── VIII. Gibberish-Test ── -->
  <section id="gibberish" class="section sec-gibberish">
    <h2>{L.gibberishTitle}</h2>
    <p>{@html GC.intro}</p>
    <p>{@html L.gibberishSeedHtml}</p>
    <p>{@html L.gibberishParamsHtml}</p>

    <h3>{L.protocolTitle}</h3>
    <table class="grid">
      <thead><tr><th>{L.colRun}</th><th>{L.colWords}</th><th>{L.colFpRate}</th><th>{GC.protocol.columns.passedR40}</th><th>{L.colLexHits}</th><th>{L.cappedCol}</th><th>{L.colInvalid}</th></tr></thead>
      <tbody>
        {#each data.gibberish.runs as run ('gibberish-run-' + run.run)}
          <tr>
            <td>{run.run}</td><td>{run.total}</td><td>{run.fpRate} %</td>
            <td>{run.passed}</td><td>{run.lexhits}</td><td>{run.capped}</td><td>{run.invalid}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.descStats}</h3>
    <table class="grid">
      <thead><tr><th>{L.colMetric}</th><th>{L.colValue}</th></tr></thead>
      <tbody>
        <tr><td>{L.mean}</td><td>{data.gibberish.mean.toFixed(1)} %</td></tr>
        <tr><td>{L.stdDev}</td><td>±{data.gibberish.sd.toFixed(1)} %</td></tr>
        <tr><td>{L.minimum}</td><td>{data.gibberish.min} %</td></tr>
        <tr><td>{L.maximum}</td><td>{data.gibberish.max} %</td></tr>
        <tr><td>{L.runsOverAbort}</td><td>{data.gibberish.overAbbruch} / 10</td></tr>
        <tr><td>{L.runsInWarn}</td><td>{data.gibberish.inWarnzone} / 10</td></tr>
        <tr><td>{L.runsInTarget}</td><td>{data.gibberish.inZielkorr} / 10</td></tr>
      </tbody>
    </table>

    <h3>{L.entropyBenchmark}</h3>
    <table class="grid">
      <thead><tr><th>{L.colMetric}</th><th>{L.colValue}</th></tr></thead>
      <tbody>
        <tr><td>{L.hSynthetic}</td><td>{data.gibberish.meanGraphH.toFixed(2)} bit</td></tr>
        <tr><td>{L.hManuscript}</td><td>3.60 bit</td></tr>
        <tr><td>{L.deltaHTotalRow}</td><td>{data.gibberish.deltaH_total >= 0 ? '+' : ''}{data.gibberish.deltaH_total} bit</td></tr>
        <tr><td>{L.deltaHGrammarRow}</td><td>{data.gibberish.deltaH_grammatik >= 0 ? '+' : ''}{data.gibberish.deltaH_grammatik} bit</td></tr>
      </tbody>
    </table>

    <h3>{L.gibberishControlsTitle}</h3>
    <table class="grid">
      <thead><tr><th>{L.colControlText}</th><th>{L.colFpMean}</th><th>{L.colFpSd}</th><th>{L.colFpRange}</th><th>{L.colLexiconShare}</th></tr></thead>
      <tbody>
        <tr><td>{L.controlRows.generator}</td><td>{data.gibberish.mean.toFixed(1)} %</td><td>±{data.gibberish.sd.toFixed(1)} %</td><td>{data.gibberish.min}–{data.gibberish.max} %</td><td>{data.gibberish.controls.generatorLexiconShare.toFixed(1)} %</td></tr>
        <tr><td>{L.controlRows.markov}</td><td>{data.gibberish.controls.markov.mean.toFixed(1)} %</td><td>±{data.gibberish.controls.markov.sd.toFixed(1)} %</td><td>{data.gibberish.controls.markov.min}–{data.gibberish.controls.markov.max} %</td><td>{data.gibberish.controls.markov.lexiconShare.toFixed(1)} %</td></tr>
        <tr><td>{L.controlRows.naibbe}</td><td>{data.gibberish.controls.naibbe.mean.toFixed(1)} %</td><td>±{data.gibberish.controls.naibbe.sd.toFixed(1)} %</td><td>{data.gibberish.controls.naibbe.min}–{data.gibberish.controls.naibbe.max} %</td><td>{data.gibberish.controls.naibbe.lexiconShare.toFixed(1)} %</td></tr>
      </tbody>
    </table>
    <p class="note"><em>{L.gibberishControlsNote}</em></p>

    {#if data.gibberish.protocolLevel === 'fail' && data.gibberish.mean > 15}
      <p class="warn">{@html L.verdictFailHtml(data.gibberish.mean.toFixed(1))}</p>
    {:else if data.gibberish.protocolLevel === 'fail'}
      <p class="warn">{@html L.verdictRunsFailHtml(data.gibberish.mean.toFixed(1), data.gibberish.overAbbruch, data.gibberish.runs.length)}</p>
    {:else if data.gibberish.protocolLevel === 'warn'}
      <p class="warn">{@html L.verdictWarnHtml(data.gibberish.mean.toFixed(1))}</p>
    {:else}
      <p class="pass">{@html L.verdictOkHtml(data.gibberish.mean.toFixed(1) === '-0.0' ? '0.0' : data.gibberish.mean.toFixed(1))}</p>
    {/if}
  </section>

  <!-- ── IX. Referenz-Sequenzen ── -->
  <section id="references" class="section sec-references">
    <h2>{L.refsTitle}</h2>
    <p>{RC.intro}</p>

    <table class="grid">
      <thead><tr><th>{L.colId}</th><th>{L.colFolio}</th><th>{L.colTitle}</th><th>{L.colHebrew}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.refs as ref ('ref-' + ref.id)}
          <tr>
            <td class="id">{ref.id}{ref.badge}</td>
            <td class="folio">{ref.folio}</td>
            <td>{ref.title}</td>
            <td>{ref.heb}</td>
            <td class="stars">{ref.stars ?? '—'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── X. Wortklassen ── -->
  <section id="word-classes" class="section sec-classes">
    <h2>{L.wordClassesTitle}</h2>
    <p>{WC.intro}</p>

    <table class="grid">
      <thead><tr><th>{L.colClass}</th><th>{L.colExampleWords}</th><th>{L.colSynFn}</th></tr></thead>
      <tbody>
        {#each data.classes as c ('class-' + c.cls)}
          <tr><td>{c.cls}</td><td>{c.words}</td><td>{c.fn}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── XI. Sprache A ── -->
  <section id="language-a" class="section sec-langa">
    <h2>{L.languageATitle(data.langAFolios.length)}</h2>

    <h3>{L.comparisonTitle}</h3>
    <table class="grid">
      <thead><tr><th>{L.colFeature}</th><th>{L.colLangB}</th><th>{L.colLangA}</th></tr></thead>
      <tbody>
        {#each data.comparison as c ('comparison-' + c.feature)}
          <tr><td>{c.feature}</td><td>{c.langB}</td><td>{c.langA}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.languageAFoliosTitle}</h3>
    <table class="grid">
      <thead><tr><th>{L.colFolio}</th><th>{L.colPlant}</th><th>{L.colSignals}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.langAFolios as f ('langA-folio-' + f.folio)}
          <tr><td class="folio">{f.folio}</td><td>{f.plant}</td><td>{f.signal}</td><td class="stars">{f.confidenceStars}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── XII. Randsterne ── -->
  <section id="margin-stars" class="section sec-stars">
    <h2>{L.marginStarsTitle}</h2>

    <h3>{L.starTypesTitle}</h3>
    <table class="grid">
      <thead><tr><th>{L.typeCol}</th><th>{L.colMorphology}</th><th>{L.fnMeaning}</th><th>{L.colStars}</th></tr></thead>
      <tbody>
        {#each data.starTypes as st ('star-type-' + st.type)}
          <tr><td>{st.type}</td><td>{st.morph}</td><td>{st.fn}</td><td class="stars">{st.confidenceStars}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>{L.starFoliosTitle}</h3>
    <table class="grid">
      <thead><tr><th>{L.colFolio}</th><th>{L.colPrinciple}</th><th>{L.colNote}</th></tr></thead>
      <tbody>
        {#each data.starFolios as f ('star-folio-' + f.folio)}
          <tr><td class="folio">{f.folio}</td><td>{f.principle}</td><td>{f.note}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── XIII. Probleme des archivierten Modells ── -->
  <section id="open-problems" class="section sec-problems">
    <h2>{L.openProblemsTitle}</h2>
    <p>{@html L.openProblemsIntroHtml}</p>

    {#each data.openProblems as p ('open-problem-' + p.id)}
      <div class="problem">
        <h3>{p.id}: {p.title}</h3>
        <p class="meta"><strong>{L.colSeverity}:</strong> {p.severity} · <strong>{L.colStatus}:</strong> {p.status}</p>
        <p>{p.problem}</p>
        <ProblemFindings problem={p} />
      </div>
    {/each}

    <h3>{L.scheolTitle}</h3>
    <p>{L.scheolIntro}</p>
    <table class="grid">
      <thead><tr><th>{L.colStructPos}</th><th>{L.colSheol}</th><th>{L.colShol}</th></tr></thead>
      <tbody>
        {#each data.sheolRows as row ('sheol-' + row[0])}
          <tr><td>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>
</DocumentShell>

<style>
  .eva { font-family: var(--font-mono); color: var(--ink-eva); }
  .heb { font-family: var(--font-serif); direction: rtl; text-align: right; }
  .folio { font-family: var(--font-mono); font-size: .9em; white-space: nowrap; }
  .stars { font-size: .85em; white-space: nowrap; text-align: center; }
  .id { font-family: var(--font-mono); font-size: .9em; white-space: nowrap; }
  .meta { font-size: var(--text-xs); color: var(--ink-f); }

  .problem {
    margin: 1rem 0;
    padding: .8rem 1rem;
    background: var(--parch-d);
    border-left: 3px solid var(--red);

    & :global(.problem-points) { font-size: inherit; }
  }

  .warn { color: var(--red); }
  .pass { color: var(--green); }
</style>
