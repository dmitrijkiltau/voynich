<script>
  import { page } from '$app/stores';
  import { SUMMARY_CONTENT } from '$lib/components/sections/home/summary.content.js';
  import { METHODOLOGY_CONTENT } from '$lib/components/sections/methodology/methodology.content.js';
  import { GIBBERISH_CONTENT } from '$lib/components/sections/validierung/gibberish.content.js';
  import { REFERENCES_CONTENT } from '$lib/components/sections/home/references.content.js';
  import { WORD_CLASSES_CONTENT } from '$lib/components/sections/methodology/word-classes.content.js';

  let { data } = $props();

  $effect(() => {
    if ($page.url.hash === '#print') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.print();
        });
      });
    }
  });
</script>

<svelte:head>
  <title>Entzifferungssystem-Dokument v{data.version}</title>
</svelte:head>

<div class="doc">
  <header class="doc-header">
    <h1>Voynich-Manuskript — Formales Entzifferungssystem</h1>
    <p class="doc-meta">EVA → Hebräisch-Aramäisch · Version {data.version} · {data.date}</p>
    <p class="doc-meta">Sprachen A & B · Folios {data.foliosAll}</p>
  </header>

  <!-- ── TOC ── -->
  <nav class="toc hidden-print">
    <h2>Inhaltsangabe</h2>
    <ol>
      <li><a href="#abstract">{SUMMARY_CONTENT.title}</a></li>
      <li><a href="#methodology">{METHODOLOGY_CONTENT.title}</a></li>
      <li><a href="#mapping">Zeichenmapping EVA → Hebräisch</a></li>
      <li><a href="#lexicon">Bestätigtes Lexikon ({data.lexiconCount} Einträge)</a></li>
      <li><a href="#grammar">Grammatik — Präfixe, Suffixe &amp; Schemata</a></li>
      <li><a href="#rules">Grammatikregeln</a></li>
      <li><a href="#backtest">Rückwärtstest-Statistik</a></li>
      <li><a href="#gibberish">Gibberish-Test</a></li>
      <li><a href="#references">Verankerte Referenz-Sequenzen</a></li>
      <li><a href="#word-classes">Wortklassen-System</a></li>
      <li><a href="#language-a">Sprache A — Quires A–D ({data.langAFolios.length})</a></li>
      <li><a href="#margin-stars">Das Randstern-System</a></li>
      <li><a href="#open-problems">Offene Probleme und ungelöste Widersprüche</a></li>
    </ol>
  </nav>

  <!-- ── I. Zusammenfassung ── -->
  <section id="abstract" class="section sec-summary">
    <h2>{SUMMARY_CONTENT.title}</h2>
    <p class="dropcap">{SUMMARY_CONTENT.abstract}</p>
    <p>{SUMMARY_CONTENT.hypothesis}</p>

    <h3>Kernbefunde</h3>
    <table class="grid">
      <tbody>
        <tr><th>Eigenschaft</th><th>Wert</th></tr>
        <tr><td>Identifizierte Sprache</td><td>Mischna-Hebräisch / Jüdisch-Aramäisch</td></tr>
        <tr><td>Analysierte Folios</td><td>{data.foliosAll}</td></tr>
        <tr><td>Bestätigte Wörter</td><td>{data.lexiconCount} (★★★ oder höher)</td></tr>
        <tr><td>Rückwärtstest</td><td>Typ I: {data.numI} ({data.pctI}%) · Typ II: {data.numII} ({data.pctII}%) · 0 Falsch-Positive</td></tr>
        <tr><td>Grammatikregeln</td><td>{data.rules.filter(r => r.corpus).length} validiert + {data.rules.length - data.rules.filter(r => r.corpus).length} Kandidaten</td></tr>
      </tbody>
    </table>
  </section>

  <!-- ── II. Methodik ── -->
  <section id="methodology" class="section sec-methodology">
    <h2>{METHODOLOGY_CONTENT.title}</h2>

    <h3>{METHODOLOGY_CONTENT.backwardsTest.title}</h3>
    <p>{METHODOLOGY_CONTENT.backwardsTest.description}</p>

    <h3>{METHODOLOGY_CONTENT.confidence.title}</h3>
    <table class="grid">
      <thead><tr><th>{METHODOLOGY_CONTENT.confidence.confidenceStars}</th><th>{METHODOLOGY_CONTENT.confidence.label}</th><th>{METHODOLOGY_CONTENT.confidence.criteria}</th></tr></thead>
      <tbody>
        {#each data.confidenceScale as c ('confidence-' + c.confidenceStars)}
          <tr><td>{c.confidenceStars}</td><td>{c.label}</td><td>{c.criteria}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>{METHODOLOGY_CONTENT.anchorFolios.title}</h3>
    {#each data.anchorFolios as anchor ('anchor-' + anchor.folio)}
      <p><strong>{anchor.folio} — {anchor.subtitle}:</strong> {anchor.desc}</p>
      {#if anchor.eva}
        <p><code>{anchor.eva}</code> = {anchor.heb} {anchor.gloss}</p>
      {/if}
    {/each}
  </section>

  <!-- ── III. Zeichenmapping ── -->
  <section id="mapping" class="section sec-mapping">
    <h2>Zeichenmapping EVA → Hebräisch</h2>
    <p>Positionell determiniertes Konsonanten- und Vokalmarker-Alphabet. Jedes EVA-Zeichen ist eindeutig einem hebräischen Äquivalent zugeordnet.</p>

    <table class="grid">
      <thead><tr><th>EVA</th><th>Hebräisch</th><th>Name / Funktion</th></tr></thead>
      <tbody>
        {#each data.mapping as m ('mapping-' + m.eva)}
          <tr><td class="eva">{m.eva}</td><td class="heb">{m.heb}</td><td>{m.name}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>Morphologische Präfixe</h3>
    <table class="grid">
      <thead><tr><th>EVA-Präfix</th><th>Hebräisch</th><th>Bedeutung / Funktion</th></tr></thead>
      <tbody>
        {#each data.prefixes as p ('prefix-' + p.eva)}
          <tr><td class="eva">{p.eva}</td><td class="heb">{p.heb}</td><td>{p.de}</td></tr>
        {/each}
      </tbody>
    </table>

    <p><strong>R2-ext (v7.5):</strong> Das EVA-Zeichen <code>o</code> ist positionell vollständig determiniert: (1) <code>o-</code> am Wortanfang = ע (Ayin, konsonantisch) — ausnahmslos; (2) <code>o</code> im Wortinneren = Ḥolam (Vokalmarker) — ausnahmslos. <strong>Negativtest:</strong> 0 Gegenbeispiele in 140+ validierten Lexikoneinträgen.</p>
  </section>

  <!-- ── IV. Lexikon ── -->
  <section id="lexicon" class="section sec-lexicon">
    <h2>Bestätigtes Lexikon ({data.lexiconCount} Einträge)</h2>
    <p>Alle Einträge mit ★★★ oder höher — Stammwörter, Ableitungen und R43-Kandidaten.</p>

    <table class="grid lexicon-grid">
      <thead><tr><th>EVA</th><th>Hebräisch</th><th>Bedeutung</th><th>Typ</th><th>Folio</th><th>★</th></tr></thead>
      <tbody>
        {#each data.lexicalEntries as e ('lexical-' + e.eva)}
          <tr>
            <td class="eva">{e.eva}</td>
            <td class="heb">{e.heb}</td>
            <td>{e.de}</td>
            <td>{e.kind}</td>
            <td class="folio">{e.folio}</td>
            <td class="stars">{e.stars}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── V. Grammatik ── -->
  <section id="grammar" class="section sec-grammar">
    <h2>Grammatik — Präfixe, Suffixe &amp; Schemata</h2>

    <h3>Präfix-System</h3>
    <table class="grid">
      <thead><tr><th>Präfix</th><th>Hebräisch</th><th>Funktion</th><th>Beispiel</th><th>★</th></tr></thead>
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

    <h3>Suffix-System</h3>
    <table class="grid">
      <thead><tr><th>Suffix</th><th>Hebräisch</th><th>Funktion</th><th>★</th></tr></thead>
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

    <h3>Verb-Paradigma y+k+[Terminus]</h3>
    <table class="grid">
      <thead><tr><th>EVA</th><th>Hebräisch</th><th>Bedeutung</th><th>Erstbeleg</th><th>Status</th><th>★</th></tr></thead>
      <tbody>
        {#each data.verbParadigm as r ('verb-paradigm-' + r.eva)}
          <tr>
            <td class="eva">{r.eva}</td>
            <td class="heb">{r.heb}</td>
            <td>{r.de}</td>
            <td class="folio">{r.folio}</td>
            <td>{r.candidate ? 'Kandidat' : 'Bestätigt'}</td>
            <td class="stars">{r.confidenceStars}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>Prognose-Schemata</h3>
    <p><strong>Quire A (Kräuter, Sprache A):</strong> Symptom (links) ‡ {'{plant}'} ‡ Therapie (rechts) → sheol/or (Prognose) → = (Kolophon)</p>
    <p><strong>Quire T / Sprache B:</strong> daiin (Urteil) → shedy+X → Befund (ckhy/dal/dam) → lchedy (Therapieziel) → sheol/or (Prognose)</p>
  </section>

  <!-- ── VI. Grammatikregeln ── -->
  <section id="rules" class="section sec-rules">
    <h2>Grammatikregeln</h2>
    <p>{data.rules.length} Regeln gesamt: <strong>{data.rules.filter(r => r.corpus).length} gültig</strong> · {data.rules.length - data.rules.filter(r => r.corpus).length} Kandidaten</p>

    <table class="grid">
      <thead><tr><th>ID</th><th>Fokus</th><th>Syntax</th><th>★</th></tr></thead>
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
    <h2>Rückwärtstest-Statistik</h2>
    <p>{data.backtestTotal} hebräische/aramäische Wörter getestet. Typ I (genuine Vorhersagen): <strong>{data.numI} = {data.pctI}%</strong> · Typ II (interne Kohärenz): <strong>{data.numII} = {data.pctII}%</strong> · 0 Falsch-Positive in beiden Klassen.</p>

    <table class="grid">
      <thead><tr><th>Kategorie</th><th>Ergebnis</th></tr></thead>
      <tbody>
        {#each data.backtestStats as st ('backtest-' + st.label)}
          <tr><td>{st.label}</td><td>{st.num}</td></tr>
        {/each}
      </tbody>
    </table>

    <p><strong>Entscheidend: Keine einzige Vorhersage ergab einen Falsch-Positiv-Treffer.</strong> Bei einem Zufallsalphabet statistisch ausgeschlossen.</p>

    <h3>Typ I — Genuine Vorhersagen ({data.numI} · {data.pctI}%)</h3>
    {#each data.tested.filter(t => t.type === 'I') as t ('tested-I-' + t.pred)}
      <p><strong>{t.pred}</strong> → {t.heb} — {t.result}</p>
    {/each}

    <h3>Typ II — Interne Kohärenz ({data.numII} · {data.pctII}%)</h3>
    {#each data.tested.filter(t => t.type === 'II') as t ('tested-II-' + t.pred)}
      <p><strong>{t.pred}</strong> → {t.heb} — {t.result}</p>
    {/each}
  </section>

  <!-- ── VIII. Gibberish-Test ── -->
  <section id="gibberish" class="section sec-gibberish">
    <h2>Gibberish-Test</h2>
    <p>{@html GIBBERISH_CONTENT.intro}</p>
    <p><strong>Seed:</strong> 42 (vollständig reproduzierbar)</p>
    <p><strong>Parameter:</strong> 10 Läufe × 50 Wörter/Lauf · GPA-1 Hapax-Filter aktiv · Abbruchschwelle > 15 % · Warnzone 11–15 % · Zielkorridor ≤ 10 %</p>

    <h3>Protokoll — Einzelläufe</h3>
    <table class="grid">
      <thead><tr><th>Lauf</th><th>Wörter</th><th>FP-Rate</th><th>★★★ FP</th><th>Lex.-Tr.</th><th>★★ (Deckel)</th><th>Ungültig</th></tr></thead>
      <tbody>
        {#each data.gibberish.runs as run ('gibberish-run-' + run.run)}
          <tr>
            <td>{run.run}</td><td>{run.total}</td><td>{run.fpRate} %</td>
            <td>{run.passed}</td><td>{run.lexhits}</td><td>{run.capped}</td><td>{run.invalid}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>Deskriptive Statistik</h3>
    <table class="grid">
      <thead><tr><th>Kennzahl</th><th>Wert</th></tr></thead>
      <tbody>
        <tr><td>Mittelwert</td><td>{data.gibberish.mean.toFixed(1)} %</td></tr>
        <tr><td>Standardabweichung</td><td>±{data.gibberish.sd.toFixed(1)} %</td></tr>
        <tr><td>Minimum</td><td>{data.gibberish.min} %</td></tr>
        <tr><td>Maximum</td><td>{data.gibberish.max} %</td></tr>
        <tr><td>Läufe über Abbruchschwelle</td><td>{data.gibberish.overAbbruch} / 10</td></tr>
        <tr><td>Läufe in Warnzone</td><td>{data.gibberish.inWarnzone} / 10</td></tr>
        <tr><td>Läufe im Zielkorridor</td><td>{data.gibberish.inZielkorr} / 10</td></tr>
      </tbody>
    </table>

    <h3>Entropie-Benchmark</h3>
    <table class="grid">
      <thead><tr><th>Kennzahl</th><th>Wert</th></tr></thead>
      <tbody>
        <tr><td>H synthetisch (Graphem)</td><td>{data.gibberish.meanGraphH.toFixed(2)} bit</td></tr>
        <tr><td>H Manuskript (Referenz)</td><td>3.60 bit</td></tr>
        <tr><td>ΔH gesamt</td><td>{data.gibberish.deltaH_total >= 0 ? '+' : ''}{data.gibberish.deltaH_total} bit</td></tr>
        <tr><td>ΔH Grammatik</td><td>{data.gibberish.deltaH_grammatik >= 0 ? '+' : ''}{data.gibberish.deltaH_grammatik} bit</td></tr>
      </tbody>
    </table>

    {#if data.gibberish.mean > 15}
      <p class="warn">⚠ <strong>Protokoll NICHT BESTANDEN:</strong> Mittlere FP-Rate {data.gibberish.mean.toFixed(1)} % — Abbruchschwelle überschritten.</p>
    {:else if data.gibberish.mean > 10}
      <p class="warn">⚠ <strong>Protokoll BESTANDEN MIT WARNUNG:</strong> Mittlere FP-Rate {data.gibberish.mean.toFixed(1)} % — Warnzone.</p>
    {:else}
      <p class="pass">✓ <strong>Protokoll BESTANDEN:</strong> Mittlere FP-Rate {data.gibberish.mean.toFixed(1) === '-0.0' ? '0.0' : data.gibberish.mean.toFixed(1)} % — Zielkorridor erreicht.</p>
    {/if}
  </section>

  <!-- ── IX. Referenz-Sequenzen ── -->
  <section id="references" class="section sec-references">
    <h2>Verankerte Referenz-Sequenzen</h2>
    <p>{REFERENCES_CONTENT.intro}</p>

    <table class="grid">
      <thead><tr><th>ID</th><th>Folio</th><th>Titel</th><th>Hebräisch</th><th>★</th></tr></thead>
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
    <h2>Wortklassen-System</h2>
    <p>{WORD_CLASSES_CONTENT.intro}</p>

    <table class="grid">
      <thead><tr><th>Klasse</th><th>Beispielwörter</th><th>Syntaktische Funktion</th></tr></thead>
      <tbody>
        {#each data.classes as c ('class-' + c.cls)}
          <tr><td>{c.cls}</td><td>{c.words}</td><td>{c.fn}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── XI. Sprache A ── -->
  <section id="language-a" class="section sec-langa">
    <h2>Sprache A — Quires A–D ({data.langAFolios.length})</h2>

    <h3>Vergleich Sprache B vs. Sprache A</h3>
    <table class="grid">
      <thead><tr><th>Merkmal</th><th>Sprache B</th><th>Sprache A</th></tr></thead>
      <tbody>
        {#each data.comparison as c ('comparison-' + c.feature)}
          <tr><td>{c.feature}</td><td>{c.langB}</td><td>{c.langA}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>Sprache-A-Folios</h3>
    <table class="grid">
      <thead><tr><th>Folio</th><th>Pflanze / Inhalt</th><th>Signale</th><th>★</th></tr></thead>
      <tbody>
        {#each data.langAFolios as f ('langA-folio-' + f.folio)}
          <tr><td class="folio">{f.folio}</td><td>{f.plant}</td><td>{f.signal}</td><td class="stars">{f.confidenceStars}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── XII. Randsterne ── -->
  <section id="margin-stars" class="section sec-stars">
    <h2>Das Randstern-System</h2>

    <h3>Randsterntypen</h3>
    <table class="grid">
      <thead><tr><th>Typ</th><th>Morphologie</th><th>Funktion / Bedeutung</th><th>★</th></tr></thead>
      <tbody>
        {#each data.starTypes as st ('star-type-' + st.type)}
          <tr><td>{st.type}</td><td>{st.morph}</td><td>{st.fn}</td><td class="stars">{st.confidenceStars}</td></tr>
        {/each}
      </tbody>
    </table>

    <h3>Randstern-Folios</h3>
    <table class="grid">
      <thead><tr><th>Folio</th><th>Strukturprinzip</th><th>Notiz</th></tr></thead>
      <tbody>
        {#each data.starFolios as f ('star-folio-' + f.folio)}
          <tr><td class="folio">{f.folio}</td><td>{f.principle}</td><td>{f.note}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <!-- ── XIII. Offene Probleme ── -->
  <section id="open-problems" class="section sec-problems">
    <h2>Offene Probleme und ungelöste Widersprüche</h2>
    <p>Ehrliche Dokumentation der statistischen Anomalien und methodischen Grenzen (eingeführt v7.5). Das Entzifferungssystem ist eine <strong>starke Lesehypothese</strong>, keine bewiesene Entzifferung.</p>

    {#each data.openProblems as p ('open-problem-' + p.id)}
      <div class="problem">
        <h3>{p.id} — {p.title}</h3>
        <p class="meta"><strong>Schwere:</strong> {p.severity} · <strong>Status:</strong> {p.status}</p>
        <p>{p.problem}</p>
        <p class="hypothesis"><em>Arbeitshypothese: {p.hypothesis}</em></p>
      </div>
    {/each}

    <h3>Scheol-Verteilungsstatistik</h3>
    <table class="grid">
      <thead><tr><th>Strukturposition</th><th>sheol/shol-Vorkommen</th><th>Andere Lexeme</th></tr></thead>
      <tbody>
        <tr><td>Zeilenende / Kolophon-Final</td><td>&gt;85 % aller Belege</td><td>or, dom, kaiim</td></tr>
        <tr><td>Zeilenmitte (medial)</td><td>&lt;15 % — immer in Kompositum</td><td>—</td></tr>
        <tr><td>Zeilenanfang</td><td>0 %</td><td>—</td></tr>
      </tbody>
    </table>
  </section>

  <!-- ── Footer ── -->
  <footer class="doc-footer">
    <p>Voynich-Manuskript — Formales Entzifferungssystem · Version {data.version} · {data.date}</p>
    <p>Lexikon: {data.lexiconCount} Einträge · Grammatikregeln: {data.rules.length} · Rückwärtstest: {data.backtestTotal} Wörter</p>
    <p class="note"><em>Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein.</em></p>
  </footer>
</div>

<style>
  .doc {
    max-width: var(--content-max);
    margin: 0 auto;
    padding: 2rem 2rem 4rem;
  }

  /* ── Header ── */
  .doc-header {
    text-align: center;
    margin-bottom: 2.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 2px solid var(--red);
  }
  .doc-header h1 {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    font-weight: 400;
    color: var(--red);
    margin: 0 0 .5rem;
  }
  .doc-meta {
    font-size: var(--text-sm);
    color: var(--ink-f);
    margin: .15rem 0;
  }

  /* ── TOC ── */
  .toc {
    margin-bottom: 2.5rem;
    padding: 1.2rem 1.5rem;
    background: var(--parch-d);
    border: 1px solid var(--parch-dk);
  }
  .toc h2 {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 400;
    margin: 0 0 .6rem;
    color: var(--ink);
  }
  .toc ol {
    columns: 2;
    column-gap: 2rem;
    margin: 0;
    padding-left: 1.2rem;
    font-size: var(--text-sm);
    line-height: 1.8;
  }
  .toc a {
    color: var(--ink-l);
    text-decoration: none;
  }
  .toc a:hover {
    color: var(--red);
    text-decoration: underline;
  }

  /* ── Tables ── */
  .grid {
    border-collapse: collapse;
    width: 100%;
    margin: .8rem 0;
    font-size: var(--text-sm);
    font-family: var(--font-serif);
  }
  .grid th {
    background: var(--parch-d);
    color: var(--ink-l);
    font-family: var(--font-smallcaps);
    font-size: var(--text-xs);
    letter-spacing: .07em;
    padding: .4em .7em;
    border: 1px solid var(--parch-dk);
    text-align: left;
  }
  .grid td {
    padding: .35em .7em;
    border: 1px solid var(--parch-dk);
    vertical-align: top;
  }
  .grid tr:nth-child(even) td {
    background: var(--tint-xs);
  }

  .eva { font-family: var(--font-mono); color: var(--ink-eva); }
  .heb { font-family: var(--font-serif); direction: rtl; text-align: right; }
  .folio { font-family: var(--font-mono); font-size: .9em; white-space: nowrap; }
  .stars { font-size: .85em; white-space: nowrap; text-align: center; }
  .id { font-family: var(--font-mono); font-size: .9em; white-space: nowrap; }
  .meta { font-size: var(--text-sm); color: var(--ink-f); }

  .problem {
    margin: 1rem 0;
    padding: .8rem 1rem;
    background: var(--parch-d);
    border-left: 3px solid var(--red);
  }
  .hypothesis { font-style: italic; color: var(--ink-f); }

  .warn { color: var(--red-dk, #8b0000); }
  .pass { color: var(--green, #1a6b1a); }

  /* ── Footer ── */
  .doc-footer {
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--parch-dk);
    text-align: center;
    font-size: var(--text-sm);
    color: var(--ink-f);
    line-height: 1.7;
  }
  .doc-footer p { margin: .2rem 0; }
  .note { color: var(--ink-l); }

  /* ── Print ── */
  @media print {
    .doc { padding: 0; max-width: 100%; }
    .toc { display: none !important; }
    .section { break-inside: avoid; }
    .grid { font-size: var(--text-sm); }
    .grid th, .grid td { padding: .25em .5em; }
  }
</style>
