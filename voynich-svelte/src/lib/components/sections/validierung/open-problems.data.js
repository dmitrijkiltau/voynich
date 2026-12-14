/**
 * Open problems. German top-level fields are the source text; `en` holds the
 * English translation of `title` and `problem` and is kept in step by hand
 * (entries without it fall back to German).
 *
 * An entry has a short `problem`, `findings`, `open` questions and an optional
 * `method` (these three carry both locales). The audit importer
 * (scripts/import-audit.js) replaces or adds one finding at a time.
 *
 * A finding shows its numbers as a figure, not in its text: `key` is one value
 * with a `label` that continues it as a sentence, `bars` are parallel values.
 * The text (may be empty) holds what the figure does not say.
 *
 * @typedef {Object} OpenProblemText
 * @property {string} title
 * @property {string} problem
 *
 * @typedef {{ de: string, en: string }} LocalizedText
 *
 * @typedef {{ value: LocalizedText, label: LocalizedText }} FindingKey
 *
 * `marker` is a reference value ruled across all bars.
 * @typedef {{
 *   caption: LocalizedText,
 *   unit: '%' | 'bit',
 *   marker?: { value: number, label: LocalizedText },
 *   rows: { label: LocalizedText, value: number, digits: number }[],
 * }} FindingBars
 *
 * @typedef {LocalizedText & { tests?: string[], key?: FindingKey, bars?: FindingBars }} OpenProblemFinding - `tests` are TEST_REGISTER ids
 *
 * @typedef {{
 *   text: string,
 *   tests: string[],
 *   key?: { value: string, label: string },
 *   bars?: {
 *     caption: string,
 *     unit: '%' | 'bit',
 *     marker?: { value: number, label: string },
 *     rows: { label: string, value: number, text: string }[],
 *   },
 * }} ResolvedFinding - one locale, values formatted
 *
 * `scope` splits the list: 'manuscript' entries are findings about the
 * manuscript that any model has to explain (validation page, homepage teaser);
 * 'hebrew-model' entries belong to the archived Hebrew reading model (archive
 * page). Entries without a scope (new importer entries) count as 'manuscript'.
 *
 * @typedef {'manuscript'|'hebrew-model'} OpenProblemScope
 * @typedef {OpenProblemText & { id: string, scope?: OpenProblemScope, severity: string, status: string, findings: OpenProblemFinding[], open?: LocalizedText[], method?: LocalizedText, en?: OpenProblemText }} OpenProblem
 *
 * @typedef {OpenProblemText & { id: string, scope?: OpenProblemScope, severity: string, status: string, findings: ResolvedFinding[], open?: string[], method?: string }} ResolvedOpenProblem - one locale
 */

/** @type {OpenProblem[]} */
export const OPEN_PROBLEMS = [
  {
    id: 'OP1',
    scope: 'hebrew-model',
    title: 'Wortlängenverteilung',
    severity: 'hoch',
    status: 'geprüft/entlastet',
    problem: 'Ursprüngliche These: Die Wortlängenverteilung sei zu schmal für freie semitische Morphologie (rigide Konzentration auf 4–8 EVA-Zeichen).',
    findings: [
      {
        de: 'Sie ist nicht enger: Der Voynich-Variationskoeffizient (0,347) liegt skaleninvariant im Bereich der Referenzen Mischna und WLC (0,326–0,363).',
        en: 'It is not narrower: scale-invariantly, the Voynich coefficient of variation (0.347) lies within the range of the references Mishnah and WLC (0.326–0.363).',
      },
      {
        de: 'Das 4–8-Fenster fasst weniger Tokens (79,69 %) als jedes gleich breite Fenster in den semitischen Referenzen.',
        en: 'The 4–8 window holds fewer tokens (79.69 %) than any equally wide window in the Semitic references.',
      },
      {
        de: 'Abbreviatursystem und registerbedingt reduzierte Formen entfallen als Erklärungen, da keine Enge zu erklären ist.',
        en: 'An abbreviation system and register-related reduced forms drop out as explanations, since there is no narrowness to explain.',
      },
      {
        de: 'Eine feste Slot-Grammatik bleibt als Beschreibung der Morphemstruktur bestehen; die Längenverteilung stützt und fordert sie nicht.',
        en: 'A fixed slot grammar remains a description of the morpheme structure; the length distribution neither supports nor requires it.',
      },
    ],
    open: [
      {
        de: 'Nicht Teil dieses Problems: Warum sind Voynich-Wörter im Konsonantenskelett ~13 % kürzer als mischnische?',
        en: 'Not part of this problem: why are Voynich words ~13 % shorter than Mishnaic ones in the consonantal skeleton?',
      },
      {
        de: 'Nicht Teil dieses Problems: 3,64 % der Tokens sind einbuchstabig, eine Frage der Wortabtrennung.',
        en: 'Not part of this problem: 3.64 % of the tokens are single letters, a question of word division.',
      },
    ],
    method: {
      de: 'Affigierungstiefe im Modell (R41-Kette, Obergrenze: maximal gegriffene Kette, der Rest muss ein korpusbelegtes Token sein): im Mittel 0,81 je Wort (sd 0,89, Maximum 5) gegen 0,43 Proklitika je Wort im WLC (sd 0,54, Maximum 4).',
      en: 'Affix depth in the model (R41 chain, upper bound: the longest chain is taken and the remainder must be a corpus-attested token): 0.81 per word on average (sd 0.89, maximum 5) against 0.43 proclitics per word in the WLC (sd 0.54, maximum 4).',
    },
    en: {
      title: 'Word-length distribution',
      problem: 'Original claim: the word-length distribution is too narrow for free Semitic morphology (rigid concentration on 4–8 EVA characters).',
    },
  },
  {
    id: 'OP2',
    scope: 'manuscript',
    title: 'Buchstaben-Slot-Grammatik',
    severity: 'hoch',
    status: 'offen',
    problem: 'Bestimmte EVA-Glyphen kommen fast nur an bestimmten Stellen im Wort vor (Slot-Grammatik nach Tiltman und Stolfi).',
    findings: [
      {
        de: 'Ein zweites Maß, die Restriktivität eines formalen Slot-Modells, bestätigt die stärkere Bindung.',
        en: 'A second measure, the restrictiveness of a formal slot model, confirms the stronger binding.',
        key: {
          value: {
            de: '2,4–2,5×',
            en: '2.4–2.5×',
          },
          label: {
            de: 'so stark wie in den hebräischen Referenzen Mischna und WLC ist die Bindung auf Wortebene',
            en: 'the word-level binding of the Hebrew references, Mishnah and WLC',
          },
        },
      },
      {
        de: '',
        en: '',
        key: {
          value: {
            de: '49 %',
            en: '49 %',
          },
          label: {
            de: 'der Positionsentropie auf Glyphebene sagt die Glyph-Identität voraus',
            en: 'of the positional entropy at glyph level is predicted by glyph identity',
          },
        },
      },
      {
        de: 'Sie ist nicht überwiegend ein Affix-Phänomen.',
        en: 'It is not mainly an affix effect.',
        key: {
          value: {
            de: '≈ 13 %',
            en: '≈ 13 %',
          },
          label: {
            de: 'geringere Bindung ohne die Affixe der Tabelle des archivierten Lesemodells',
            en: 'less binding once the affixes listed by the archived reading model are stripped',
          },
        },
      },
      {
        de: 'Auf Wurzelebene ist offen, ob sie stärker ist: Die Mutual Information zeigt das 1,86-Fache, die Restriktivität praktisch Gleichstand. Bei kurzen Zeichenketten trennt das zweite Maß nicht mehr.',
        en: 'At root level the result is undecided: mutual information shows 1.86 times the binding, restrictiveness practically none. For short strings the second measure no longer separates.',
      },
      {
        de: 'ch- ist kein Randallograph. Sein nacktes Gegenstück ist seltener als bei anderen Schalenpräfixen, was gegen Schalenstatus spricht; ch- und sh- teilen 57,7 % ihrer Reste.',
        en: 'ch- is no edge allograph. Its bare counterpart is rarer than for other shell prefixes, which argues against shell status; ch- and sh- share 57.7 % of their remainders.',
        bars: {
          caption: {
            de: 'Anteil am Zeilenanfang',
            en: 'Line-initial share',
          },
          unit: '%',
          rows: [
            {
              label: {
                de: 'ch-',
                en: 'ch-',
              },
              value: 3.2,
              digits: 1,
            },
            {
              label: {
                de: 'p-',
                en: 'p-',
              },
              value: 71.3,
              digits: 1,
            },
          ],
        },
      },
    ],
    open: [
      {
        de: 'Welchen Status hat ch-? Die Verteilung allein entscheidet das nicht.',
        en: 'What is the status of ch-? Distribution alone cannot settle it.',
      },
    ],
    en: {
      title: 'Letter slot grammar',
      problem: 'Certain EVA glyphs occur almost only at certain places in the word (slot grammar after Tiltman and Stolfi).',
    },
  },
  {
    id: 'OP3',
    scope: 'manuscript',
    title: 'Entropie-Abweichung',
    severity: 'hoch',
    status: 'offen',
    problem: 'Die Konditionalentropie H2 des Manuskripts (EVA, wortintern, ohne Zeichenzuordnung) liegt mit 2,122 bit unter jedem natürlichsprachigen Vergleichstext.',
    findings: [
      {
        de: 'Hawaiisch kommt am nächsten. H1 und H2 sind nur zusammen mit der Alphabetgröße vergleichbar.',
        en: 'Hawaiian comes closest. H1 and H2 are comparable only together with the alphabet size.',
        bars: {
          caption: {
            de: 'H2 der Vergleichstexte',
            en: 'H2 of the comparison texts',
          },
          unit: 'bit',
          marker: {
            value: 2.122,
            label: {
              de: 'Manuskript',
              en: 'manuscript',
            },
          },
          rows: [
            {
              label: {
                de: 'Hawaiisch',
                en: 'Hawaiian',
              },
              value: 2.573,
              digits: 3,
            },
            {
              label: {
                de: 'Hebräisch (WLC), vokalisiert',
                en: 'Hebrew (WLC), vocalized',
              },
              value: 3.338,
              digits: 3,
            },
            {
              label: {
                de: 'Hebräisch (WLC), unvokalisiert',
                en: 'Hebrew (WLC), unvocalized',
              },
              value: 3.896,
              digits: 3,
            },
          ],
        },
      },
      {
        tests: ['naibbe-hebrew', 'naibbe-genesis'],
        de: 'Das liegt nahe am Manuskript: Der Wert weist also auf keine bestimmte Klartextsprache.',
        en: 'This comes close to the manuscript: the value therefore points to no particular plaintext language.',
        key: {
          value: {
            de: '1,98–2,03 bit',
            en: '1.98–2.03 bit',
          },
          label: {
            de: 'H2 erreicht eine verbose Chiffre (Naibbe) bei Hebräisch, Latein, Italienisch und Deutsch',
            en: 'H2 for a verbose cipher (Naibbe) with Hebrew, Latin, Italian and German',
          },
        },
      },
      {
        de: 'Eine Wortform-Quelle mit wortinternen Einschränkungen reproduziert die Abweichung, ohne sie zu erklären.',
        en: 'A word-shape source with word-internal constraints reproduces the deviation without explaining it.',
      },
    ],
    open: [
      {
        de: 'Wie viel kommt von der Position im Wort, wie viel vom Vorgängerzeichen? Bisher nur im Konsonantenskelett des archivierten Lesemodells gemessen (Archiv, OP17).',
        en: 'How much is due to the position in the word, how much to the preceding character? So far measured only in the consonantal skeleton of the archived reading model (archive, OP17).',
      },
    ],
    en: {
      title: 'Entropy deviation',
      problem: 'The conditional entropy H2 of the manuscript (EVA, word-internal, no character mapping) is 2.122 bit, below every natural-language comparison text.',
    },
  },
  {
    id: 'OP4',
    scope: 'hebrew-model',
    title: 'Fehlende Blindprüfung durch einen Hebraisten',
    severity: 'mittel',
    status: 'ausstehend',
    problem: 'Kein unabhängiger Hebraist hat das System blind geprüft: Keine Fachperson, die es nicht kennt, hat versucht, Voynich-Text damit zu lesen.',
    findings: [
      {
        de: 'Das wäre die stärkste Form der externen Validierung.',
        en: 'That would be the strongest form of external validation.',
      },
      {
        tests: ['blind-coherence'],
        de: 'Davon getrennt ist der Kohärenz-Blindtest (OP15; 30 Passagen, drei projektfremde Bewertende): Er bewertet Glossen übersetzter Passagen gegen Kontrolltexte, nicht die hebräische Lesung selbst.',
        en: 'The coherence blind test (OP15; 30 passages, three raters from outside the project) is separate: it rates glosses of translated passages against control texts, not the Hebrew reading itself.',
      },
      {
        de: 'Bis zur Blindvalidierung ist das System eine Lesehypothese, keine bewiesene Entzifferung. Seine Lesungen unterscheiden sich nach OP15 bisher nicht von denen der Kontrolltexte.',
        en: 'Until blind validation, the system is a reading hypothesis, not a proven decipherment. According to OP15, its readings so far do not differ from those of control texts.',
      },
      {
        de: 'Interne Kohärenz beweist keine externe Gültigkeit.',
        en: 'Internal coherence does not prove external validity.',
      },
    ],
    open: [
      {
        de: 'Kann ein Hebraist, der das System nicht kennt, damit Voynich-Text lesen?',
        en: 'Can a Hebraist who does not know the system read Voynich text with it?',
      },
    ],
    en: {
      title: 'No blind test by an independent Hebraist',
      problem: 'No independent Hebraist has blind-tested the system: no specialist unfamiliar with it has tried to read Voynich text with it.',
    },
  },
  {
    id: 'OP5',
    scope: 'hebrew-model',
    title: 'Fehlende Exklusivitätsmessung des Regelwerks',
    severity: 'hoch',
    status: 'teilweise offen',
    problem: 'Die Exklusivitätsmessung des Regelwerks ist definiert und deterministisch reproduzierbar, aber noch nicht abschlussfähig.',
    findings: [
      {
        de: 'Nach Lesarten-Kollaps liegt die Exklusivitätsquote bei {{CUT_EXCLUSIVITY}} % und der TopGap-Median bei {{CUT_TOPGAP_COLLAPSED}} ({{CUT_READABLE}} analysierbare Tokens).',
        en: 'After reading collapse, the exclusivity rate is {{CUT_EXCLUSIVITY}} % and the median TopGap {{CUT_TOPGAP_COLLAPSED}} ({{CUT_READABLE}} analyzable tokens).',
      },
      {
        de: 'Gleich große Kontrollstichproben: Markov-2 {{CUT_EXCLUSIVITY_MARKOV}} %, Naibbe {{CUT_EXCLUSIVITY_NAIBBE}} %. Solange das Manuskript sie nicht um mindestens 5 Prozentpunkte übertrifft, beschreibt die Exklusivität das Regelwerk und ist kein Beleg für das Lesemodell (OP15).',
        en: 'Equally sized control samples: Markov-2 {{CUT_EXCLUSIVITY_MARKOV}} %, Naibbe {{CUT_EXCLUSIVITY_NAIBBE}} %. As long as the manuscript does not exceed them by at least 5 percentage points, exclusivity describes the rule set and is no evidence for the reading model (OP15).',
      },
      {
        de: 'Die verbleibende Mehrdeutigkeit ist keine breite Streuung, sondern eine Klasse: Präfix gegen Wurzelkonsonant (72 % der echten Fälle), konzentriert auf wenige hochfrequente Funktionsstämme. Am isolierten Token ist sie prinzipiell nicht auflösbar.',
        en: 'The remaining ambiguity is not a broad spread but a single class: prefix vs. root consonant (72 % of the genuine cases), concentrated on a few high-frequency function stems. It cannot in principle be resolved on the isolated token.',
      },
      {
        de: 'Phase 2 formalisiert alle 15 per-Token-tauglichen der 60 Regeln.',
        en: 'Phase 2 formalizes all 15 of the 60 rules that are suitable per token.',
      },
      {
        de: 'Der Lesartengenerator deckt {{CUT_COVERAGE}} % der Stichprobe ab. Die Lücke ist ein Lexikon- und Generatorproblem und zählt nicht als Mehrdeutigkeit.',
        en: 'The interpretation generator covers {{CUT_COVERAGE}} % of the sample. The gap is a lexicon and generator problem and does not count as ambiguity.',
      },
    ],
    open: [
      {
        de: 'Abschluss verlangt eine Exklusivitätsquote von mindestens 80 % bei TopGap-Median über 20 (nach Morphemketten-Kollaps, fester Seed, N mindestens 1000) und eine getrennt ausgewiesene Abdeckungsquote.',
        en: 'Closing requires an exclusivity rate of at least 80 % with a median TopGap above 20 (after morpheme-chain collapse, fixed seed, N at least 1,000) and a separately reported coverage rate.',
      },
      {
        de: 'Die Restklasse braucht einen kontextuellen CUT (Phase 3) auf geordneten Absatzsequenzen.',
        en: 'The remaining class needs a contextual CUT (phase 3) on ordered paragraph sequences.',
      },
      {
        de: 'Offen sind die Abdeckungslücke und die ungeprüften Grenzfälle R44, R46 und R52a.',
        en: 'Open are the coverage gap and the untested borderline cases R44, R46 and R52a.',
      },
    ],
    method: {
      de: 'Release-Lauf, N={{CUT_SAMPLE}}, Seed 42, dieselbe Stichprobe wie im Systemdokument. Funktionsstämme: ol/al, ar/or, aiin, ky, ot. Per-Token-tauglich heißt token-morphologisch: R1, R2, R3, R4, R8, R28, R40, R41, R45, R50, R59, R61, R65, R66, D1-D2. R17 hängt von Zeilenposition und Sprache A/B ab. R30 ist nur durch ein Kompositum belegt, und mechanisches sho-Strippen zerlegte shol/sheol falsch.',
      en: 'Release run, N={{CUT_SAMPLE}}, seed 42, the same sample as in the system document. Function stems: ol/al, ar/or, aiin, ky, ot. Suitable per token means token-morphological: R1, R2, R3, R4, R8, R28, R40, R41, R45, R50, R59, R61, R65, R66, D1-D2. R17 depends on line position and Language A/B. R30 is attested only by a compound, and mechanical sho- stripping would wrongly split shol/sheol.',
    },
    en: {
      title: 'Missing exclusivity measurement of the rule set',
      problem: 'The exclusivity measurement of the rule set is defined and deterministically reproducible, but cannot yet be finalized.',
    },
  },
  {
    id: 'OP12',
    scope: 'hebrew-model',
    title: 'FOLIUM-Textfreiheit: Regel oder Layout-Artefakt?',
    severity: 'niedrig-mittel',
    status: 'offen',
    problem: 'Ist die FOLIUM-Textfreiheit (R60 Korollar 3) bewusste pharmakologische Kodierung oder ein layoutbedingtes Phänomen?',
    findings: [
      {
        de: '25 von 25 Folios zeigen sie, ohne Gegenbeispiel.',
        en: '25 of 25 folios show it, without a counterexample.',
      },
      {
        de: 'Wäre sie ein Artefakt, müssten Blätter in Apex-Position (oben) Text haben. f2v und f5r, von riesigen Rundblättern dominiert, haben trotzdem keinen.',
        en: 'If it were an artifact, leaves in apex position (top) would have to carry text. f2v and f5r, dominated by huge round leaves, nevertheless have none.',
      },
      {
        de: 'Nach theoretischer Reflexion spricht die Evidenz für semantische Intention; R60 Korollar 3 steht auf ★★★★★.',
        en: 'By theoretical reflection, the evidence points to semantic intent; R60 corollary 3 stands at ★★★★★.',
      },
    ],
    open: [
      {
        de: 'Die Grundsatzfrage bleibt offen: Kodierung oder Layout?',
        en: 'The basic question remains open: encoding or layout?',
      },
    ],
    method: {
      de: 'Die 25-Folio-Schwelle wurde mit f32r, f32v, f33v, f34r und f34v überschritten.',
      en: 'The 25-folio threshold was passed with f32r, f32v, f33v, f34r and f34v.',
    },
    en: {
      title: 'FOLIUM text-freeness: rule or layout artifact?',
      problem: 'Is FOLIUM text-freeness (R60 corollary 3) deliberate pharmacological encoding or a purely layout-related phenomenon?',
    },
  },
  {
    id: 'OP13',
    scope: 'hebrew-model',
    title: 'Quire-E-Zoomorphie-Hypothese',
    severity: 'mittel',
    status: 'geprüft/entlastet',
    problem: 'Bleibt die humanoide Wurzel auf f33r ein isolierter Zoomorphie-Beleg in Quire E, oder setzt sich das Muster fort?',
    findings: [
      {
        de: 'Nur f33r (Mandragora officinarum) zeigt unter allen 16 Seiten von Quire E eine figürliche Wurzeldarstellung.',
        en: 'Of all 16 pages of Quire E, only f33r (Mandragora officinarum) shows a figurative root depiction.',
      },
      {
        de: 'Die übrigen 15 Seiten zeigen ausschließlich botanisch-naturalistische Wurzeln ohne Kopf-, Rumpf- oder Gliedmaßenstruktur. „Fingerartige Fortsätze“ (f36v, f37r, f37v) sind bildlich schlanke Wurzelverzweigungen.',
        en: 'The other 15 pages show only botanical, naturalistic roots without head, torso or limb structure. The “finger-like processes” (f36v, f37r, f37v) are slender root branches in the image.',
      },
      {
        de: 'f34v wurde zunächst als zoomorphe Bryonia gedeutet; der f34r-Audit zeigt eine fibrös-knollige Wurzel ohne zoomorphe Ausformung und eine Umbellifere (Seseli libanotis).',
        en: 'f34v was first read as a zoomorphic Bryonia; the f34r audit shows a fibrous, tuberous root without zoomorphic shaping and an umbellifer (Seseli libanotis).',
      },
      {
        de: 'R60 Korollar 2 (ikonographische Toxizitäts-Warnung) bleibt auf den Mandragora-Einzelbeleg beschränkt und wird nicht auf Quire E erweitert.',
        en: 'R60 corollary 2 (iconographic toxicity warning) stays limited to the single mandrake case and is not extended to Quire E.',
      },
    ],
    method: {
      de: 'Geprüft: bE1–bE4, f33r/v bis f40r/v.',
      en: 'Reviewed: bE1–bE4, f33r/v to f40r/v.',
    },
    en: {
      title: 'Quire E zoomorphism hypothesis',
      problem: 'Does the humanoid root on f33r remain an isolated zoomorphic case in Quire E, or does the pattern continue?',
    },
  },
  {
    id: 'OP14',
    scope: 'hebrew-model',
    title: 'Divergierende Präfix-Inventare zwischen Regelwerk, Grammatiktabelle und Segmentierer',
    severity: 'mittel',
    status: 'geprüft/entlastet',
    problem: 'Regelwerk (R41), Grammatiktabelle und Segmentierer definierten unterschiedliche Präfix-Inventare.',
    findings: [
      {
        de: 'Behoben auf App-Seite: Eine handgepflegte Präfixliste speist Segmentierung, R41-Prüfung und Grammatiktabelle; beide Prüfpfade der App leiten ihr Inventar aus ihr ab.',
        en: 'Fixed on the app side: one hand-maintained prefix list feeds the segmentation, the R41 check and the grammar table; both check paths of the app derive their inventory from it.',
      },
      {
        de: 'k- ist eigenständig segmentierbar, aber lexikalisch eingeschränkt: nur vor etabliertem Rest oder Currier-Galgen. op-/of- gilt als Einheit; qok-/qod- lösen sich als qo- + k-/d- auf.',
        en: 'k- is segmentable on its own but lexically guarded: only before an established remainder or a Currier gallows. op-/of- counts as a unit; qok-/qod- resolve as qo- + k-/d-.',
      },
      {
        de: 'p- bleibt eine eigene Frage (OP-A), klar getrennt von op-/of-.',
        en: 'p- remains a separate question (OP-A), clearly separated from op-/of-.',
      },
      {
        de: 'op-/of- ist korpusweit verteilt (343 Belege auf 125 Folios, Schwerpunkt Rezeptteil f103–f116), nicht auf Quire H beschränkt.',
        en: 'op-/of- is spread across the corpus (343 attestations on 125 folios, concentrated in the recipe section f103–f116), not limited to Quire H.',
      },
      {
        de: 'l- und k- sind sequentielle, keine gemeinsamen Slots (l- vor k- 127:2, qo- vor k- 310:0; k- und t- nie gestapelt).',
        en: 'l- and k- are sequential, not shared slots (l- before k- 127:2, qo- before k- 310:0; k- and t- never stacked).',
      },
      {
        de: 'op-/of- ist der äußerste Wrapper und kein Randallograph (Positionsbindung 11,4 % gegen blankes p- 70,9 %).',
        en: 'op-/of- is the outermost wrapper and no edge allograph (positional binding 11.4 % vs. 70.9 % for bare p-).',
      },
    ],
    method: {
      de: 'Abweichungen vor der Korrektur: k- wurde nie als Präfix gelesen (1.145–1.352 wortinitiale Belege je Transkriptor), op-/of- zerlegt oder übersehen, p-, y-, t- als R41-Schalen gezählt; für ytoldy, otochor und oqotar urteilten die Prüfpfade gegensätzlich. Beispiel zur k-Einschränkung: lkeedy 39×, leedy 0×, lcheedy 9×.',
      en: 'Divergences before the fix: k- was never read as a prefix (1,145–1,352 word-initial attestations, depending on the transcriber), op-/of- was split or missed, p-, y-, t- counted as R41 shells; the check paths gave opposite verdicts for ytoldy, otochor and oqotar. Example for the k- guard: lkeedy 39×, leedy 0×, lcheedy 9×.',
    },
    en: {
      title: 'Diverging prefix inventories between rule set, grammar table and segmenter',
      problem: 'The rule set (R41), the grammar table and the segmenter defined different prefix inventories.',
    },
  },
  {
    id: 'OP-A',
    scope: 'manuscript',
    title: 'Randglyphen-Affinität (Zeilenposition)',
    severity: 'niedrig-mittel',
    status: 'offen',
    problem: 'Manche Glyphen hängen an der Zeilenposition statt am Wort: 70,5 % der Tokens auf -m stehen am Zeilenende, 71,0 % der Tokens mit p- am Zeilenanfang.',
    findings: [
      {
        de: 'Der Anteil am Zeilenanfang trennt Randvarianten von Präfixen.',
        en: 'The line-initial share separates edge variants from prefixes.',
        bars: {
          caption: {
            de: 'Anteil am Zeilenanfang',
            en: 'Line-initial share',
          },
          unit: '%',
          marker: {
            value: 14.8,
            label: {
              de: 'Grundwert 14,8 %',
              en: 'baseline 14.8 %',
            },
          },
          rows: [
            {
              label: {
                de: 'p',
                en: 'p',
              },
              value: 71.0,
              digits: 1,
            },
            {
              label: {
                de: 't',
                en: 't',
              },
              value: 41.7,
              digits: 1,
            },
            {
              label: {
                de: 'y',
                en: 'y',
              },
              value: 38.7,
              digits: 1,
            },
            {
              label: {
                de: 'f',
                en: 'f',
              },
              value: 31.0,
              digits: 1,
            },
            {
              label: {
                de: 'o',
                en: 'o',
              },
              value: 15.1,
              digits: 1,
            },
            {
              label: {
                de: 'l',
                en: 'l',
              },
              value: 6.7,
              digits: 1,
            },
          ],
        },
      },
      {
        de: 'Formen mit Randpräfix stehen oft fast nur am Zeilenanfang, ihr Stamm dagegen randneutral.',
        en: 'Forms with an edge prefix often sit almost only at line start, while their stem is edge-neutral.',
        key: {
          value: {
            de: '{{EDGE_MERGE_CANDIDATES}}',
            en: '{{EDGE_MERGE_CANDIDATES}}',
          },
          label: {
            de: 'Formen sind derzeit Kandidaten für die Zusammenführung; markiert, nichts gelöscht',
            en: 'forms are currently candidates for merging; they are flagged, nothing is deleted',
          },
        },
      },
      {
        de: 'Die Kontrolle ist positionsunabhängig; sie zeigt nur, dass die Bindung nicht aus der Glyphenstatistik folgt.',
        en: 'The control has no position dependence; it only shows that the binding does not follow from the glyph statistics.',
        key: {
          value: {
            de: '54 · 0–2',
            en: '54 · 0–2',
          },
          label: {
            de: 'geänderte Formen durch die optionale Normalisierung, Manuskript · Markov-2-Text mit gleicher Zeilenstruktur (1,89 % der Tokens · höchstens 0,04 %)',
            en: 'forms changed by the optional normalization, manuscript · Markov-2 text with the same line structure (1.89 % of tokens · at most 0.04 %)',
          },
        },
      },
      {
        tests: ['edge-generator', 'scribal-lines'],
        de: 'Die Hapax-Häufung am Rand allein belegt keine Randvarianten: Handschriftliche Prosa hat an Zeilenrändern eine ähnliche. Eine Randglyphen-Schicht im Generator trifft sie nur teilweise.',
        en: 'The hapax pile-up at edges alone is no evidence for edge variants: handwritten prose shows a similar one at line edges. An edge-glyph layer in a generator hits it only in part.',
      },
      {
        de: 'Arbeitshypothese: Galgen am Anfang, End-m und y- bilden eine Schreibschicht ohne eigenen Inhalt. Jedes Modell muss sie normalisieren, bevor es Wörter zerlegt.',
        en: 'Working hypothesis: initial gallows, final m and the y- prefix form a spelling layer without content of its own. Every model has to normalize them before splitting words.',
      },
    ],
    open: [
      {
        de: 'Die Randprüfung wendet die Normalisierung noch nicht an.',
        en: 'The edge check does not apply the normalization yet.',
      },
      {
        de: 'Für das End-m ist keine Zielform festgelegt.',
        en: 'No target form is defined for final -m.',
      },
    ],
    method: {
      de: 'H-Layer, 37.097 Tokens in 5.489 Zeilen; Labels, Randnotizen und Zeilen mit einem Token zählen nicht, weil sie immer am Rand stehen. y- als erste Glyphe: Anteil 0,141 an Position 1, 0,030 an Position 2, 0,038 in der Mitte. Von den Formen mit p- oder f-, die gegen das Präfix-Stapelmuster verstoßen, stehen 116 von 135 Belegen am Zeilenanfang (85,9 %); 58 von 104 Typen mit p- haben ein belegtes Gegenstück ohne p-, meist viel häufiger. Normalisiert (normalize=true an /api/segmentation) werden Formen mit über 60 % Zeilenanfang, die aus kurzem Präfix und belegtem randneutralem Stamm bestehen: y- 16, d- 12, t- 6, s- 6, p- 5. Die Randprüfung zählt den Mehrheitskonsens, ihre Anteile weichen daher leicht ab.',
      en: 'H layer, 37,097 tokens in 5,489 lines; labels, margin text and single-token lines are left out, since they are always at an edge. y- as first glyph: share 0.141 at position 1, 0.030 at position 2, 0.038 mid-line. Of the p- or f- forms that break the prefix stacking pattern, 116 of 135 occurrences are line-initial (85.9 %); 58 of 104 p- types have an attested counterpart without p-, usually far more frequent. The normalization (normalize=true on /api/segmentation) takes forms with over 60 % line-initial share that consist of a short prefix and an attested, edge-neutral stem: y- 16, d- 12, t- 6, s- 6, p- 5. The edge check counts the majority consensus, so its shares differ slightly.',
    },
    en: {
      title: 'Edge-glyph affinity (line position)',
      problem: 'Some glyphs are tied to the line position rather than the word: 70.5 % of -m tokens are line-final, 71.0 % of p- tokens line-initial.',
    },
  },
  {
    id: 'OP-B',
    scope: 'hebrew-model',
    title: 'Nachbar-Selbstähnlichkeit (1-Edit-Content-Nachbarn)',
    severity: 'niedrig-mittel',
    status: 'geprüft/entlastet',
    problem: 'Inhaltswörter mit einem Zeichen Unterschied (1-Edit) stehen auffällig oft benachbart: 1,86 %, das 3,20-Fache der Content-Baseline (0,58 %). Zitiert sich ein Generator selbst?',
    findings: [
      {
        de: 'Ein Satelliten-Test widerlegt das Selbstzitat: Seltene Beinahe-Zwillinge sind nicht an ihren Hub gebunden (Adjazenz-Bindung seltener Tokens 1,1 %, häufiger 5,9 %).',
        en: 'A satellite test refutes self-citation: rare near-twins are not bound to their hub (adjacency binding of rare tokens 1.1 %, of frequent ones 5.9 %).',
      },
      {
        de: 'Nur 3 % der seltenen Mehrfach-Tokens sind zu mindestens 50 % gebunden (Shuffle-Baseline 1 %), keines vollständig.',
        en: 'Only 3 % of the rare multi-occurrence tokens are at least 50 % bound (shuffle baseline 1 %), none fully.',
      },
      {
        de: 'Die Ähnlichkeit ist morphologische Adjazenz (Proklitika-Ketten wie shol → dshol) und Wurzelecho. Für nicht positionsgebundene Paare ist das sprachtypisch.',
        en: 'The similarity is morphological adjacency (proclitic chains such as shol → dshol) and root echo. For pairs without positional confinement this is typical of language.',
      },
      {
        de: 'Das gilt nicht für initial gebundene Proklitikon-Formen (etwa ychor, dshol, qotchor): Sie sind Randallograph-Kandidaten (OP-A), keine frei kombinierenden Morpheme.',
        en: 'This does not hold for initially confined proclitic forms (such as ychor, dshol, qotchor): they are edge-allograph candidates (OP-A), not freely combining morphemes.',
      },
      {
        de: 'Nur 26 % der Paare lösen sich in zwei distinkte Lesarten auf, darunter Ein-Galgen-Tausch wie kshy/kchy. Dieser Rest geht als Kontrollmetrik an OP5.',
        en: 'Only 26 % of the pairs resolve into two distinct readings, including single-gallows swaps such as kshy/kchy. This remainder passes to OP5 as a control metric.',
      },
    ],
    method: {
      de: '597 betroffene Content×Content-Paare ohne die 20 häufigsten Formeltokens. Lexikon-Klassifikation: a_DISTINCT 17,8 %, a_DERIVED 8,2 %, b_VARIANT 1,3 %, b_UNLEX 72,7 %. Weitere Paare: okay/oky, choty/chotey, chody/schody, chor/cthor, dol/dolo.',
      en: '597 affected content×content pairs, excluding the top 20 formula tokens. Lexicon classification: a_DISTINCT 17.8 %, a_DERIVED 8.2 %, b_VARIANT 1.3 %, b_UNLEX 72.7 %. Further pairs: okay/oky, choty/chotey, chody/schody, chor/cthor, dol/dolo.',
    },
    en: {
      title: 'Neighbor self-similarity (1-edit content neighbors)',
      problem: 'Content words one edit apart are neighbours conspicuously often: 1.86 %, 3.20 times the content baseline (0.58 %). Is a generator citing itself?',
    },
  },
  {
    id: 'OP15',
    scope: 'hebrew-model',
    title: 'Lesungen nicht von Kontrollen unterscheidbar',
    severity: 'hoch',
    status: 'geprüft/belastet',
    problem: 'Die Lesepipeline (Lexikon, CUT-Zerlegung, Wort-für-Wort-Glossen) liest sinnfreie Kontrolltexte fast genauso gut wie das Manuskript.',
    findings: [
      {
        tests: ['method-step1'],
        de: 'Sichere CUT-Lesungen: Manuskript 53,4 %, Markov-2 aus Voynich-Glyphen 52,5 %, lateinischer Naibbe-Chiffretext 47,8 %. Lexikontreffer: 59,0 %, 57,7 % und 50,7 %.',
        en: 'Confident CUT readings: manuscript 53.4 %, Markov-2 from Voynich glyphs 52.5 %, Latin Naibbe ciphertext 47.8 %. Lexicon hits: 59.0 %, 57.7 % and 50.7 %.',
      },
      {
        de: 'Bei Markov-2 überlappen die Konfidenzintervalle, Naibbe erreicht 86 bis 90 % des Manuskriptwerts.',
        en: 'For Markov-2 the confidence intervals overlap; Naibbe reaches 86 to 90 % of the manuscript value.',
      },
      {
        tests: ['blind-coherence'],
        de: 'Blindtest (30 Passagen, drei Bewertende, vorab festgelegte Regel): Übersetzte Voynich-Passagen wirken nicht zusammenhängender als übersetzter Markov-Text (Mittel 2,20 gegenüber 2,30; p = 0,68).',
        en: 'Blind test (30 passages, three raters, rule fixed in advance): translated Voynich passages do not read as more coherent than translated Markov text (mean 2.20 vs. 2.30; p = 0.68).',
      },
      {
        de: 'Die Pipeline misst Ähnlichkeit zur Voynich-Wortoberfläche, nicht Bedeutung. Wort- und Satzlesungen sind kein Beleg für das hebräische Lesemodell, solange sie die Kontrollen nicht klar übertreffen.',
        en: 'The pipeline measures similarity to the Voynich word surface, not meaning. Word and sentence readings are no evidence for the Hebrew reading model as long as they do not clearly beat the controls.',
      },
    ],
    open: [
      {
        de: 'Ungetestet: zurückgehaltene Folios und Kontrolltexte mit eingefrorenem Schlüssel dekodieren und die Ausgaben mit einem Sprachmodell der Zielsprache bewerten statt mit wenigen Menschen.',
        en: 'Untested: decoding held-back folios and control texts with a frozen key and rating the outputs with a language model of the target language instead of a few human raters.',
      },
    ],
    en: {
      title: 'Readings not distinguishable from controls',
      problem: 'The reading pipeline (lexicon, CUT decomposition, word-by-word glosses) reads meaningless control texts almost as well as the manuscript.',
    },
  },
  {
    id: 'OP16',
    scope: 'manuscript',
    title: 'Hapax-Anteil und Zipf α von keinem Modell erklärt',
    severity: 'hoch',
    status: 'offen',
    problem: 'Das Manuskript hat einen Hapax-Anteil von 0,669 und ein Zipf α von 1,011 (34.000-Token-Stichproben). Kein Modell des Vergleichs erreicht beide Werte.',
    findings: [
      {
        de: 'Der Hapax-Anteil ist echt.',
        en: 'The hapax share is genuine.',
        key: {
          value: {
            de: '≈ 0,05',
            en: '≈ 0.05',
          },
          label: {
            de: 'des Hapax-Anteils erklärt Transkriptionsrauschen höchstens',
            en: 'of the hapax share at most is explained by transcription noise',
          },
        },
      },
      {
        de: 'Verbose Chiffren verfehlen beide Werte, der Pseudowort-Generator trifft nur den Hapax-Anteil.',
        en: 'Verbose ciphers miss both values; the pseudoword generator matches only the hapax share.',
      },
      {
        tests: ['equal-size'],
        de: 'Drei von 13 natürlichen Texten kommen beiden Werten nahe.',
        en: 'Three of 13 natural texts come close on both values.',
        key: {
          value: {
            de: '+0,03',
            en: '+0.03',
          },
          label: {
            de: 'Hapax-Anteil des Manuskripts über allen 13 natürlichen Texten (Rauschgrenze 0,05)',
            en: 'manuscript hapax share above all 13 natural texts (noise bound 0.05)',
          },
        },
      },
      {
        tests: ['mechanism-test'],
        de: 'Drei Mechanismen ohne Klartext verfehlen die Schranke; eine auf Sprache A trainierte Markov-2-Kette trifft schon beide Werte von Sprache B.',
        en: 'Three mechanisms without plaintext miss the bound; a Markov-2 chain trained on Language A already hits both values of Language B.',
      },
      {
        de: 'Hapaxe häufen sich in Labels und an Absatzanfängen, in der Form häufigen Wörtern nicht ferner als in Markov-2-Text. Das passt zu Namen, beweist sie nicht.',
        en: 'Hapaxes cluster in labels and at paragraph starts, in form no farther from frequent words than in Markov-2 text. This fits names without proving them.',
      },
      {
        tests: ['head-removal'],
        de: 'Weder Absatzanfänge noch Zeilenränder erklären den Überschuss: Die Zeilenmitte bleibt über allen natürlichen Texten (nicht vorregistriert).',
        en: 'Neither paragraph starts nor line edges explain the excess: mid-line text stays above every natural text (not pre-registered).',
        key: {
          value: {
            de: '0,3 %',
            en: '0.3 %',
          },
          label: {
            de: 'der Lücke schließen sich ohne die Absatzanfänge',
            en: 'of the gap closes when paragraph starts are removed',
          },
        },
      },
      {
        tests: ['replication-intervals', 'scribal-lines'],
        de: 'Die Häufung an Absatz- und Zeilenrändern (nachträglich gefunden, dann mit Intervallen belegt) hat an Zeilenrändern auch handschriftliche Prosa, am Anfang nur knapp. Absatzanfänge sind dort ungeprüft.',
        en: 'Hapaxes pile up at paragraph and line edges (found post hoc, then backed by intervals). Handwritten prose does so at line edges too, narrowly at line start; paragraph starts untested.',
      },
      {
        tests: ['syllable-code'],
        de: 'Ein Silbenkode mit einem Wort je Silbe bleibt bei allen 33 Texten in allen fünf Teilen unter dem Hapax-Anteil.',
        en: 'A syllable code with one word per syllable stays below the hapax share in all five parts, for all 33 texts.',
      },
    ],
    open: [
      {
        de: 'Was erzeugt den Überschuss an Einmalwörtern?',
        en: 'What produces the excess of one-off words?',
      },
      {
        de: 'Sind die gehäuften Hapaxe Namen?',
        en: 'Are the clustered hapaxes names?',
      },
      {
        de: 'Homophone oder zustandsbehaftete Silbenkodes sind ungeprüft.',
        en: 'Homophonic or stateful syllable codes are untested.',
      },
    ],
    method: {
      de: 'Transkriptionsprüfung, sichere Tokens im Absatztext: je Transkriptor-Layer 0,67 bis 0,69 (H 0,676, F 0,666, C 0,684; U 0,712 bei nur 7.200 Tokens), Konsens 0,634 (mit Labels 0,639). Bei 10.000 Tokens (20 Zufallsstichproben, Seed 42) liegen H, F und C bei 0,688 bis 0,693, der Konsens bei 0,656; Sprache A liegt 0,015 bis 0,018 über Sprache B (Stichproben-Standardabweichung 0,002 bis 0,007). Ohne Einmalwörter, die kein zweiter Layer bestätigt, liegt H zwischen 0,617 (äußerste Untergrenze) und 0,628 (Modellschätzung).',
      en: 'Transcription check, certain tokens in paragraph text: 0.67 to 0.69 per transcriber layer (H 0.676, F 0.666, C 0.684; U 0.712 at only 7,200 tokens), consensus 0.634 (0.639 with labels). At 10,000 tokens (20 random samples, seed 42) H, F and C lie at 0.688 to 0.693, the consensus at 0.656; Language A is 0.015 to 0.018 above Language B (sample standard deviation 0.002 to 0.007). Without one-off words that no second layer confirms, H lies between 0.617 (lower bound) and 0.628 (model estimate).',
    },
    en: {
      title: 'Hapax share and Zipf α explained by no model',
      problem: 'The manuscript has a hapax share of 0.669 and a Zipf α of 1.011 (34,000-token samples). No model of the comparison reaches both.',
    },
  },
  {
    id: 'OP17',
    scope: 'hebrew-model',
    title: 'Zeichenzuordnung erklärt Entropie und Positionsbindung nicht',
    severity: 'hoch',
    status: 'geprüft/belastet',
    problem: 'Die Zeichenzuordnung des Modells erklärt Entropie und Positionsbindung des Manuskripts nicht.',
    findings: [
      {
        tests: ['encoding'],
        de: 'Hebräisch und Aramäisch, damit in EVA übertragen, erreichen H2 2,87–3,46 bit (Manuskript 2,12) und Positionsbindung 0,19–0,41 (0,70), über 22 Tabellenvarianten.',
        en: 'Hebrew and Aramaic, transferred into EVA with it, reach H2 2.87–3.46 bit (manuscript 2.12) and positional binding 0.19–0.41 (0.70), across 22 table variants.',
      },
      {
        de: 'Die Zuordnung ist unvollständig und nicht umkehrbar: ז, צ und Vokalzeichen fehlen, strikt kodierbar waren 47 von 434 Lexikoneinträgen (28.10.2026; heute {{LEXIKON_ALL}} Einträge). Die Lesungen haben keine hebräische Buchstabenverteilung; ב, ג, ז, צ kommen im Lexikon nie vor.',
        en: 'It is incomplete and irreversible: ז, צ and vowel signs are missing; only 47 of 434 lexicon entries encoded strictly (2026-10-28; now {{LEXIKON_ALL}} entries). Readings lack a Hebrew letter distribution; ב, ג, ז, צ never occur in the lexicon.',
      },
      {
        de: 'Rückwärts gelesen erben die Lesungen die Voynich-Struktur: H2 2,25 gegen 3,06–3,22 bei echtem Hebräisch mit gleich kleinem Wortschatz.',
        en: 'Read backwards, the readings inherit the Voynich structure: H2 2.25 vs. 3.06–3.22 for real Hebrew with an equally small vocabulary.',
      },
      {
        tests: ['naibbe-hebrew'],
        de: 'Eine verbose Chiffre trifft die Voynich-Werte mit hebräischem so gut wie mit lateinischem Klartext: Die Entropie schließt Hebräisch nicht aus, die Zuordnung erklärt sie nicht.',
        en: 'A verbose cipher fits as well with Hebrew plaintext as with Latin: entropy does not rule out Hebrew, but the mapping does not explain it.',
      },
      {
        tests: ['reversible-code'],
        de: 'Vollständiger, umkehrbarer Kode (vorregistriert, ein Lauf): H2 2,86 bit, Positionsbindung 0,31, Wortlänge 8,2, Zipf α 0,86; bei fünf von sechs Kennzahlen schlechter als Naibbe.',
        en: 'Complete, reversible code (pre-registered, one run): H2 2.86 bit, positional binding 0.31, word length 8.2, Zipf α 0.86; worse than Naibbe on five of six statistics.',
      },
      {
        tests: ['reversible-code-2'],
        de: 'Mit Modellpräfixen und -aiin (nach dem ersten Ergebnis entworfen, vorregistriert): H2 2,95 bit, Positionsbindung 0,30, Wortlänge 8,0; ebenso fünf von sechs.',
        en: 'With the model’s prefixes and -aiin (designed after the first result, pre-registered): H2 2.95 bit, positional binding 0.30, word length 8.0; again five of six.',
      },
      {
        de: 'Im Konsonantenskelett des Modells beträgt der H2-Abstand zum WLC 1,46 bit (1,3 bis 1,6 je Konvention). Er liegt im Wurzelmaterial und ist sequentiell, nicht positional; das Slot-System trägt ihn nach dieser Messung nicht.',
        en: 'In the consonantal skeleton, H2 is 1.46 bit below the WLC (1.3–1.6 by convention). The gap is sequential, not positional, and lies in root material; this does not trace it to the slot system.',
      },
    ],
    open: [
      {
        de: 'Ändert ein nicht wortweises Verfahren das? Jedes wäre ein neuer, neu einzufrierender Test.',
        en: 'Would a non-word-wise procedure change this? Each needs a newly frozen test.',
      },
    ],
    method: {
      de: 'H-Layer 32.646 Tokens aus 202 Folios, WLC 301.837 Tokens aus 39 Büchern, als Referenzsprache, nicht als Annahme. Skelett: Zeichenfolge ohne Vokalzeichen, Voynich nach der Mappingtabelle. H2 2,276 bit (95 %: 2,240–2,310) gegen 3,739 (3,701–3,766), Wortlänge 3,86 gegen 3,92. Inventar, Wiederholungen und Compound-Einheiten erklären rund 0,2 bit. Position senkt die Entropie um 0,32 bit (H1 3,307, H_pos 2,983), das Vorgängerzeichen um 1,03; Hebräisch: 0,12 und 0,32. Ohne Affixe: Wurzel-H2 2,000, Abstand 1,64. Sprache-A-Ankerfolios 2,303, übrige 2,227.',
      en: 'H layer 32,646 tokens from 202 folios, WLC 301,837 tokens from 39 books, as a reference language, not an assumption. Skeleton: character sequence without vowel signs, Voynich after the mapping table. H2 2.276 bit (95 %: 2.240–2.310) vs. 3.739 (3.701–3.766), word length 3.86 vs. 3.92. Inventory, repetition and compound units explain about 0.2 bit. Position lowers the entropy by 0.32 bit (H1 3.307, H_pos 2.983), the preceding character by 1.03; Hebrew: 0.12 and 0.32. Without affixes: root H2 2.000, gap 1.64. Language A anchor folios 2.303, others 2.227.',
    },
    en: {
      title: 'Character mapping explains neither entropy nor positional binding',
      problem: 'The model’s mapping explains neither the manuscript’s entropy nor its positional binding.',
    },
  },
  {
    id: 'OP18',
    scope: 'manuscript',
    title: 'Wortfolge innerhalb der Zeile',
    severity: 'hoch',
    status: 'offen',
    problem: 'Gleiche Wörter häufen sich örtlich, und benachbarte Wörter einer Zeile hängen voneinander ab. Kein getestetes Modell erzeugt beides vollständig.',
    findings: [
      {
        tests: ['word-codebook', 'page-repetition'],
        de: 'Natürlicher Text erreicht Seitenwortschatz, Nähe und Zeilenhäufung (diese v. a. durch formelhaftes Hebräisch, nachträglich), fortlaufender Text aber nie die direkten Wiederholungen; ein Kapitel je Seite: gemischt.',
        en: 'Natural text reaches page vocabulary, nearness and line clustering (last mainly via formulaic Hebrew, post hoc); no continuous text reaches immediate repeats; chapter-per-page: mixed.',
      },
      {
        tests: ['scribal-lines', 'local-repetition'],
        de: 'Die Häufung ist örtlich (Folio, Abschnitt), nicht zeilengebunden (teils nachträglich).',
        en: 'The clustering is local (folio, section), not line-bound (partly post hoc).',
      },
      {
        tests: ['copy-mechanism', 'slot-dependency'],
        de: 'Abhängigkeit läuft vom Wortende zum nächsten Wortanfang; 55 bis 62 % der Wortfolge-Information überstehen Zeilenmischen.',
        en: 'Dependence runs from word end to next start; 55 to 62 % of word-order information survives line shuffling.',
      },
      {
        tests: ['section-replication', 'replication-intervals'],
        de: 'Wiederholungen und Wortfolge gelten in Sprache A, B, Hand 1 und 2; y → q folgt dem Abschnitt.',
        en: 'Repeats and word order hold in Language A, B, hands 1 and 2; y → q follows the section.',
      },
      {
        tests: ['replication-contrasts'],
        de: 'Hinweis: A und Hand 1 behalten einen knapp belegten Wiederholungsrest jenseits des Zeilenwortvorrats (nachträglich entworfen, dieselben Daten).',
        en: 'Hint: A and hand 1 keep a narrowly backed repeat remainder beyond line vocabulary (designed afterwards, same data).',
      },
      {
        tests: ['word-codebook', 'copy-mechanism'],
        de: 'Ausgeschlossen: ein eins-zu-eins-Wortkodebuch, Echo und lokale Kopie.',
        en: 'Ruled out: a one-to-one word codebook, echo and local copy.',
      },
      {
        tests: ['line-order-model', 'section-generator', 'local-repetition'],
        de: 'Zeilenwortvorrat-Modell, Manuskript-Generator und geometrische Kopie lassen viel Wortfolge unerklärt.',
        en: 'A line-vocabulary model, manuscript-trained generator and geometric copy leave much word order unexplained.',
      },
      {
        tests: ['page-repetition', 'syllable-code'],
        de: 'Veröffentlichtes Naibbe und ein Ein-Wort-je-Silbe-Kode verfehlen direkte Wiederholungen (Silben: vier von fünf Teilen); nicht alle Chiffren.',
        en: 'Published Naibbe and a one-word-per-syllable code miss immediate repeats (syllables: four of five parts); not all ciphers.',
      },
      {
        de: 'Arbeitshypothese: Ein Modell braucht beide Anteile und y-→-q-Kopplung je Abschnitt, nicht Sprache oder Hand.',
        en: 'Working hypothesis: a model needs both parts and section-level y → q coupling, not language or hand.',
      },
      {
        de: 'Grenzen: ein Textstrom; Nachträgliches nicht eingefroren, ohne Mehrfachvergleichskorrektur.',
        en: 'Limits: one text stream; post-hoc analyses unfrozen, uncorrected for multiple comparisons.',
      },
    ],
    open: [
      {
        de: 'Was erklärt die übrige Wortfolge: ein Subwort-Kode (mehrere Formen, länger gehaltene Tabellen), ein besser angepasstes Modell oder eine Schreibregel?',
        en: 'What explains the remaining word order: a sub-word code (several forms, longer-held tables), a better-fitted model or a scribal rule?',
      },
      {
        de: 'Woraus entstehen Folio-Wortschatz und Nahüberschuss?',
        en: 'What produces folio vocabulary and the short-range excess?',
      },
      {
        de: 'Ist schwächere Kopplung in A ein kleiner Sprachunterschied? Bei 3.400 Tokens je Gruppe nicht ausgeschlossen.',
        en: 'Is A’s weaker coupling a small language difference? Not excluded at 3,400 tokens per group.',
      },
    ],
    en: {
      title: 'Word order within the line',
      problem: 'Identical words cluster locally; neighbouring words in a line depend on each other. No tested model produces both in full.',
    },
  },
];

/** Findings about the manuscript that any model has to explain. */
export const MANUSCRIPT_PROBLEMS = OPEN_PROBLEMS.filter((p) => p.scope !== 'hebrew-model');

/** Problems of the archived Hebrew reading model. */
export const ARCHIVED_PROBLEMS = OPEN_PROBLEMS.filter((p) => p.scope === 'hebrew-model');

/**
 * Title and problem in the requested locale (findings, open questions and method
 * are resolved by resolveOpenProblem in #lib).
 * @param {OpenProblem} p
 * @param {'en'|'de'} locale
 * @returns {OpenProblem}
 */
export function localizedProblem(p, locale) {
  return locale === 'en' && p.en ? { ...p, ...p.en } : p;
}
