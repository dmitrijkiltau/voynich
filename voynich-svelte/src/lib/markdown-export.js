import { STATS, MAPPING, PREFIXES, RULES, LEXICON, RETIRED_RULES } from './index.js';
import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES, VERB_PARADIGM } from './components/sections/grammar/grammar.data.js';
import { TESTED } from './components/sections/validierung/backtest.data.js';
import { runChecks, deriveCheckCorpus } from './components/sections/validierung/backtest.runner.js';
import { CLASSES } from './components/sections/methodology/word-classes.data.js';
import { COMPARISON } from './components/sections/folios/language-a.data.js';
import { FOLIOS as LANG_A_FOLIOS } from './components/sections/folios/language-a.meta.js';
import { STAR_TYPES, FOLIOS as STAR_FOLIOS } from './components/sections/methodology/margin-stars.data.js';
import { REFS } from './components/sections/home/references.data.js';
import { CONFIDENCE_SCALE, ANCHOR_FOLIOS } from './components/sections/methodology/methodology.data.js';
import { OPEN_PROBLEMS } from './components/sections/validierung/open-problems.data.js';
import { getLexiconRules } from './components/sections/lexicon/lexicon.data.js';
import { TOKEN_INDEX, NEIGHBOR_INDEX, PARAGRAPH_POOL } from './components/sections/lexicon/lexicon.meta.js';
import { createRng } from './components/sections/home/gibberish.utils.js';
import { buildSamplePool, seededSample, scoreSampledTokens, op5Verdict } from './components/sections/validierung/cut.utils.js';
import { runGenerativeCutProtocol, computeRuleCoverage } from './components/sections/validierung/cut-generative.utils.js';
import { runSequentialCutProtocol, SEQUENTIAL_FORMALIZED_RULES } from './components/sections/validierung/cut-sequential.utils.js';
import { SUMMARY_CONTENT } from './components/sections/home/summary.content.js';
import { METHODOLOGY_CONTENT } from './components/sections/methodology/methodology.content.js';
import { REFERENCES_CONTENT } from './components/sections/home/references.content.js';
import { WORD_CLASSES_CONTENT } from './components/sections/methodology/word-classes.content.js';
import { _gibberish, _ALIAS_REVERSE, _numI, _numII, _pctI, _pctII, _totalFp, _derivedStats, _ragDe, _ragContext, _allLexEntries } from './mapping-data.js';

const CUT_SEED = 42;
const CUT_SAMPLE_SIZE = 300;
// Single rng instance carried across both draws, matching CutSection.svelte's runProtocol()
// so the documented Phase 1/2/2b figures come from the same reproducible Seed-42 run.
const _cutRng = createRng(CUT_SEED);
const _cutSample = seededSample(buildSamplePool(TOKEN_INDEX), CUT_SAMPLE_SIZE, _cutRng);
const _cut = scoreSampledTokens(_cutSample, LEXICON);
const _cutGenerative = runGenerativeCutProtocol(_cutSample, RULES);
const _cutSequential = runSequentialCutProtocol(PARAGRAPH_POOL, CUT_SAMPLE_SIZE, _cutRng);

/** @param {string} html */
function stripHtml(html) {
  return String(html ?? '')
    .replace(/<strong>(.*?)<\/strong>/g, '**$1**')
    .replace(/<em>(.*?)<\/em>/g, '_$1_')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}


/** @param {string[]} headers @param {any[][]} rows */
function tbl(headers, rows) {
  const esc = (/** @type {any} */ s) => String(s ?? '').replace(/\|/g, '\\|').replace(/[\n\r]+/g, ' ');
  return [
    `| ${headers.map(esc).join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((/** @type {any[]} */ r) => `| ${r.map(esc).join(' | ')} |`),
  ].join('\n') + '\n';
}

const _MD_SECTIONS = [
  { id: 'abstract',        label: 'Zusammenfassung' },
  { id: 'methodology',     label: 'Methodik' },
  { id: 'mapping',         label: 'Zeichenmapping' },
  { id: 'lexicon',         label: 'Lexikon' },
  { id: 'grammar',         label: 'Grammatik' },
  { id: 'rules',           label: 'Grammatikregeln' },
  { id: 'backwards-test',  label: 'Rückwärtstest' },
  { id: 'gibberish',       label: 'Gibberish-Test' },
  { id: 'references',      label: 'Referenzen' },
  { id: 'word-classes',    label: 'Wortklassen' },
  { id: 'language-a',      label: 'Sprache A' },
  { id: 'margin-stars',    label: 'Randsterne' },
  { id: 'cut',             label: 'CUT-Test' },
  { id: 'open-problems',   label: 'Offene Probleme' },
];
const _ROM = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];
const TOC = _MD_SECTIONS.map((s, i) => `${_ROM[i]}. ${s.label}`);

export function generateMarkdown() {
  const s = /** @type {string[]} */([]);
  const line = (t = '') => s.push(t);
  const h = (/** @type {number} */ n, /** @type {string} */ t) => s.push(`${'#'.repeat(n)} ${t}`);

  // ── Title ──────────────────────────────────────────────────────
  h(1, 'Voynich-Manuskript — Formales Entzifferungssystem');
  line(`**EVA → Hebräisch-Aramäisch · Version ${STATS.version} · ${STATS.date}**`);
  line();
  line(`Sprachen A & B · Folios ${STATS.foliosAll}`);
  line();
  line('---');
  line();

  // ── TOC ────────────────────────────────────────────────────────
  h(2, 'Inhaltsangabe');
  line();
  for (const item of TOC) line(`- ${item}`);
  line();
  line('---');
  line();

  // ── I. Zusammenfassung ─────────────────────────────────────────
  h(2, `I. ${SUMMARY_CONTENT.title}`);
  line();
  line(SUMMARY_CONTENT.abstract);
  line();
  line(SUMMARY_CONTENT.hypothesis);
  line();
  line(`**Korrekturen in v${STATS.version}:**`);
  line();
  for (const change of STATS.changelog) line(`- ${change}`);
  line();
  h(3, 'Kernbefunde');
  line();
  s.push(tbl(['Eigenschaft', 'Wert'], [
    ['Identifizierte Sprache', 'Mischna-Hebräisch / Jüdisch-Aramäisch'],
    ['Texttyp', 'Medizinischer Traktat / Astronomisch-astrologisches Register — Pharmakopöe + Fixsternkatalog (f58r); f1r: deklarativer Haskama-Typ (sui generis)'],
    ['Analysierte Folios', STATS.foliosAll],
    ['Bestätigte Wörter', `${STATS.lexicon} (★★★ oder höher)`],
    ['Rückwärtstest', `Typ I (genuine Vorhersagen): ${_numI} (${_pctI}%) · Typ II (interne Kohärenz): ${_numII} (${_pctII}%) · 0 Falsch-Positive`],
    ['Sprache A Anker', `${STATS.foliosA}: 10/10 Sprache-A-Ankerwörter je Folio — 100 % (Quires A+B vollständig, Quire C bC1–bC4, Quire D bD1+bD2+bD3+bD4)`],
    ['Grammatikregeln', `${RULES.length} (${STATS.validatedRules} validiert + ${RULES.length - STATS.validatedRules} Kandidaten)`],
  ]));
  line();

  // ── II. Methodik ───────────────────────────────────────────────
  h(2, `II. ${METHODOLOGY_CONTENT.title}`);
  line();
  h(3, METHODOLOGY_CONTENT.backwardsTest.title);
  line();
  line(METHODOLOGY_CONTENT.backwardsTest.description);
  line();
  h(3, METHODOLOGY_CONTENT.confidence.title);
  line();
  s.push(tbl(
    [METHODOLOGY_CONTENT.confidence.confidenceStars, METHODOLOGY_CONTENT.confidence.label, METHODOLOGY_CONTENT.confidence.criteria],
    CONFIDENCE_SCALE.map(c => [c.confidenceStars, c.label, c.criteria])));
  line();
  h(3, METHODOLOGY_CONTENT.anchorFolios.title);
  line();
  for (const anchor of ANCHOR_FOLIOS) {
    line(`**${anchor.folio} — ${anchor.subtitle}:** ${anchor.desc}`);
    if (anchor.eva) line(`\`${anchor.eva}\` = ${anchor.heb} ${anchor.gloss}`);
    line();
  }

  // ── III. Zeichenmapping ────────────────────────────────────────
  h(2, 'III. Zeichenmapping EVA → Hebräisch');
  line();
  line('Positionell determiniertes Konsonanten- und Vokalmarker-Alphabet. Jedes EVA-Zeichen ist eindeutig einem hebräischen Äquivalent zugeordnet.');
  line();
  for (const m of MAPPING) {
    h(3, `Zeichenmapping: ${m.eva}`);
    line();
    line(`- **EVA-Zeichen:** ${m.eva}`);
    line(`- **Hebräisches Zeichen:** ${m.heb}`);
    line(`- **Name / Funktion:** ${m.name}`);
    line();
  }
  line('**Morphologische Präfixe** — greedy-sortiert (längste zuerst):');
  line();
  for (const p of PREFIXES) {
    h(3, `Morphologisches Präfix: ${p.eva}`);
    line();
    line(`- **EVA-Präfix:** ${p.eva}`);
    line(`- **Hebräisch:** ${p.heb}`);
    line(`- **Bedeutung / Funktion:** ${p.de}`);
    line();
  }
  line('**R2-ext (v7.5):** Das EVA-Zeichen `o` ist positionell vollständig determiniert: (1) `o-` am Wortanfang = ע (Ayin, konsonantisch) — ausnahmslos; (2) `o` im Wortinneren = Ḥolam (Vokalmarker) — ausnahmslos. **Negativtest:** 0 Gegenbeispiele in 140+ validierten Lexikoneinträgen. **f1r Nulltest (positiver Strukturbeleg):** 260 Token analysiert — alle initialen `o` = Ayin, alle internen `o` = Ḥolam, 0 Ausnahmen.');
  line();

  // ── IV. Lexikon ────────────────────────────────────────────────
  h(2, `IV. Bestätigtes Lexikon (${STATS.lexicon} Einträge)`);
  line();
  line('Alle Einträge mit ★★★ oder höher — Stammwörter, Ableitungen und R43-Kandidaten.');
  line();

  for (const e of _allLexEntries) {
    const typLabel = e._kind + (e.candidate && e.confidenceStars === 3 ? ' (R43 Kandidat)' : '');
    h(3, `Lexikoneintrag: ${e.eva}`);
    line();
    line(`- **Wort (EVA-Transkription):** ${e.eva}`);
    line(`- **Hebräische Entsprechung:** ${e.heb}`);
    line(`- **Typ:** ${typLabel}`);
    if (e.morph) line(`- **Morphologie:** ${e.morph}`);
    line(`- **Bedeutung:** ${_ragDe(e)}`);
    line(`- **Linguistischer Kontext:** ${_ragContext(e)}`);
    line(`- **Sprachschicht:** ${e.layer || 'Nicht zugewiesen / Unbekannt'}`);
    line(`- **Anker-Status:** ${e.isAnchor ? 'Anker-Typ I' : 'Kein Anker'}`);
    line(`- **Folio-Referenz:** ${e.evidence || e.anchorFolio || '—'}`);
    if (_ALIAS_REVERSE[e.eva]?.length) line(`- **Aliase:** ${_ALIAS_REVERSE[e.eva].join(', ')}`);
    line(`- **Zugehörige Regeln:** ${getLexiconRules(e).join(', ') || '—'}`);
    line(`- **Konfidenz-Bewertung:** ${e.confidenceStars}`);
    if (e.corpusType) line(`- **Korpus:** ${e.corpusType}${e.corpusNote ? ` (${e.corpusNote})` : ''}`);
    const nn = NEIGHBOR_INDEX[e.eva];
    if (nn) {
      const leftStr = Object.entries(nn.left).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w, c]) => `${w} (×${c})`).join(', ');
      const rightStr = Object.entries(nn.right).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w, c]) => `${w} (×${c})`).join(', ');
      line(`- **Linke Nachbarn (Top 8):** ${leftStr || '—'}`);
      line(`- **Rechte Nachbarn (Top 8):** ${rightStr || '—'}`);
    }
    line();
  }

  // ── V. Grammatik ──────────────────────────────────────────────
  h(2, 'V. Grammatik — Präfixe, Suffixe & Schemata');
  line();
  line('**Präfix-System**');
  line();
  for (const r of GRAMMAR_PREFIXES) {
    h(3, `Grammatik-Präfix: ${r.eva}`);
    line();
    line(`- **EVA-Präfix:** ${r.eva}`);
    line(`- **Hebräisch:** ${r.heb}`);
    line(`- **Funktion:** ${r.fn}`);
    line(`- **Beispiel (EVA):** ${r.ex_eva}`);
    line(`- **Beispiel (Hebräisch):** ${r.ex_heb}`);
    line(`- **Konfidenz-Bewertung:** ${r.confidenceStars}`);
    line();
  }
  line('**Suffix-System**');
  line();
  for (const r of GRAMMAR_SUFFIXES) {
    h(3, `Grammatik-Suffix: ${r.eva}`);
    line();
    line(`- **EVA-Suffix:** ${r.eva}`);
    line(`- **Hebräisch:** ${r.heb}`);
    line(`- **Funktion:** ${r.fn}`);
    line(`- **Konfidenz-Bewertung:** ${r.confidenceStars}`);
    line();
  }
  line('**Verb-Paradigma y+k+[Terminus] — 6 bestätigt + 3 Kandidaten**');
  line();
  for (const r of VERB_PARADIGM) {
    h(3, `Verb-Paradigma: ${r.eva}`);
    line();
    line(`- **EVA:** ${r.eva}`);
    line(`- **Hebräisch:** ${r.heb}`);
    line(`- **Bedeutung:** ${r.de}`);
    line(`- **Erstbeleg:** ${r.folio}`);
    if (r.negative) line(`- **Prognose-Typ:** Negativ (Scheol-Richtung)`);
    line(`- **Status:** ${r.candidate ? 'R43 Kandidat' : 'Bestätigt'}`);
    line(`- **Konfidenz-Bewertung:** ${r.confidenceStars}`);
    line();
  }
  h(3, 'Prognose-Schemata');
  line();
  line('**Quire A (Kräuter, Sprache A):** Symptom (links) ‡ {plant} ‡ Therapie (rechts) → sheol/or (Prognose) → = (Kolophon)');
  line();
  line('**Quire T / Sprache B:** daiin (Urteil) → shedy+X → Befund (ckhy/dal/dam) → lchedy (Therapieziel) → sheol/or (Prognose)');
  line();

  // ── VI. Grammatikregeln ───────────────────────────────────────
  h(2, 'VI. Grammatikregeln');
  line();
  const candidates = RULES.length - STATS.validatedRules;
  const fiveStars = RULES.filter(r => r.confidenceStars === 5).length;
  const ratio = candidates > 0 ? (STATS.validatedRules / candidates).toFixed(2).replace('.', ',') : '—';
  line(`${RULES.length} Regeln gesamt: **${STATS.validatedRules} validiert** (≥ 2 unabhängige Belege) + **${candidates} Kandidaten** · ${fiveStars} Regeln ★★★★★ · Verhältnis ${ratio}:1 (Ziel ≥ 1,5:1)`);
  line();
  for (const r of RULES) {
    h(3, `Regel ${r.id}`);
    line();
    line(`- **Regel-ID:** ${r.id}`);
    line(`- **Status:** ${r.status === 'kandidat' ? 'Kandidat' : 'Validiert'}`);
    line(`- **Name / Fokus:** ${stripHtml(r.focus)}`);
    line(`- **Formale Syntax und Bedingung:** ${stripHtml(r.syntax)}`);
    {
      const _evByFolio = new Map();
      for (const ev of r.folioEvidence) {
        const list = _evByFolio.get(ev.folio);
        if (list) list.push(ev.note);
        else _evByFolio.set(ev.folio, [ev.note]);
      }
      const _evParts = [];
      let _idx = 0;
      for (const [folio, notes] of _evByFolio) {
        if (_idx < 20) {
          const joined = notes.join('; ');
          const limited = notes.length <= 3 ? joined : notes.slice(0, 3).join('; ') + ' …';
          _evParts.push(`${folio}: ${stripHtml(limited)}`);
        } else {
          _evParts.push(folio);
        }
        _idx++;
      }
      if (r.notes) _evParts.push(stripHtml(r.notes));
      line(`- **Empirische Evidenz:** ${_evParts.join(' · ')}`);
    }
    line(`- **Konfidenz-Bewertung:** ${r.confidenceStars}`);
    if (r.corpus) line(`- **Korpus:** ${r.corpus}`);
    line();
  }
  line('**Zurückgezogene Regeln:**');
  line();
  for (const rr of RETIRED_RULES) {
    line(`- **${rr.id}:** ${rr.reason}`);
  }
  line();

  // ── VII. Rückwärtstest ────────────────────────────────────────
  h(2, 'VII. Rückwärtstest-Statistik');
  line();
  line(`${STATS.backtestTotal} hebräische/aramäische Wörter wurden nach dem Mapping in EVA kodiert und im Korpus gesucht. **Typ I** sind echte Vorhersagen (vor jeder Folioanalyse eingefroren), **Typ II** post-hoc-Entdeckungen, die interne Konsistenz belegen. Kein einziger Treffer steht in einem semantisch inkohärenten Kontext.`);
  line();
  s.push(tbl(['Kategorie', 'Ergebnis'], _derivedStats.map(st => [st.label, st.num])));
  line();
  line(`**Typ I — Genuine Vorhersagen (${_numI} · ${_pctI}%)**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'I')) {
    h(3, `Rückwärtstest Typ I: ${t.pred}`);
    line();
    line(`- **Vorhersage (EVA):** ${t.pred}`);
    line(`- **Hebräisch:** ${t.heb}`);
    const resultI = t.result ?? runChecks(t.checks).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ');
    const snapshotI = t.result ? ' _(Snapshot v7.4)_' : '';
    line(`- **Befund:** ${resultI}${snapshotI}`);
    line(`- **Kontext:** ${t.context}`);
    line(`- **Klasse:** Typ I — Genuine Vorhersage (eingefrorener Prä-Analyse-Snapshot, Stand v7.4)`);
    const corpusI = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusI) line(`- **Korpus:** ${corpusI}`);
    line();
  }
  line(`**Typ II — Interne Kohärenz (${_numII} · ${_pctII}%)**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'II')) {
    h(3, `Rückwärtstest Typ II: ${t.pred}`);
    line();
    line(`- **Vorhersage (EVA):** ${t.pred}`);
    line(`- **Hebräisch:** ${t.heb}`);
    line(`- **Befund:** ${t.result ?? runChecks(t.checks).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ')}`);
    line(`- **Kontext:** ${t.context}`);
    line(`- **Klasse:** Typ II — Interne Kohärenz`);
    const corpusII = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusII) line(`- **Korpus:** ${corpusII}`);
    line();
  }

  // ── VIII. Gibberish-Test ────────────────────────────────────────────
  h(2, 'VIII. Gibberish-Test');
  line();
  line('Falsifikationswerkzeug: Zufällig erzeugte Pseudowörter mit Voynich-ähnlicher Zeichenstatistik werden durch die Grammatikregeln geprüft. Bestünden zu viele davon die Prüfung, wäre das Regelwerk beliebig. Zielkorridor: ≤ 10 % strukturelle Falsch-Positive.');
  line();
  line('**Seed:** 42 (vollständig reproduzierbar — jeder identische Lauf erzeugt exakt dieselben Pseudowörter)');
  line();
  line('**Parameter:** 10 Läufe × 50 Wörter/Lauf · GPA-1 Hapax-Filter aktiv · Abbruchschwelle > 15 % · Warnzone 11–15 % · Zielkorridor ≤ 10 %');
  line();

  {
    const r = _gibberish;
    const overAbbruch = r.runs.filter(r => r.fpRate > 15).length;
    const inWarnzone = r.runs.filter(r => r.fpRate > 10 && r.fpRate <= 15).length;
    const inZielkorr = r.runs.filter(r => r.fpRate <= 10).length;
    const abstandRaw = r.mean - 15;
    const abstand = (abstandRaw >= 0 ? '+' : '') + abstandRaw.toFixed(1);
    const failProtocol = r.mean > 15;
    const warnProtocol = !failProtocol && r.mean > 10;
    const deltaH_total = +(r.meanGraphH - 3.6).toFixed(3);
    const deltaH_bias = +(r.meanGraphH_raw - 3.6).toFixed(3);
    const deltaH_grammatik = +(deltaH_total - deltaH_bias).toFixed(3);
    const entropyAligned = Math.abs(deltaH_grammatik) <= 0.2;

    h(3, 'Protokoll — Einzelläufe');
    line();
    s.push(tbl(
      ['Lauf', 'Wörter', 'FP-Rate', '★★★ FP', 'Lex.-Treffer', '★★ (Deckel)', 'Ungültig (R41)', 'D1', 'D2'],
      r.runs.map(run => [run.run, run.total, `${run.fpRate} %`, run.passed, run.lexhits, run.capped, run.invalid, run.d1count, run.d2count]),
    ));
    line();

    h(3, 'Deskriptive Statistik');
    line();
    s.push(tbl(['Kennzahl', 'Wert'], [
      ['Mittelwert', `${r.mean.toFixed(1)} %`],
      ['Standardabweichung', `±${r.sd.toFixed(1)} %`],
      ['Minimum', `${r.min} %`],
      ['Maximum', `${r.max} %`],
      ['Läufe über Abbruchschwelle (> 15 %)', `${overAbbruch} / 10`],
      ['Läufe in Warnzone (11–15 %)', `${inWarnzone} / 10`],
      ['Läufe im Zielkorridor (≤ 10 %)', `${inZielkorr} / 10`],
      ['Abstand Mittelwert → Abbruchschwelle (15 %)', `${abstand} PP`],
    ]));
    line();

    h(3, 'Entropie-Benchmark');
    line();
    s.push(tbl(['Kennzahl', 'Wert'], [
      ['H synthetisch (Graphem, GPA-1 gefiltert)', `${r.meanGraphH.toFixed(2)} bit`],
      ['H synthetisch roh (ohne GPA-1)', `${r.meanGraphH_raw.toFixed(2)} bit`],
      ['H Manuskript (Referenz, Landini 2001)', '3.60 bit'],
      ['H Wort (Entropie)', `${r.meanWordH.toFixed(2)} bit`],
      ['ΔH gesamt (gefiltert − Manuskript)', `${deltaH_total >= 0 ? '+' : ''}${deltaH_total} bit`],
      ['ΔH GPA-1-Bias (roh − Manuskript)', `${deltaH_bias >= 0 ? '+' : ''}${deltaH_bias} bit`],
      ['ΔH Grammatik (gesamt − Bias)', `${deltaH_grammatik >= 0 ? '+' : ''}${deltaH_grammatik} bit`],
      ['Entropie im Toleranzband (±0.2 bit)', entropyAligned ? 'Ja' : 'Nein'],
      ['H2 synthetisch (Graphem, Konditionalentropie)', `${r.meanGraphH2.toFixed(2)} bit`],
      ['H2 Manuskript (Referenz)', '2.122 bit'],
      ['ΔH2 (synthetisch − Manuskript)', `${(+r.meanGraphH2 - 2.122) >= 0 ? '+' : ''}${(+r.meanGraphH2 - 2.122).toFixed(3)} bit`],
    ]));
    line();

    h(3, 'Generator-Validierung');
    line();
    s.push(tbl(['Kennzahl', 'Generiert', 'Corpus', 'Δ'], [
      ['∅ Wortlänge', r.genValidation.genMeanLength.toFixed(2), r.genValidation.corpusMeanLength.toFixed(2), `${r.genValidation.lengthDelta >= 0 ? '+' : ''}${r.genValidation.lengthDelta.toFixed(2)}`],
      ['H Graphem', `${r.genValidation.genEntropy.toFixed(3)} bit`, `${r.genValidation.corpusEntropy.toFixed(3)} bit`, `${r.genValidation.entropyDelta >= 0 ? '+' : ''}${r.genValidation.entropyDelta.toFixed(3)} bit`],
    ]));
    line();
    line('_Hinweis: Die Generator-Validierung misst die statistische Ähnlichkeit zwischen generierten Pseudowörtern und dem echten Corpus. Kein Testkriterium — nur Generator-Diagnose._');
    line();

    h(3, 'Befund');
    line();
    if (failProtocol) {
      line(`⚠ **Protokoll NICHT BESTANDEN:** Mittlere FP-Rate ${r.mean.toFixed(1)} % — Abbruchschwelle 15 % überschritten. Weitere Verschärfung von R40 v2 oder zusätzliche Regeln erforderlich.`);
    } else if (warnProtocol) {
      line(`⚠ **Protokoll BESTANDEN MIT WARNUNG:** Mittlere FP-Rate ${r.mean.toFixed(1)} % — Warnzone (11–15 %). Systembeobachtung aktiv; keine Sofortmaßnahme erforderlich.`);
    } else {
      line(`✓ **Protokoll BESTANDEN:** Mittlere FP-Rate ${r.mean.toFixed(1) === '-0.0' ? '0.0' : r.mean.toFixed(1)} % — Zielkorridor ≤ 10 % erreicht. R40 v2 ist ausreichend gehärtet.`);
    }
    if (entropyAligned) {
      line(`✓ **Entropie-Validierung BESTANDEN:** ΔH Grammatik = ${deltaH_grammatik} bit — Toleranzband ±0.2 bit eingehalten. Die Grammatikregeln erklären die statistische Kompression.`);
    } else {
      line(`⚠ **Entropie-Validierung AUSSTEHEND:** ΔH Grammatik = ${deltaH_grammatik} bit — Toleranzband ±0.2 bit nicht erreicht.`);
    }
  }
  line();

  // ── IX. Referenz-Sequenzen ───────────────────────────────────
  h(2, 'IX. Verankerte Referenz-Sequenzen');
  line();
  line(REFERENCES_CONTENT.intro);
  line();
  for (const ref of REFS) {
    const badge = ('badge' in ref && ref.badge) ? ` (${ref.badge})` : '';
    h(3, `${ref.id} · ${ref.folio} — ${ref.title}${badge}`);
    line();
    if (ref.sides) {
      for (const side of ref.sides) {
        line(`**EVA:** \`${side.eva}\``);
        line(`Heb: ${side.heb}`);
        line(side.de);
        line();
      }
    } else {
      line(`EVA: \`${ref.eva}\``);
      line(`Heb: ${ref.heb}`);
      line(`DE: ${ref.de}`);
      line();
    }
    const starsStr = ref.confidenceStars ? ` ${ref.confidenceStars}` : '';
    line(`_${ref.note}${starsStr}_`);
    line();
  }

  // ── X. Wortklassen ───────────────────────────────────────────
  h(2, 'X. Wortklassen-System');
  line();
  line(WORD_CLASSES_CONTENT.intro);
  line();
  for (const c of CLASSES) {
    h(3, `Wortklasse: ${c.cls}`);
    line();
    line(`- **Klasse:** ${c.cls}`);
    line(`- **Beispielwörter:** ${c.words}`);
    line(`- **Syntaktische Funktion:** ${c.fn}`);
    line();
  }

  // ── XI. Sprache A ──────────────────────────────────────────────
  h(2, `XI. Sprache A — Quires A–D (${STATS.foliosA})`);
  line();
  for (const c of COMPARISON) {
    h(3, `Sprachvergleich — ${c.feature}`);
    line();
    line(`- **Merkmal:** ${c.feature}`);
    line(`- **Sprache B:** ${c.langB}`);
    line(`- **Sprache A:** ${c.langA}`);
    line();
  }
  for (const f of LANG_A_FOLIOS) {
    h(3, `Sprache-A-Folio: ${f.folio}`);
    line();
    line(`- **Folio:** ${f.folio}`);
    line(`- **Pflanze / Inhalt:** ${f.plant}`);
    line(`- **Signale und Befunde:** ${f.signal}`);
    line(`- **Konfidenz-Bewertung:** ${f.confidenceStars}`);
    line();
  }

  // ── XII. Randsterne ────────────────────────────────────────────
  h(2, 'XII. Das Randstern-System');
  line();
  for (const st of STAR_TYPES) {
    h(3, `Randsterntyp: ${st.type}`);
    line();
    line(`- **Typ-Bezeichnung:** ${st.type}`);
    line(`- **Morphologie:** ${st.morph}`);
    line(`- **Funktion / Bedeutung:** ${st.fn}`);
    line(`- **Konfidenz-Bewertung:** ${st.confidenceStars}`);
    line();
  }
  for (const f of STAR_FOLIOS) {
    h(3, `Randstern-Folio: ${f.folio}`);
    line();
    line(`- **Folio:** ${f.folio}`);
    line(`- **Strukturprinzip:** ${f.principle}`);
    line(`- **Notiz:** ${f.note}`);
    line();
  }

  // ── XIII. CUT-Test ──────────────────────────────────────────────
  h(2, 'XIII. CUT-Test — Exklusivitätsmessung (OP5)');
  line();
  line('Candidate Uniqueness Test: Misst, ob das Regelwerk pro EVA-Token eine dominante Lesart erzwingt oder mehrere gleichwertige zulässt. **Phase 1** bewertet Kandidaten gegen das Lexikon (großer TopGap = eindeutig), **Phase 2** erzeugt Lesarten generativ aus den formalisierten Regeln, **Phase 2b** prüft zusätzlich R19 (Intensivierungsrhetorik) auf echten Absatzsequenzen.');
  line();
  line(`**Seed:** ${CUT_SEED} (reproduzierbar) · **Stichprobe:** ${_cut.sampleSize} Tokens (${_cut.distinctTypeCount} distinkte Typen) aus dem majoritätsbestätigten Korpus-Tokenindex — dieselbe Stichprobe wird für Phase 1 und 2 verwendet, Phase 2b sampelt echte Absatzsequenzen bis zum gleichen Token-Budget.`);
  line();

  h(3, 'Phase 1 — Lexikon-CUT: Aggregatmetriken');
  line();
  s.push(tbl(['Kennzahl', 'Wert'], [
    ['TopGap-Median', String(_cut.topGapMedian)],
    ['Top-1-Quote (TopGap > 20)', `${_cut.top1Quote} %`],
    ['Ambiguitätsindex (∅ Kandidaten)', String(_cut.ambiguityIndex)],
    ['N analysiert', String(_cut.sampleSize)],
    ['davon distinkte Typen', String(_cut.distinctTypeCount)],
  ]));
  line();

  if (_cut.hotspotRules.length) {
    h(3, 'Hotspot-Regeln (gewinnende Kandidaten, ohne Auto-Regeln)');
    line();
    s.push(tbl(['Regel', 'Häufigkeit'], _cut.hotspotRules.map(r => [r.id, r.count])));
    line();
  }

  h(3, 'Phase 1 — Befund');
  line();
  {
    const cutVerdict = op5Verdict(_cut.topGapMedian, _cut.sampleSize);
    if (cutVerdict === 'fail') {
      line(`⚠ **Kritisch:** TopGap-Median ${_cut.topGapMedian} (≤ 15) — das Regelwerk erzwingt für die Stichprobe überwiegend keine eindeutige Lesart.`);
    } else if (cutVerdict === 'warn') {
      line(`⚠ **Warnzone:** TopGap-Median ${_cut.topGapMedian} (15–20) — Tendenz zur Eindeutigkeit, aber noch kein klarer Zielkorridor.`);
    } else {
      line(`✓ **Phase-1-Zielkorridor erreicht:** TopGap-Median ${_cut.topGapMedian} (> 20, N=${_cut.sampleSize} ≥ 300). OP5 gilt erst mit Phase-2-Ergebnissen (generativer CUT) als geschlossen.`);
    }
  }
  line();

  h(3, 'Phase 2 — Generativer CUT');
  line();
  {
    const coverage = computeRuleCoverage(RULES);
    line(`**Regelabdeckung:** ${coverage.rulesFormalized.join(', ')} (${coverage.rulesFormalized.length}/${coverage.rulesTotal}). Die Ergebnisse schließen OP5 daher noch nicht ab — dafür ist vollständige Regelabdeckung nötig.`);
    line();
    s.push(tbl(['Kennzahl', 'Wert'], [
      ['Ablehnungsquote (R41/R65)', `${_cutGenerative.rejectRate} %`],
      ['davon R41', String(_cutGenerative.r41RejectCount)],
      ['davon R65', String(_cutGenerative.r65RejectCount)],
      ['∅ Branch-Count', String(_cutGenerative.meanBranchCount)],
      ['Tokens mit Verzweigung', String(_cutGenerative.tokensWithBranching)],
      ['Gekappt (Suchraum > Limit)', String(_cutGenerative.truncatedCount)],
    ]));
    line();
  }

  h(3, 'Phase 2b — Sequenzbasierter CUT (R19)');
  line();
  line(`**Sequenzregeln:** ${SEQUENTIAL_FORMALIZED_RULES.join(', ')} (${SEQUENTIAL_FORMALIZED_RULES.length}/${RULES.length}). Anders als Phase 2 arbeitet dieser Test auf echten, geordneten Absatzsequenzen aus dem Korpus, da R19 inhärent von der Nachbarschaft zweier Tokens abhängt — R19 ist vollständig formalisiert (derselbe korpusvalidierte Detektor wie bei den Auto-Regelnachweisen).`);
  line();
  s.push(tbl(['Kennzahl', 'Wert'], [
    ['Absätze analysiert', String(_cutSequential.paragraphCount)],
    ['Tokens analysiert', String(_cutSequential.tokenCount)],
    ['R19-Treffer', String(_cutSequential.intensificationCount)],
  ]));
  line();

  // ── XIV. Offene Probleme ──────────────────────────────────────
  h(2, 'XIV. Offene Probleme und ungelöste Widersprüche');
  line();
  line('Ehrliche Dokumentation der statistischen Anomalien und methodischen Grenzen (eingeführt v7.5). Das Entzifferungssystem ist eine **starke Lesehypothese**, keine bewiesene Entzifferung.');
  line();
  for (const p of OPEN_PROBLEMS) {
    h(3, `${p.id} — ${p.title}`);
    line();
    line(`**Schwere:** ${p.severity} · **Status:** ${p.status}`);
    line();
    line(p.problem.replaceAll('{{RULE_COUNT}}', String(STATS.rules)).replaceAll('{{LEXIKON_COUNT}}', String(STATS.lexicon)));
    line();
    line(`_Arbeitshypothese: ${p.hypothesis.replaceAll('{{CUT_TOPGAP_MEDIAN}}', STATS.cutTopGapMedian).replaceAll('{{CUT_RULE_COVERAGE}}', STATS.cutRuleCoverage).replaceAll('{{EDGE_MERGE_CANDIDATES}}', STATS.edgeMergeCandidates)}_`);
    line();
  }
  // ── XV. Scheol-Verteilungsstatistik ────────────────────────────
  h(2, 'XV. Scheol-Verteilungsstatistik');
  line();
  line('Formalisierte Verteilungsanalyse von sheol/shol über strukturelle Positionen (eingeführt v7.5):');
  line();
  s.push(tbl(['Strukturposition', 'sheol/shol-Vorkommen', 'Andere Lexeme'], [
    ['Zeilenende / Kolophon-Final', '>85 % aller Belege', 'or, dom, kaiim'],
    ['Zeilenmitte (medial)', '<15 % — immer in Kompositum', '—'],
    ['Zeilenanfang', '0 %', '—'],
  ]));
  line();

  // ── Footer ─────────────────────────────────────────────────────
  line('---');
  line();
  line(`Voynich-Manuskript — Formales Entzifferungssystem · Version ${STATS.version} · ${STATS.date}`);
  line(`Lexikon: ${STATS.lexicon} Einträge · Grammatikregeln: ${STATS.rules} · Rückwärtstest: ${STATS.backtestFraction}`);
  line();
  line('_Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein._');

  return s.join('\n');
}

export function generateValidationMarkdown() {
  const s = /** @type {string[]} */([]);
  const line = (t = '') => s.push(t);
  const h = (/** @type {number} */ n, /** @type {string} */ t) => s.push(`${'#'.repeat(n)} ${t}`);

  h(1, 'Voynich-Manuskript — Validierungsprotokolle');
  line(`**EVA → Hebräisch-Aramäisch · Version ${STATS.version} · ${STATS.date}**`);
  line();
  line('---');
  line();

  // ── I. Rückwärtstest ──────────────────────────────────────────
  h(2, 'I. Rückwärtstest-Statistik');
  line();
  line(`${STATS.backtestTotal} hebräische/aramäische Wörter wurden nach dem Mapping in EVA kodiert und im Korpus gesucht. **Typ I** sind echte Vorhersagen (vor jeder Folioanalyse eingefroren), **Typ II** post-hoc-Entdeckungen, die interne Konsistenz belegen. Kein einziger Treffer steht in einem semantisch inkohärenten Kontext.`);
  line();
  s.push(tbl(['Kategorie', 'Ergebnis'], _derivedStats.map(st => [st.label, st.num])));
  line();
  line(`**Typ I — Genuine Vorhersagen (${_numI} · ${_pctI}%)**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'I')) {
    h(3, `Rückwärtstest Typ I: ${t.pred}`);
    line();
    line(`- **Vorhersage (EVA):** ${t.pred}`);
    line(`- **Hebräisch:** ${t.heb}`);
    const resultI = t.result ?? runChecks(t.checks).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ');
    const snapshotI = t.result ? ' _(Snapshot v7.4)_' : '';
    line(`- **Befund:** ${resultI}${snapshotI}`);
    line(`- **Kontext:** ${t.context}`);
    line(`- **Klasse:** Typ I — Genuine Vorhersage (eingefrorener Prä-Analyse-Snapshot, Stand v7.4)`);
    const corpusI = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusI) line(`- **Korpus:** ${corpusI}`);
    line();
  }
  line(`**Typ II — Interne Kohärenz (${_numII} · ${_pctII}%)**`);
  line();
  for (const t of TESTED.filter(t => t.type === 'II')) {
    h(3, `Rückwärtstest Typ II: ${t.pred}`);
    line();
    line(`- **Vorhersage (EVA):** ${t.pred}`);
    line(`- **Hebräisch:** ${t.heb}`);
    line(`- **Befund:** ${t.result ?? runChecks(t.checks).map(r => `${r.pass === true ? '✓' : r.pass === false ? '✗' : '…'} ${r.message}`).join('; ')}`);
    line(`- **Kontext:** ${t.context}`);
    line(`- **Klasse:** Typ II — Interne Kohärenz`);
    const corpusII = t.corpus ?? deriveCheckCorpus(t.checks);
    if (corpusII) line(`- **Korpus:** ${corpusII}`);
    line();
  }

  // ── II. Gibberish-Test ────────────────────────────────────────
  h(2, 'II. Gibberish-Test');
  line();
  line('Falsifikationswerkzeug: Zufällig erzeugte Pseudowörter mit Voynich-ähnlicher Zeichenstatistik werden durch die Grammatikregeln geprüft. Bestünden zu viele davon die Prüfung, wäre das Regelwerk beliebig. Zielkorridor: ≤ 10 % strukturelle Falsch-Positive.');
  line();
  line('**Seed:** 42 (vollständig reproduzierbar)');
  line();
  line('**Parameter:** 10 Läufe × 50 Wörter/Lauf · GPA-1 Hapax-Filter aktiv · Abbruchschwelle > 15 % · Warnzone 11–15 % · Zielkorridor ≤ 10 %');
  line();

  {
    const r = _gibberish;
    const overAbbruch = r.runs.filter(r => r.fpRate > 15).length;
    const inWarnzone = r.runs.filter(r => r.fpRate > 10 && r.fpRate <= 15).length;
    const inZielkorr = r.runs.filter(r => r.fpRate <= 10).length;
    const abstandRaw = r.mean - 15;
    const abstand = (abstandRaw >= 0 ? '+' : '') + abstandRaw.toFixed(1);
    const failProtocol = r.mean > 15;
    const warnProtocol = !failProtocol && r.mean > 10;

    h(3, 'Protokoll — Einzelläufe');
    line();
    s.push(tbl(
      ['Lauf', 'Wörter', 'FP-Rate', '★★★ FP', 'Lex.-Treffer', '★★ (Deckel)', 'Ungültig (R41)', 'D1', 'D2'],
      r.runs.map(run => [run.run, run.total, `${run.fpRate} %`, run.passed, run.lexhits, run.capped, run.invalid, run.d1count, run.d2count]),
    ));
    line();

    h(3, 'Deskriptive Statistik');
    line();
    s.push(tbl(['Kennzahl', 'Wert'], [
      ['Mittelwert', `${r.mean.toFixed(1)} %`],
      ['Standardabweichung', `±${r.sd.toFixed(1)} %`],
      ['Minimum', `${r.min} %`],
      ['Maximum', `${r.max} %`],
      ['Läufe über Abbruchschwelle (> 15 %)', `${overAbbruch} / 10`],
      ['Läufe in Warnzone (11–15 %)', `${inWarnzone} / 10`],
      ['Läufe im Zielkorridor (≤ 10 %)', `${inZielkorr} / 10`],
      ['Abstand Mittelwert → Abbruchschwelle (15 %)', `${abstand} PP`],
    ]));
    line();

    h(3, 'Befund');
    line();
    if (failProtocol) {
      line(`⚠ **Protokoll NICHT BESTANDEN:** Mittlere FP-Rate ${r.mean.toFixed(1)} % — Abbruchschwelle 15 % überschritten.`);
    } else if (warnProtocol) {
      line(`⚠ **Protokoll BESTANDEN MIT WARNUNG:** Mittlere FP-Rate ${r.mean.toFixed(1)} % — Warnzone (11–15 %).`);
    } else {
      line(`✓ **Protokoll BESTANDEN:** Mittlere FP-Rate ${r.mean.toFixed(1) === '-0.0' ? '0.0' : r.mean.toFixed(1)} % — Zielkorridor ≤ 10 % erreicht.`);
    }
  }
  line();

  // ── III. CUT-Test ─────────────────────────────────────────────
  h(2, 'III. CUT-Test — Exklusivitätsmessung (OP5)');
  line();
  line('Candidate Uniqueness Test: Misst, ob das Regelwerk pro EVA-Token eine dominante Lesart erzwingt oder mehrere gleichwertige zulässt. **Phase 1** bewertet Kandidaten gegen das Lexikon (großer TopGap = eindeutig), **Phase 2** erzeugt Lesarten generativ aus den formalisierten Regeln, **Phase 2b** prüft zusätzlich R19 (Intensivierungsrhetorik) auf echten Absatzsequenzen.');
  line();
  line(`**Seed:** ${CUT_SEED} · **Stichprobe:** ${_cut.sampleSize} Tokens (${_cut.distinctTypeCount} distinkte Typen)`);
  line();

  h(3, 'Phase 1 — Lexikon-CUT: Aggregatmetriken');
  line();
  s.push(tbl(['Kennzahl', 'Wert'], [
    ['TopGap-Median', String(_cut.topGapMedian)],
    ['Top-1-Quote (TopGap > 20)', `${_cut.top1Quote} %`],
    ['Ambiguitätsindex (∅ Kandidaten)', String(_cut.ambiguityIndex)],
    ['N analysiert', String(_cut.sampleSize)],
    ['davon distinkte Typen', String(_cut.distinctTypeCount)],
  ]));
  line();

  if (_cut.hotspotRules.length) {
    h(3, 'Hotspot-Regeln (gewinnende Kandidaten, ohne Auto-Regeln)');
    line();
    s.push(tbl(['Regel', 'Häufigkeit'], _cut.hotspotRules.map(r => [r.id, r.count])));
    line();
  }

  h(3, 'Phase 1 — Befund');
  line();
  {
    const cutVerdict = op5Verdict(_cut.topGapMedian, _cut.sampleSize);
    if (cutVerdict === 'fail') {
      line(`⚠ **Kritisch:** TopGap-Median ${_cut.topGapMedian} (≤ 15) — das Regelwerk erzwingt keine eindeutige Lesart.`);
    } else if (cutVerdict === 'warn') {
      line(`⚠ **Warnzone:** TopGap-Median ${_cut.topGapMedian} (15–20) — Tendenz zur Eindeutigkeit.`);
    } else {
      line(`✓ **Phase-1-Zielkorridor erreicht:** TopGap-Median ${_cut.topGapMedian} (> 20, N=${_cut.sampleSize} ≥ 300).`);
    }
  }
  line();

  h(3, 'Phase 2 — Generativer CUT');
  line();
  {
    const coverage = computeRuleCoverage(RULES);
    line(`**Regelabdeckung:** ${coverage.rulesFormalized.join(', ')} (${coverage.rulesFormalized.length}/${coverage.rulesTotal}).`);
    line();
    s.push(tbl(['Kennzahl', 'Wert'], [
      ['Ablehnungsquote (R41/R65)', `${_cutGenerative.rejectRate} %`],
      ['davon R41', String(_cutGenerative.r41RejectCount)],
      ['davon R65', String(_cutGenerative.r65RejectCount)],
      ['∅ Branch-Count', String(_cutGenerative.meanBranchCount)],
      ['Tokens mit Verzweigung', String(_cutGenerative.tokensWithBranching)],
      ['Gekappt (Suchraum > Limit)', String(_cutGenerative.truncatedCount)],
    ]));
    line();
  }

  h(3, 'Phase 2b — Sequenzbasierter CUT (R19)');
  line();
  line(`**Sequenzregeln:** ${SEQUENTIAL_FORMALIZED_RULES.join(', ')} (${SEQUENTIAL_FORMALIZED_RULES.length}/${RULES.length}).`);
  line();
  s.push(tbl(['Kennzahl', 'Wert'], [
    ['Absätze analysiert', String(_cutSequential.paragraphCount)],
    ['Tokens analysiert', String(_cutSequential.tokenCount)],
    ['R19-Treffer', String(_cutSequential.intensificationCount)],
  ]));
  line();

  // ── IV. Offene Probleme ───────────────────────────────────────
  h(2, 'IV. Offene Probleme und ungelöste Widersprüche');
  line();
  line('Ehrliche Dokumentation der statistischen Anomalien und methodischen Grenzen.');
  line();
  for (const p of OPEN_PROBLEMS) {
    h(3, `${p.id} — ${p.title}`);
    line();
    line(`**Schwere:** ${p.severity} · **Status:** ${p.status}`);
    line();
    line(p.problem.replaceAll('{{RULE_COUNT}}', String(STATS.rules)).replaceAll('{{LEXIKON_COUNT}}', String(STATS.lexicon)));
    line();
    line(`_Arbeitshypothese: ${p.hypothesis.replaceAll('{{CUT_TOPGAP_MEDIAN}}', STATS.cutTopGapMedian).replaceAll('{{CUT_RULE_COVERAGE}}', STATS.cutRuleCoverage).replaceAll('{{EDGE_MERGE_CANDIDATES}}', STATS.edgeMergeCandidates)}_`);
    line();
  }

  // ── Footer ─────────────────────────────────────────────────────
  line('---');
  line();
  line(`Voynich-Manuskript — Validierungsprotokolle · Version ${STATS.version} · ${STATS.date}`);
  line();

  return s.join('\n');
}
