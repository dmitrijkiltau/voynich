/**
 * Open problems. German top-level fields are the source text; `en` holds the
 * English translation of `title`, `problem` and `hypothesis` and is kept in
 * step by hand (entries without it fall back to German).
 *
 * Two shapes. Manuscript entries have a short `problem`, `findings`, `open`
 * questions and an optional `method` (each carrying both locales). Archived
 * entries have `problem` and `hypothesis`. The audit importer
 * (scripts/import-audit.js) replaces or adds one finding at a time; on an
 * archived entry an UPDATE rewrites every matching field line, so it also puts
 * the new German text into `en` until it is translated again.
 *
 * @typedef {Object} OpenProblemText
 * @property {string} title
 * @property {string} problem
 * @property {string} [hypothesis]
 *
 * @typedef {{ de: string, en: string }} LocalizedText
 *
 * @typedef {LocalizedText & { tests?: string[] }} OpenProblemFinding - `tests` are TEST_REGISTER ids
 *
 * `scope` splits the list: 'manuscript' entries are findings about the
 * manuscript that any model has to explain (validation page, homepage teaser);
 * 'hebrew-model' entries belong to the archived Hebrew reading model (archive
 * page). Entries without a scope (new importer entries) count as 'manuscript'.
 *
 * @typedef {'manuscript'|'hebrew-model'} OpenProblemScope
 * @typedef {OpenProblemText & { id: string, scope?: OpenProblemScope, severity: string, status: string, findings?: OpenProblemFinding[], open?: LocalizedText[], method?: LocalizedText, en?: OpenProblemText }} OpenProblem
 *
 * @typedef {OpenProblemText & { id: string, scope?: OpenProblemScope, severity: string, status: string, findings?: { text: string, tests: string[] }[], open?: string[], method?: string }} ResolvedOpenProblem - one locale
 */

/** @type {OpenProblem[]} */
export const OPEN_PROBLEMS = [
  {
    id: 'OP1',
    scope: 'hebrew-model',
    title: 'Wortlängenverteilung',
    severity: 'hoch',
    problem: 'Ursprüngliche These: Die Wortlängenverteilung sei zu schmal für freie semitische Morphologie (rigide Konzentration auf 4–8 EVA-Zeichen). Skaleninvariant gegen echte semitische Referenzen (Mischna, WLC) geprüft: Der Voynich-Variationskoeffizient (0,347) liegt im Bereich der Referenzen (0,326–0,363), nicht enger. Das genannte 4–8-Fenster fasst weniger Tokens (79,69 %) als jedes gleich breite Fenster in den semitischen Referenzen. Affigierungstiefe im Modell (R41-Kette, Obergrenze: maximal gegriffene Kette, der Rest muss ein korpusbelegtes Token sein): im Mittel 0,81 je Wort (sd 0,89, Maximum 5, Verteilung 0 bis 5: 18.010 / 8.840 / 9.542 / 606 / 49 / 2) gegen 0,43 Proklitika je Wort im WLC (sd 0,54, Maximum 4, Verteilung 0 bis 4: 168.457 / 110.388 / 5.732 / 57 / 1). Kennzahlen der Längenverteilung und Methode: siehe Wortlängen-Validierung.',
    hypothesis: 'Erklärungsansätze (a) Abbreviatursystem und (b) registerbedingt reduzierte Formen entfallen, da keine Enge zu erklären ist. (c) Feste Slot-Grammatik bleibt als Beschreibung der Morphemstruktur bestehen, wird von der Längenverteilung aber weder gestützt noch gefordert. Zwei Restbefunde bleiben offen, sind aber nicht Teil von OP1: Voynich-Wörter sind im Konsonantenskelett ~13 % kürzer als mischnische, und 3,64 % der Tokens sind einbuchstabig (Frage der Wortabtrennung, nicht der Längenverteilung).',
    status: 'geprüft/entlastet',
    en: {
      title: 'Word-length distribution',
      problem: 'Original claim: the word-length distribution is too narrow for free Semitic morphology (rigid concentration on 4–8 EVA characters). Tested scale-invariantly against real Semitic references (Mishnah, WLC): the Voynich coefficient of variation (0.347) lies within the range of the references (0.326–0.363), not narrower. The 4–8 window mentioned holds fewer tokens (79.69 %) than any equally wide window in the Semitic references. Affix depth in the model (R41 chain, upper bound: the longest chain is taken and the remainder must be a corpus-attested token): 0.81 per word on average (sd 0.89, maximum 5, distribution 0 to 5: 18,010 / 8,840 / 9,542 / 606 / 49 / 2) against 0.43 proclitics per word in the WLC (sd 0.54, maximum 4, distribution 0 to 4: 168,457 / 110,388 / 5,732 / 57 / 1). Key figures of the length distribution and method: see the word-length validation.',
      hypothesis: 'Explanations (a) abbreviation system and (b) register-related reduced forms no longer apply, since there is no narrowness to explain. (c) A fixed slot grammar remains as a description of the morpheme structure, but the length distribution neither supports nor requires it. Two residual findings remain open but are not part of OP1: in the consonantal skeleton Voynich words are ~13 % shorter than Mishnaic ones, and 3.64 % of the tokens are single letters (a question of word division, not of the length distribution).',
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
        de: 'Die Bindung auf Wortebene ist 2,4- bis 2,5-mal so stark wie in den hebräischen Referenzen Mischna und WLC. Ein zweites Maß, die Restriktivität eines formalen Slot-Modells, bestätigt das.',
        en: 'Binding at word level is 2.4 to 2.5 times that of the Hebrew references, Mishnah and WLC. A second measure, the restrictiveness of a formal slot model, confirms it.',
      },
      {
        de: 'Auf Glyphebene sagt die Glyph-Identität 49 % der Positionsentropie voraus.',
        en: 'At glyph level, glyph identity predicts 49 % of the positional entropy.',
      },
      {
        de: 'Sie ist nicht überwiegend ein Affix-Phänomen: Ohne die Affixe der Tabelle des archivierten Lesemodells sinkt die Bindung nur um rund 13 %.',
        en: 'It is not mainly an affix effect: stripping the affixes listed by the archived reading model lowers the binding by only about 13 %.',
      },
      {
        de: 'Auf Wurzelebene ist offen, ob sie stärker ist: Die Mutual Information zeigt das 1,86-Fache, die Restriktivität praktisch Gleichstand. Bei kurzen Zeichenketten trennt das zweite Maß nicht mehr.',
        en: 'At root level the result is undecided: mutual information shows 1.86 times the binding, restrictiveness practically none. For short strings the second measure no longer separates.',
      },
      {
        de: 'ch- ist kein Randallograph (3,2 % zeileninitial, p- 71,3 %). Sein nacktes Gegenstück ist seltener als bei anderen Schalenpräfixen, was gegen Schalenstatus spricht; ch- und sh- teilen 57,7 % ihrer Reste.',
        en: 'ch- is no edge allograph (3.2 % line-initial, p- 71.3 %). Its bare counterpart is rarer than for other shell prefixes, which argues against shell status; ch- and sh- share 57.7 % of their remainders.',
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
        de: 'Am nächsten kommt Hawaiisch mit 2,573 bit; hebräisches WLC liegt bei 3,338 bit vokalisiert und 3,896 bit unvokalisiert. H1 und H2 sind nur zusammen mit der Alphabetgröße vergleichbar.',
        en: 'Hawaiian comes closest at 2.573 bit; the Hebrew WLC is at 3.338 bit vocalized and 3.896 bit unvocalized. H1 and H2 are comparable only together with the alphabet size.',
      },
      {
        tests: ['naibbe-hebrew', 'naibbe-genesis'],
        de: 'Eine verbose Chiffre (Naibbe) kommt mit 1,98 bis 2,03 bit nahe, bei Hebräisch, Latein, Italienisch und Deutsch. Der Wert weist also auf keine bestimmte Klartextsprache.',
        en: 'A verbose cipher (Naibbe) comes close at 1.98 to 2.03 bit, with Hebrew, Latin, Italian and German. The value therefore points to no particular plaintext language.',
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
    problem: 'Kein unabhängiger Hebraist hat das System bisher blind geprüft: Keine Fachperson, die das Entzifferungssystem nicht kennt, hat versucht, Voynich-Text damit zu lesen. Das wäre die stärkste Form der externen Validierung. Davon getrennt ist der Kohärenz-Blindtest unter OP15 (30 Passagen, drei projektfremde Bewertende): Er bewertet die Glossen übersetzter Passagen im Vergleich mit Kontrolltexten, nicht die hebräische Lesung selbst.',
    hypothesis: 'Bis zur Blindvalidierung gilt: Das Entzifferungssystem ist eine Lesehypothese, keine bewiesene Entzifferung; nach OP15 unterscheiden sich seine Lesungen bisher nicht von denen der Kontrolltexte. Interne Kohärenz beweist keine externe Gültigkeit.',
    status: 'ausstehend',
    en: {
      title: 'No blind test by an independent Hebraist',
      problem: 'No independent Hebraist has blind-tested the system so far: no specialist unfamiliar with the decipherment system has tried to read Voynich text with it. That would be the strongest form of external validation. Separate from this is the coherence blind test under OP15 (30 passages, three raters from outside the project): it rates the glosses of translated passages against control texts, not the Hebrew reading itself.',
      hypothesis: 'Until blind validation: the decipherment system is a reading hypothesis, not a proven decipherment; according to OP15, its readings so far do not differ from those of control texts. Internal coherence does not prove external validity.',
    },
  },
  {
    id: 'OP5',
    scope: 'hebrew-model',
    title: 'Fehlende Exklusivitätsmessung des Regelwerks',
    severity: 'hoch',
    problem: 'Die Exklusivitätsmessung ist definiert und deterministisch reproduzierbar, aber noch nicht abschlussfähig. Nach Lesarten-Kollaps (Release-Lauf, N={{CUT_SAMPLE}}, Seed 42, dieselbe Stichprobe wie im Systemdokument) liegt der TopGap-Median über analysierbaren Tokens bei {{CUT_TOPGAP_COLLAPSED}} und die Exklusivitätsquote bei {{CUT_EXCLUSIVITY}} % ({{CUT_READABLE}} analysierbare Tokens, Abschlussbedingung mindestens 1000, Schwelle 80 %). Dieselbe Kennzahl auf gleich großen Kontrollstichproben: Markov-2 {{CUT_EXCLUSIVITY_MARKOV}} %, Naibbe {{CUT_EXCLUSIVITY_NAIBBE}} %. Solange das Manuskript die Kontrollen nicht um mindestens 5 Prozentpunkte übertrifft, ist die Exklusivität eine Beschreibung des Regelwerks, kein Beleg für das Lesemodell (OP15). Die Regelabdeckung von Phase 2 (15/60 Regeln) umfasst alle per-Token-tauglichen Regeln. Unabhängig davon offen ist die Abdeckungsquote des Lesartengenerators (60 %).',
    hypothesis: 'Die verbleibende Mehrdeutigkeit ist keine breite Streuung, sondern eine einzige Klasse: Präfix gegen Wurzelkonsonant (72 % der echten Fälle), konzentriert auf wenige hochfrequente Funktionsstämme (ol/al, ar/or, aiin, ky, ot). Diese Klasse ist am isolierten Token prinzipiell nicht auflösbar; sie erfordert einen kontextuellen CUT (Phase 3) auf geordneten Absatzsequenzen analog Phase 2b. Dreiteilige Abschlussbedingung: (a) Exklusivitätsquote über analysierbaren Tokens mindestens 80 % bei TopGap-Median über 20, gemessen nach Morphemketten-Kollaps und mit festem Seed, N mindestens 1000; (b) vollständige Regelabdeckung Phase 2 für die als per-Token-tauglich klassifizierten Regeln; (c) Abdeckungsquote separat ausgewiesen, nicht in die Exklusivitätskennzahl verrechnet. Von 60 Regeln sind 15 per-Token-tauglich (token-morphologisch, nicht Diskurs/Register/Struktur/Meta) und alle 15 im Generator formalisiert (R1, R2, R3, R4, R8, R28, R40, R41, R45, R50, R59, R61, R65, R66, D1-D2); (b) ist damit erfüllt. R17 (shol medial vs. sheol zeilenfinal) und R30 (sho- + Nomen) sind nicht per-Token-formalisierbar: R17 hängt von Zeilenposition und Sprache-A/B-Kontext ab, den der isolierte-Token-Generator architektonisch nicht hat; dieselbe Art Lücke, die R44 aus Phase 2b heraushält; R30s einziger im Lexikon getaggter Beleg (shodaiin = shod + daiin) ist ein Kompositum zweier eigenständiger Lexikonwörter statt einer Präfix+Wurzel-Struktur, und ein mechanisches sho-Strippen würde zudem die weit häufigeren shol/sheol-Wörter falsch zerlegen. R44, R46, R52a bleiben ungeprüfte Grenzfälle. Die Abdeckungslücke von 31 % ist ein Lexikon- und Generatorproblem und wird nicht als Mehrdeutigkeit gewertet.',
    status: 'teilweise offen',
    en: {
      title: 'Missing exclusivity measurement of the rule set',
      problem: 'The exclusivity measurement is defined and deterministically reproducible, but cannot yet be finalized. After reading collapse (release run, N={{CUT_SAMPLE}}, seed 42, the same sample as in the system document), the median TopGap across analyzable tokens is {{CUT_TOPGAP_COLLAPSED}} and the exclusivity rate is {{CUT_EXCLUSIVITY}}% ({{CUT_READABLE}} analyzable tokens; the completion condition requires at least 1,000, threshold 80%). The same figure on equally sized control samples: Markov-2 {{CUT_EXCLUSIVITY_MARKOV}}%, Naibbe {{CUT_EXCLUSIVITY_NAIBBE}}%. As long as the manuscript does not exceed the controls by at least 5 percentage points, exclusivity is a description of the rule set, not evidence for the reading model (OP15). The rule coverage for Phase 2 (15/60 rules) includes all rules suitable for per-token analysis. Regardless of this, the coverage rate of the interpretation generator (60%) remains open.',
      hypothesis: 'The remaining ambiguity is not a broad spread but a single class: prefix vs. root consonant (72 % of the genuine cases), concentrated on a few high-frequency function stems (ol/al, ar/or, aiin, ky, ot). This class cannot in principle be resolved on the isolated token; it requires a contextual CUT (phase 3) on ordered paragraph sequences, analogous to phase 2b. Three-part closing condition: (a) exclusivity rate over analyzable tokens of at least 80 % with a TopGap median above 20, measured after morpheme-chain collapse and with a fixed seed, N at least 1000; (b) full phase-2 rule coverage for the rules classified as per-token capable; (c) coverage rate reported separately, not folded into the exclusivity figure. Of 60 rules, 15 are per-token capable (token-morphological, not discourse/register/structure/meta) and all 15 are formalized in the generator (R1, R2, R3, R4, R8, R28, R40, R41, R45, R50, R59, R61, R65, R66, D1-D2); (b) is therefore met. R17 (shol medial vs. sheol line-final) and R30 (sho- + noun) cannot be formalized per token: R17 depends on line position and language-A/B context, which the isolated-token generator architecturally lacks; the same kind of gap that keeps R44 out of phase 2b; the only lexicon-tagged attestation of R30 (shodaiin = shod + daiin) is a compound of two independent lexicon words rather than a prefix+root structure, and mechanical sho- stripping would also wrongly split the far more frequent shol/sheol words. R44, R46, R52a remain untested borderline cases. The coverage gap of 31 % is a lexicon and generator problem and is not counted as ambiguity.',
    },
  },
  {
    id: 'OP12',
    scope: 'hebrew-model',
    title: 'FOLIUM-Textfreiheit: Regel oder Layout-Artefakt?',
    severity: 'niedrig-mittel',
    problem: '25/25 Folios zeigen FOLIUM-Textfreiheit (R60 Korollar 3, v8.7: ★★★★★). Die 25-Folio-Schwelle wurde mit f32r, f32v, f33v, f34r, f34v überschritten. Offene Grundsatzfrage bleibt: bewusste pharmakologische Kodierung oder rein layoutbedingtes Phänomen?',
    hypothesis: 'Theoretische Reflexion: Wenn FOLIUM-Textfreiheit ein Artefakt wäre, müssten Blätter in Apex-Position (oben) Text haben. Aber f2v und f5r (riesige Rundblätter dominant) haben trotz Blatt-Dominanz KEINEN Text. Bei 25 Folios und 0 Gegenbeispielen spricht die Evidenz für semantische Intention. R60 Korollar 3 auf ★★★★★ aufgestuft.',
    status: 'offen',
    en: {
      title: 'FOLIUM text-freeness: rule or layout artifact?',
      problem: '25/25 folios show FOLIUM text-freeness (R60 corollary 3, v8.7: ★★★★★). The 25-folio threshold was passed with f32r, f32v, f33v, f34r, f34v. The basic question remains open: deliberate pharmacological encoding or a purely layout-related phenomenon?',
      hypothesis: 'Theoretical reflection: if FOLIUM text-freeness were an artifact, leaves in apex position (top) would have to carry text. But f2v and f5r (dominated by huge round leaves) have NO text despite the leaf dominance. With 25 folios and 0 counterexamples, the evidence points to semantic intent. R60 corollary 3 upgraded to ★★★★★.',
    },
  },
  {
    id: 'OP13',
    scope: 'hebrew-model',
    title: 'Quire-E-Zoomorphie-Hypothese',
    severity: 'mittel',
    problem: 'Quire E eröffnet mit f33r (Mandragora officinarum, humanoid) als zoomorpher Wurzel-Darstellung. f34v wurde zunächst als zoomorphe Bryonia gedeutet (Bryonia-Paar-Hypothese); der f34r-Audit zeigt jedoch eine fibrös-knollige Wurzel ohne zoomorphe Ausformung und eine Umbellifere (Seseli libanotis). Frage: Bleibt f33r ein isolierter Zoomorphie-Beleg in Quire E, oder setzt sich das Muster in f35r/f35v und weiteren Folios fort?',
    hypothesis: 'Vollständige Prüfung aller 16 Folio-Seiten von Quire E (bE1–bE4: f33r/v, f34r/v, f35r/v, f36r/v, f37r/v, f38r/v, f39r/v, f40r/v) auf zoomorphe/anthropomorphe Wurzelmorphologie abgeschlossen. Nur f33r (Mandragora officinarum) zeigt eine figürliche Wurzeldarstellung. Alle übrigen 15 Seiten zeigen ausschließlich botanisch-naturalistische Wurzelformen (faserig, knollig, fingerartig verzweigt, radiär, zwiebelförmig) ohne erkennbare Kopf-, Rumpf- oder Gliedmaßenstruktur. Auch dort, wo die Beschreibung „fingerartige Fortsätze“ nennt (f36v, f37r, f37v), handelt es sich bildlich um schlanke Wurzelverzweigungen ohne humanoide Gesamtform. f35r/f35v (bislang offener Prüfpunkt der Arbeitshypothese) sowie f36r/v–f40r/v bestätigen: f33r bleibt ein isolierter Zoomorphie-Beleg innerhalb von Quire E. R60 Korollar 2 (Ikonographische Toxizitäts-Warnung) bleibt auf den Mandragora-Einzelbeleg beschränkt und wird NICHT als Quire-E-weite Erweiterung formalisiert.',
    status: 'geprüft/entlastet',
    en: {
      title: 'Quire E zoomorphism hypothesis',
      problem: 'Quire E opens with f33r (Mandragora officinarum, humanoid) as a zoomorphic root depiction. f34v was first read as a zoomorphic Bryonia (Bryonia pair hypothesis); the f34r audit, however, shows a fibrous, tuberous root without zoomorphic shaping and an umbellifer (Seseli libanotis). Question: does f33r remain an isolated zoomorphic case in Quire E, or does the pattern continue in f35r/f35v and further folios?',
      hypothesis: 'Full review of all 16 folio pages of Quire E (bE1–bE4: f33r/v, f34r/v, f35r/v, f36r/v, f37r/v, f38r/v, f39r/v, f40r/v) for zoomorphic/anthropomorphic root morphology completed. Only f33r (Mandragora officinarum) shows a figurative root depiction. All other 15 pages show exclusively botanical, naturalistic root forms (fibrous, tuberous, finger-like branching, radial, bulbous) without recognizable head, torso or limb structure. Even where the description mentions “finger-like processes” (f36v, f37r, f37v), the image shows slender root branches without a humanoid overall form. f35r/f35v (previously an open check point of the working hypothesis) and f36r/v–f40r/v confirm: f33r remains an isolated zoomorphic case within Quire E. R60 corollary 2 (iconographic toxicity warning) stays limited to the single mandrake case and is NOT formalized as a Quire-E-wide extension.',
    },
  },
  {
    id: 'OP14',
    scope: 'hebrew-model',
    title: 'Divergierende Präfix-Inventare zwischen Regelwerk, Grammatiktabelle und Segmentierer',
    severity: 'mittel',
    problem: 'Drei Stellen definierten unterschiedliche Präfix-Inventare: R41 nannte vier Slotklassen (d-; o-/qo-; l-/k- gemeinsam; op-/of-), die GRAMMAR_PREFIX-Tabelle zehn Einträge (davon einige mechanical:false), und die mechanische Segmentierung eine eigene Neun-Einträge-Liste. Folgen (App-Seite, seit v9.9.3 behoben): k- wurde nie als Präfix gelesen, obwohl R41-Slot und Tabelleneintrag vorhanden (1.145–1.352 wortinitiale k-Belege, transkriptorabhängig); op-/of- wurde nie als Einheit erkannt, sondern zu o- + p- zerlegt bzw. bei f- gar nicht; p-, y-, t- wurden als R41-Schalen mitgezählt, obwohl sie in R41 keinen Slot haben; qok-/qod- waren nur im Segmentierer definiert; zwei unabhängige Prüfpfade innerhalb der App (die automatisch erzeugte Regel-Beleglage vs. der /api/gibberish/analyze-Endpunkt) konnten für dasselbe Wort gegenteilige Urteile liefern (ytoldy, otochor, oqotar). Zusätzlich zeigte ein Korpus-Nachaudit: l- und k- sind strikt sequentielle, keine gemeinsame Slots (l- vor k- 127:2, qo- vor k- 310:0, k-/t- komplementär: 0 gestapelte Belege), und op-/of- ist der äußerste Wrapper, nicht die innerste Schale (Positionsbindung 11,4 % gegen blankes p- 70,9 %), also kein Randallograph.',
    hypothesis: 'Umgesetzt (v9.9.3): GRAMMAR_PREFIXES (grammar.data.js) ist die alleinige, handgepflegte App-Quelle mit Klassenzuordnung und R41-Hierarchieposition (r41Slot). Mechanische Stripliste, R41-Prüfung (checkR41) und Grammatik-Anzeigetabelle leiten sich vollständig daraus ab, keine Parallelliste mehr. k- und op-/of- sind jetzt mechanisch aktiv (k- guarded: nur bei etabliertem Rest oder folgendem Currier-Galgen, da k-/ch- vor Vokal oft Stamm-Allograph ist: lkeedy 39× vs. leedy 0× vs. lcheedy 9×); qok-/qod- sind als Einträge entfallen und lösen sich als qo-+k-/qo-+d- auf. Die drei ursprünglichen Teilfragen sind empirisch beantwortet: (1) p- bleibt eigenständige OP-A-Frage, klar von op-/of- getrennt; (2) k- ist eigenständig segmentierbar, aber lexikalisch guarded, nicht bedingungslos frei; (3) op-/of- ist korpusweit verteilt (343 Belege / 125 Folios, Schwerpunkt Rezeptteil f103–f116) statt auf Quire H beschränkt. Die beiden App-Prüfpfade aus dem Problemteil (automatisch erzeugte Regel-Beleglage und /api/gibberish/analyze) leiten ihr Präfix-Inventar damit aus derselben Quelle ab.',
    status: 'geprüft/entlastet',
    en: {
      title: 'Diverging prefix inventories between rule set, grammar table and segmenter',
      problem: 'Three places defined different prefix inventories: R41 named four slot classes (d-; o-/qo-; l-/k- shared; op-/of-), the GRAMMAR_PREFIX table ten entries (some of them mechanical:false), and the mechanical segmentation its own list of nine entries. Consequences (app side, fixed since v9.9.3): k- was never read as a prefix although an R41 slot and a table entry existed (1,145–1,352 word-initial k- attestations, depending on the transcriber); op-/of- was never recognized as a unit but split into o- + p-, or not recognized at all for f-; p-, y-, t- were counted as R41 shells although they have no slot in R41; qok-/qod- were defined only in the segmenter; two independent check paths within the app (the automatically generated rule attestations vs. the /api/gibberish/analyze endpoint) could give opposite verdicts for the same word (ytoldy, otochor, oqotar). In addition, a corpus re-audit showed: l- and k- are strictly sequential, not shared slots (l- before k- 127:2, qo- before k- 310:0, k-/t- complementary: 0 stacked attestations), and op-/of- is the outermost wrapper, not the innermost shell (positional binding 11.4 % vs. bare p- 70.9 %), so not an edge allograph.',
      hypothesis: 'Implemented (v9.9.3): GRAMMAR_PREFIXES (grammar.data.js) is the single, hand-maintained app source with class assignment and R41 hierarchy position (r41Slot). The mechanical strip list, the R41 check (checkR41) and the grammar display table are derived entirely from it, with no parallel list any more. k- and op-/of- are now mechanically active (k- guarded: only with an established remainder or a following Currier gallows, since k-/ch- before a vowel is often a stem allograph: lkeedy 39× vs. leedy 0× vs. lcheedy 9×); qok-/qod- were dropped as entries and resolve as qo-+k-/qo-+d-. The three original sub-questions are answered empirically: (1) p- remains a separate OP-A question, clearly separated from op-/of-; (2) k- is segmentable on its own but lexically guarded, not unconditionally free; (3) op-/of- is distributed across the corpus (343 attestations / 125 folios, concentrated in the recipe section f103–f116) instead of being limited to Quire H. Both app check paths named in the problem (the automatically generated rule attestations and /api/gibberish/analyze) therefore derive their prefix inventory from the same source.',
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
        de: 'Der Anteil am Zeilenanfang trennt Randvarianten von Präfixen: p 71,0 %, t 41,7 %, y 38,7 %, f 31,0 % gegen o 15,1 % und l 6,7 % (Grundwert 14,8 %).',
        en: 'The line-initial share separates edge variants from prefixes: p 71.0 %, t 41.7 %, y 38.7 %, f 31.0 % against o 15.1 % and l 6.7 % (baseline 14.8 %).',
      },
      {
        de: 'Formen mit Randpräfix stehen oft fast nur am Zeilenanfang, ihr Stamm dagegen randneutral. Derzeit sind {{EDGE_MERGE_CANDIDATES}} Formen Kandidaten für die Zusammenführung; markiert, nichts gelöscht.',
        en: 'Forms with an edge prefix often sit almost only at line start, while their stem is edge-neutral. Currently {{EDGE_MERGE_CANDIDATES}} forms are candidates for merging; they are flagged, nothing is deleted.',
      },
      {
        de: 'Die optionale Normalisierung ändert 54 Formen (1,89 % der Tokens), in Markov-2-Text mit gleicher Zeilenstruktur 0 bis 2 Formen (höchstens 0,04 %). Die Kontrolle ist positionsunabhängig; sie zeigt nur, dass die Bindung nicht aus der Glyphenstatistik folgt.',
        en: 'The optional normalization changes 54 forms (1.89 % of tokens), in Markov-2 text with the same line structure 0 to 2 forms (at most 0.04 %). The control has no position dependence; it only shows that the binding does not follow from the glyph statistics.',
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
    problem: 'Content×Content-1-Edit-Nachbarn liegen mit 1,86 % 3,20× über der Content-Baseline (0,58 %; 597 betroffene Paare, nach Ausschluss der Top-20-Formeltoken), z. B. `kshy/kchy`, `okay/oky`, `choty/chotey`, `chody/schody`, `chor/cthor`, `dol/dolo`. Falsifikationstest (M1): Lexikon-Klassifikation der 597 Paare (a_DISTINCT 17,8 %, a_DERIVED 8,2 %, b_VARIANT 1,3 %, b_UNLEX 72,7 %) plus Satelliten-Test auf Positionsbindung.',
    hypothesis: 'Satelliten-Test widerlegt die Selbstzitat-Hypothese: seltene Beinahe-Zwillinge sind nicht an ihren Hub gebunden (Adjazenz-Bindung seltener Tokens 1,1 % vs. häufiger 5,9 %; nur 3 % der seltenen Mehrfach-Tokens ≥ 50 %-gebunden gegen 1 % Shuffle-Baseline, 0 % vollständig gebunden, also keine Satellitenpopulation). Die Nachbar-Ähnlichkeit ist morphologische Adjazenz (Proklitika-Ketten wie `shol`→`dshol`, `chor`→`ychor`, `chy`→`kchy`, sowie Wurzelecho), kein generatives Selbstzitat-Artefakt. Einschränkung nach Abgleich mit OP-A: Für die initial-konfinierten Proklitikon-Formen (`ychor`, `dshol`, `qotchor`, `tchor`, `dshor` u. a.) gilt dies NICHT: Die Positions-Konfinierung (siehe OP-A) weist sie als Randallograph-Kandidaten für merge/umwidmen aus, nicht als lexikalisch frei kombinierende Morpheme, und damit als OP-A-Fall statt als Substratbeleg. Für nicht-konfinierte Wurzelecho-/Adjazenzpaare bleibt die Aussage bestehen: sprachtypisch, stützt das Substrat eher als es zu widerlegen. Realer Rest (nur 26 % der Paare lösen sich in zwei distinkte Lesarten auf, darunter Ein-Galgen-Tausch-Paare wie `kshy`/`kchy`, `chor`/`cthor`) verschiebt sich zu OP5 (Exklusivität) als Kontrollmetrik.',
    status: 'geprüft/entlastet',
    en: {
      title: 'Neighbor self-similarity (1-edit content neighbors)',
      problem: 'Content×content 1-edit neighbors, at 1.86 %, lie 3.20× above the content baseline (0.58 %; 597 affected pairs, after excluding the top 20 formula tokens), e.g. `kshy/kchy`, `okay/oky`, `choty/chotey`, `chody/schody`, `chor/cthor`, `dol/dolo`. Falsification test (M1): lexicon classification of the 597 pairs (a_DISTINCT 17.8 %, a_DERIVED 8.2 %, b_VARIANT 1.3 %, b_UNLEX 72.7 %) plus a satellite test for positional binding.',
      hypothesis: 'The satellite test refutes the self-citation hypothesis: rare near-twins are not bound to their hub (adjacency binding of rare tokens 1.1 % vs. frequent ones 5.9 %; only 3 % of the rare multi-occurrence tokens ≥ 50 % bound vs. a 1 % shuffle baseline, 0 % fully bound, so no satellite population). The neighbor similarity is morphological adjacency (proclitic chains such as `shol`→`dshol`, `chor`→`ychor`, `chy`→`kchy`, and root echo), not a generative self-citation artifact. Restriction after comparison with OP-A: this does NOT hold for the initially confined proclitic forms (`ychor`, `dshol`, `qotchor`, `tchor`, `dshor` etc.): positional confinement (see OP-A) marks them as edge-allograph candidates for merge/reassign, not as lexically freely combining morphemes, and thus as an OP-A case rather than evidence for the substrate. For non-confined root-echo/adjacency pairs the statement stands: typical of language, it supports the substrate rather than refuting it. The real remainder (only 26 % of the pairs resolve into two distinct readings, including single-gallows swap pairs such as `kshy`/`kchy`, `chor`/`cthor`) shifts to OP5 (exclusivity) as a control metric.',
    },
  },
  {
    id: 'OP15',
    scope: 'hebrew-model',
    title: 'Lesungen nicht von Kontrollen unterscheidbar',
    severity: 'hoch',
    problem: 'Dieselbe Lesepipeline (Lexikon, CUT-Zerlegung, Wort-für-Wort-Glossen) liest sinnfreien Markov-2-Text aus Voynich-Glyphen und lateinischen Naibbe-Chiffretext fast genauso gut wie das Manuskript: sichere CUT-Lesungen 52,5 % bzw. 47,8 % gegenüber 53,4 %, Lexikontreffer 57,7 % bzw. 50,7 % gegenüber 59,0 %. Bei Markov-2 überlappen die Konfidenzintervalle, Naibbe erreicht 86 bis 90 % des Manuskriptwerts. Im Blindtest (30 Passagen, drei Bewertende, vorab festgelegte Regel) wirken die übersetzten Voynich-Passagen nicht zusammenhängender als übersetzter Markov-Text (Mittel 2,20 gegenüber 2,30; p = 0,68). Die Pipeline misst damit Ähnlichkeit zur Voynich-Wortoberfläche, nicht Bedeutung. Details: siehe Modellvergleich.',
    hypothesis: 'Wort- und Satzlesungen gelten nicht als Beleg für das hebräische Lesemodell, solange sie die Kontrollen nicht klar übertreffen. Ein künftiger Test sollte mit festem, eingefrorenem Schlüssel zurückgehaltene Folios und Kontrolltexte dekodieren und die Ausgaben mit einem Sprachmodell der Zielsprache bewerten, statt mit wenigen menschlichen Bewertenden.',
    status: 'geprüft/belastet',
    en: {
      title: 'Readings not distinguishable from controls',
      problem: 'The same reading pipeline (lexicon, CUT decomposition, word-by-word glosses) reads meaningless Markov-2 text from Voynich glyphs and Latin Naibbe ciphertext almost as well as the manuscript: confident CUT readings 52.5 % and 47.8 % vs. 53.4 %, lexicon hits 57.7 % and 50.7 % vs. 59.0 %. For Markov-2 the confidence intervals overlap, Naibbe reaches 86 to 90 % of the manuscript value. In the blind test (30 passages, three raters, rule fixed in advance), the translated Voynich passages do not read as more coherent than translated Markov text (mean 2.20 vs. 2.30; p = 0.68). The pipeline thus measures similarity to the Voynich word surface, not meaning. Details: see the model comparison.',
      hypothesis: 'Word and sentence readings do not count as evidence for the Hebrew reading model as long as they do not clearly beat the controls. A future test should decode held-back folios and control texts with a fixed, frozen key and rate the outputs with a language model of the target language instead of a few human raters.',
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
        de: 'Der Hapax-Anteil ist echt: Transkriptionsrauschen erklärt höchstens rund 0,05.',
        en: 'The hapax share is genuine: transcription noise explains about 0.05 at most.',
      },
      {
        de: 'Verbose Chiffren verfehlen beide Werte, der Pseudowort-Generator trifft nur den Hapax-Anteil.',
        en: 'Verbose ciphers miss both values; the pseudoword generator matches only the hapax share.',
      },
      {
        tests: ['equal-size'],
        de: 'Drei von 13 natürlichen Texten kommen beiden nahe, doch der Hapax-Anteil des Manuskripts liegt um 0,03 über allen 13 (Rauschgrenze 0,05).',
        en: 'Three of 13 natural texts come close on both, but the manuscript’s hapax share tops all 13 by 0.03 (noise bound 0.05).',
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
        de: 'Weder Absatzanfänge noch Zeilenränder erklären den Überschuss: Ohne die Anfänge schließen sich 0,3 % der Lücke, und die Zeilenmitte bleibt über allen natürlichen Texten (nicht vorregistriert).',
        en: 'Neither paragraph starts nor line edges explain the excess: removing the starts closes 0.3 % of the gap, and mid-line text stays above every natural text (not pre-registered).',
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
    problem: 'Hebräischer und aramäischer Text, mit der projekteigenen Zuordnung ins EVA übertragen, erreicht H2 2,87–3,46 bit (Manuskript 2,12) und eine Positionsbindung von 0,19–0,41 (Manuskript 0,70), über 22 Varianten der offenen Tabellenentscheidungen. Die Zuordnung ist zudem unvollständig und nicht umkehrbar: ז und צ sowie mehrere Vokalzeichen fehlen, eine strikte Tabellenkodierung trifft nur 47 von 434 Lexikoneinträgen (Stand des Tests vom 28.10.2026; das Lexikon listet heute {{LEXIKON_ALL}}), und die Lesungen haben keine hebräische Buchstabenverteilung (ב, ג, ז, צ kommen im Lexikon nie vor). Rückwärts gelesen erben die Lesungen die Voynich-Struktur (H2 2,25 gegenüber 3,06–3,22 bei echtem Hebräisch mit gleich kleinem Wortschatz). Details: siehe Modellvergleich. Messung aus OP3 im Konsonantenskelett des Modells: Die Konditionalentropie zweiter Ordnung wurde einheitengematcht gegen den WLC-Referenztext neu gemessen (Voynich H-Layer, 32.646 Tokens aus 202 Folios; WLC 301.837 hebräische Tokens aus 39 Büchern). Hebräisch dient dabei als natürlichsprachige Referenz, nicht als Annahme über das Manuskript. Leitvergleich ist das Konsonantenskelett, auf beiden Seiten identisch definiert als Zeichenfolge nach Entfernen aller Vokalzeichen, auf der Voynich-Seite nach Anwendung der Mappingtabelle. Voynichese liegt bei 2,276 bit (95-Prozent-Intervall 2,240 bis 2,310), das hebräische Referenzkorpus bei 3,739 bit (3,701 bis 3,766); der Abstand beträgt 1,46 bit bei vergleichbarer mittlerer Wortlänge (3,86 gegenüber 3,92 Konsonanten). Der Abstand ist gegenüber der Wahl der Analyseeinheit stabil und liegt in jeder gematchten Konvention zwischen 1,3 und 1,6 bit. Inventargröße, Typenwiederholung, unmittelbare Wortwiederholung und die Compound-Einheiten der Mappingtabelle erklären zusammen rund 0,2 bit. Die Zurückführung auf die positionelle Vorhersagbarkeit des Slot-Systems wird durch die direkte Messung nicht getragen. Die Kompression ist sequentiell, nicht positional Positionskenntnis senkt die Entropie im Manuskript um 0,32 bit (H1 3,307 auf H_pos 2,983), Kenntnis des Vorgängerzeichens um 1,03 bit; im hebräischen Referenzkorpus betragen dieselben Werte 0,12 und 0,32 bit. Das Entfernen der über die Segmentierung bestätigten Präfixe und Suffixe senkt die Wurzel-H2 auf 2,000 bit und vergrößert den Abstand auf 1,64 bit, statt ihn zu verkleinern die morphologische Affixschicht trägt die Kompression nicht, sie liegt im Wurzelmaterial selbst. Der Befund ist über Sprache-A-Ankerfolios und übrige Folios homogen (2,303 gegenüber 2,227 bit).',
    hypothesis: 'Eine verbose Chiffre mit hebräischem Klartext erreicht die Voynich-Werte genauso gut wie mit lateinischem, die Entropie schließt eine hebräische Vorlage also nicht aus. Die bestehende Zuordnung erklärt sie aber nicht. Ein vollständiges, umkehrbares Kodierungsverfahren wurde daraufhin vorregistriert und einmal getestet (14.11.2026): H2 2,86 bit, Positionsbindung 0,31, Ø Wortlänge 8,2, Zipf α 0,86; schlechter als die Naibbe-Chiffre bei fünf von sechs Kennzahlen. Ein zweites Verfahren mit den dokumentierten Präfixen und dem Suffix -aiin des Modells (nach dem ersten Ergebnis entworfen, ebenfalls vorregistriert) änderte nichts: H2 2,95 bit, Positionsbindung 0,30, Ø Wortlänge 8,0, schlechter als Naibbe bei fünf von sechs Kennzahlen. Offen bleibt, ob ein nicht wortweises Verfahren das ändert; jedes wäre ein neuer, neu einzufrierender Test.',
    status: 'geprüft/belastet',
    en: {
      title: 'Character mapping explains neither entropy nor positional binding',
      problem: 'Hebrew and Aramaic text, transferred into EVA with the project’s own mapping, reaches H2 2.87–3.46 bit (manuscript 2.12) and a positional binding of 0.19–0.41 (manuscript 0.70), across 22 variants of the open table decisions. The mapping is also incomplete and not reversible: ז and צ as well as several vowel signs are missing, a strict table encoding matches only 47 of 434 lexicon entries (state at the test of 2026-10-28; the lexicon now lists {{LEXIKON_ALL}}), and the readings do not have a Hebrew letter distribution (ב, ג, ז, צ never occur in the lexicon). Read backwards, the readings inherit the Voynich structure (H2 2.25 vs. 3.06–3.22 for real Hebrew with an equally small vocabulary). Details: see the model comparison. Measurement from OP3 in the model’s consonantal skeleton: Second-order conditional entropy was re-measured unit-matched against the WLC reference text (Voynich H-layer, 32,646 tokens from 202 folios; WLC 301,837 Hebrew tokens from 39 books). Hebrew serves as a natural-language reference here, not as an assumption about the manuscript. The main comparison is the consonantal skeleton, defined identically on both sides as the character sequence after removing all vowel signs, on the Voynich side after applying the mapping table. Voynichese lies at 2.276 bit (95 % interval 2.240 to 2.310), the Hebrew reference corpus at 3.739 bit (3.701 to 3.766); the gap is 1.46 bit at comparable mean word length (3.86 vs. 3.92 consonants). The gap is stable against the choice of analysis unit and lies between 1.3 and 1.6 bit in every matched convention. Inventory size, type repetition, immediate word repetition and the compound units of the mapping table together explain about 0.2 bit. The direct measurement does not support tracing the deviation back to the positional predictability of the slot system. The compression is sequential, not positional: knowing the position lowers the entropy in the manuscript by 0.32 bit (H1 3.307 to H_pos 2.983), knowing the preceding character by 1.03 bit; in the Hebrew reference corpus the same values are 0.12 and 0.32 bit. Removing the prefixes and suffixes confirmed by the segmentation lowers the root H2 to 2.000 bit and widens the gap to 1.64 bit instead of narrowing it: the morphological affix layer does not carry the compression, it lies in the root material itself. The finding is homogeneous across language-A anchor folios and the remaining folios (2.303 vs. 2.227 bit).',
      hypothesis: 'A verbose cipher with Hebrew plaintext reaches the Voynich values just as well as one with Latin, so the entropy does not rule out a Hebrew source text. The existing mapping, however, does not explain it. A complete, reversible encoding procedure was then pre-registered and tested once (2026-11-14): H2 2.86 bit, positional binding 0.31, mean word length 8.2, Zipf α 0.86; worse than the Naibbe cipher on five of six statistics. A second procedure with the model’s documented prefixes and the suffix -aiin (designed after the first result, also pre-registered) changed nothing: H2 2.95 bit, positional binding 0.30, mean word length 8.0, worse than Naibbe on five of six statistics. Whether a non-word-wise procedure would change this is open; each would be a new test to freeze again.',
    },
  },
  {
    id: 'OP18',
    scope: 'manuscript',
    title: 'Wortfolge innerhalb der Zeile',
    severity: 'hoch',
    status: 'offen',
    problem: 'Die Wortfolge hat zwei messbare Anteile: Gleiche Wörter häufen sich örtlich, und benachbarte Wörter einer Zeile hängen voneinander ab. Kein getestetes Modell erzeugt beides vollständig.',
    findings: [
      {
        tests: ['word-codebook', 'page-repetition'],
        de: 'Die direkten Wiederholungen erreicht kein fortlaufender natürlicher Text; mit einem Kapitel je Seite ist das Ergebnis gemischt.',
        en: 'No continuous natural text reaches the immediate repeats; with one chapter per page the result is mixed.',
      },
      {
        tests: ['scribal-lines', 'local-repetition'],
        de: 'Die Häufung ist örtlich, sitzt meist auf Folio- und Abschnittsebene und ist nicht an die Zeile gebunden (teils nachträglich geprüft).',
        en: 'The clustering is local, mostly at folio and section level, and not bound to the line (partly checked post hoc).',
      },
      {
        tests: ['page-repetition'],
        de: 'Natürlicher Text erreicht Seitenwortschatz, Nähe und Zeilenhäufung, diese vor allem durch formelhaftes Hebräisch (nachträglich).',
        en: 'Natural text reaches page vocabulary, nearness and line clustering, the last mainly through formulaic Hebrew (post hoc).',
      },
      {
        tests: ['copy-mechanism', 'slot-dependency'],
        de: 'Die Abhängigkeit läuft vom Wortende zum Anfang des nächsten Wortes; 55 bis 62 % der Wortfolge-Information überstehen das Mischen der Zeile.',
        en: 'The dependence runs from the end of a word to the start of the next; 55 to 62 % of the word-order information survives shuffling the line.',
      },
      {
        tests: ['section-replication', 'replication-intervals'],
        de: 'Wiederholungen und Wortfolge gelten in Sprache A, B, Hand 1 und 2. Der Anteil von y → q folgt dem Abschnitt.',
        en: 'Repeats and word order hold in Language A, B, hand 1 and 2. The y → q share follows the section.',
      },
      {
        tests: ['replication-contrasts'],
        de: 'Hinweis: In Sprache A und Hand 1 bleibt ein knapp belegter Rest der Wiederholungen jenseits des Zeilenwortvorrats (nachträglich entworfen, dieselben Daten).',
        en: 'Hint: in Language A and hand 1 a narrowly backed remainder of the repeats goes beyond the line vocabulary (designed afterwards, same data).',
      },
      {
        tests: ['word-codebook', 'copy-mechanism'],
        de: 'Ausgeschlossen: ein eins-zu-eins-Wortkodebuch, Echo und lokale Kopie.',
        en: 'Ruled out: a one-to-one word codebook, echo and local copy.',
      },
      {
        tests: ['line-order-model', 'section-generator', 'local-repetition'],
        de: 'Zeilenwortvorrat-Modell, am Manuskript gelernter Generator und geometrische Kopie lassen jeweils viel von der Wortfolge unerklärt.',
        en: 'A line-vocabulary model, a generator learned from the manuscript and a geometric copy each leave much of the word order unexplained.',
      },
      {
        tests: ['page-repetition', 'syllable-code'],
        de: 'Naibbe in veröffentlichter Form und ein Silbenkode mit einem Wort je Silbe verfehlen die direkten Wiederholungen (Silben in vier von fünf Teilen). Das gilt nicht für Chiffren allgemein.',
        en: 'Naibbe as published and a one-word-per-syllable code miss the immediate repeats (syllables in four of five parts). This does not cover ciphers in general.',
      },
      {
        de: 'Arbeitshypothese: Ein Modell braucht beide Anteile und eine Kopplung y → q je Abschnitt, nicht je Sprache oder Hand.',
        en: 'Working hypothesis: a model needs both parts and a y → q coupling set by section, not by language or hand.',
      },
      {
        de: 'Alle Befunde stammen aus einem Textstrom; nachträgliche Auswertungen sind nicht eingefroren und ohne Korrektur für Mehrfachvergleiche.',
        en: 'All findings come from one text stream; post-hoc analyses are not frozen and not corrected for multiple comparisons.',
      },
    ],
    open: [
      {
        de: 'Was erklärt den Rest der Wortfolge: ein Kode unterhalb der Wortebene mit mehreren Formen oder länger festgehaltener Tabellenwahl, ein besser angepasstes Modell oder eine Schreibregel?',
        en: 'What explains the rest of the word order: a code below word level with several forms or a longer-held table choice, a better-fitted model, or a scribal rule?',
      },
      {
        de: 'Warum haben Folios eigenen Wortschatz, und woraus entsteht der Nahüberschuss?',
        en: 'Why do folios have a vocabulary of their own, and what produces the short-range excess?',
      },
      {
        de: 'Ist die schwächere Kopplung in Sprache A ein kleiner Sprachunterschied? Bei 3.400 Tokens je Gruppe nicht ausgeschlossen.',
        en: 'Is the weaker coupling in Language A a small language difference? Not excluded at 3,400 tokens per group.',
      },
    ],
    en: {
      title: 'Word order within the line',
      problem: 'The word order has two measurable parts: identical words cluster locally, and neighbouring words in a line depend on each other. No tested model produces both in full.',
    },
  },
];

/** Findings about the manuscript that any model has to explain. */
export const MANUSCRIPT_PROBLEMS = OPEN_PROBLEMS.filter((p) => p.scope !== 'hebrew-model');

/** Problems of the archived Hebrew reading model. */
export const ARCHIVED_PROBLEMS = OPEN_PROBLEMS.filter((p) => p.scope === 'hebrew-model');

/**
 * Title, problem and hypothesis in the requested locale (findings, open questions
 * and method are resolved by resolveOpenProblem in $lib).
 * @param {OpenProblem} p
 * @param {'en'|'de'} locale
 * @returns {OpenProblem}
 */
export function localizedProblem(p, locale) {
  return locale === 'en' && p.en ? { ...p, ...p.en } : p;
}
