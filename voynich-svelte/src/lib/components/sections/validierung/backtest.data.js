/**
 * @typedef {import('$lib/components/sections/validierung/backtest.runner.js').BacktestCheck} BacktestCheck
 */

// `en` holds the English display text (pred, heb, result, context) where the
// German differs; it never changes a check. Resolve via localizedTest().
export const TESTED = [
  // ── Typ I — Prä-Analyse-Anker (genuine Vorhersagen, eingefroren) ───────────
  { type: 'I',  pred: 'dam',                  heb: 'דָּם',            context: 'qokedam, cheeodam, okoldm, yodam',
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f57r', word: 'dam', require: 'lineEnd', match: 'suffix' }]) },
  { type: 'I',  pred: 'sar',                  heb: 'שַׂר',            context: 'immer Zeilenmitte; nach daiin oder shedy', en: { context: 'always mid-line; after daiin or shedy' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f57r', word: 'sar', require: 'exists' }, { folio: 'f103r', word: 'sar', require: 'exists' }]) },
  { type: 'I',  pred: 'sheol',                heb: 'שְׁאוֹל',          context: 'P.23,35,40(×2),42,45',
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f103r', word: 'sheol', require: 'exists' }, { folio: 'f103r', word: 'shol', require: 'colophon' }]) },
  { type: 'I',  pred: 'daiin',                heb: 'דִּין',           context: 'f57r P.5: qokcho·daiin·cheeodam',
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f103r', word: 'daiin', require: 'lineStart' }, { folio: 'f57r', word: 'daiin', require: 'exists' }]) },
  { type: 'I',  pred: 'chalal',               heb: 'חָלָל',           result: '✓ 1× exakt nach sheol P.42',    context: 'tshey·sheol·cheolshy·chalal', en: { result: '✓ 1× exactly after sheol P.42' }, corpus: /** @type {'A'} */ ('A') },
  { type: 'I',  pred: 'dal',                  heb: 'דַּל',            context: 'pchedal, yshdal, dal (standalone)',
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f103r', word: 'dal', require: 'exists' }]) },
  { type: 'I',  pred: 'shol · dy · … · shol', heb: 'R24-Struktur',  result: '✓ f13r P.1 (Dopplungsformel)',  context: 'einmaliges Emphase-Muster mit Genitiv-Brücke dy', en: { heb: 'R24 structure', result: '✓ f13r P.1 (doubling formula)', context: 'unique emphasis pattern with the genitive bridge dy' }, corpus: /** @type {'A'} */ ('A') },
  { type: 'I',  pred: 'or',                   heb: 'אוֹר',           context: 'Anker: or = Licht/Heilung; f103r P.17 endet or·aiin; vgl. lor ★★★★★; R6 bestätigt (v7.4-Anker)', en: { context: 'Anchor: or = light/healing; f103r P.17 ends or·aiin; cf. lor ★★★★★; R6 confirmed (v7.4 anchor)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f103r', word: 'or', require: 'exists' }]) },
  { type: 'I',  pred: 'chaiin',               heb: 'חַיִּין',          context: 'Anker: chaiin = Leben; R18 Diagnosepaar shol·chaiin (abwägende Prognose); R43 erfüllt (f2r + f4r ≥2 Folios); ★★★★', en: { context: 'Anchor: chaiin = life; R18 diagnostic pair shol·chaiin (weighing prognosis); R43 met (f2r + f4r ≥2 folios); ★★★★' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f2r', word: 'chaiin', require: 'exists' }, { folio: 'f4r', word: 'chaiin', require: 'exists' }, { folio: 'f8v', word: 'chaiin', require: 'exists' }]) },
  { type: 'I',  pred: 'kaiim',                heb: 'קַיָּם',           context: 'Anker: kaiim = gültig/beständig; R11-Schlussformel ★★★★★; f57r cphedom= (Parallelform)', en: { context: 'Anchor: kaiim = valid/lasting; R11 closing formula ★★★★★; f57r cphedom= (parallel form)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f6r', word: 'kaiim', require: 'colophon' }]) },
  // ── Typ II — Post-hoc-Entdeckungen (interne Kohärenz) ─────────────────────
  { type: 'II', pred: 'chedy',              heb: 'כְּדֵי',             context: 'nie mit -ody kombiniert (R5)', en: { context: 'never combined with -ody (R5)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f103r', word: 'chedy', require: 'count', min: 10 }]) },
  { type: 'II', pred: 'shedy',              heb: 'שֶׁ+דִּי',            context: 'immer von Konnektoren gefolgt', en: { context: 'always followed by connectives' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f103r', word: 'shedy', require: 'count', min: 18 }]) },
  { type: 'II', pred: 'ckhy',               heb: 'כְּהִי',             context: '4 unabhängige Belege + f44v P.9 (R43 3/3; Segmentierungsvarianz zwischen Transkriptoren an dieser Position)', en: { context: '4 independent attestations + f44v P.9 (R43 3/3; segmentation varies between transcribers at this position)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f57r', word: 'ckhy', require: 'exists' }]) },
  { type: 'II', pred: 'taiir',              heb: 'תָּאִיר',            context: 'taiir·sheedy·lchedy·ckheedy',
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f57r', word: 'tai', require: 'lineStart', match: 'prefix' }]) },
  { type: 'II', pred: 'sheoldam',           heb: 'שְׁאוֹל+דָּם',         context: 'botanische Kohärenz; beide ★★★★★-Anker fusioniert; f3r P.9 auf Blutpflanze', en: { context: 'botanical coherence; both ★★★★★ anchors fused; f3r P.9 on a blood plant' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f3r', word: 'sheoldam', require: 'paragraph', para: 'P.9' }]) },
  { type: 'II', pred: 'daiidy / daiindy',   heb: 'דִּין+דִּי',          context: 'drei Folios, identische Funktion', en: { context: 'three folios, identical function' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f57r', word: 'daiidy', require: 'exists' }, { folio: 'f3v', word: 'daiidy', require: 'exists' }]) },
  { type: 'II', pred: 'tsheoarom',          heb: 'תְּ+שְׁאוֹ+רוֹם',       context: 'nach 7 Blut-Paragraphen: kohärenter Positionswechsel', en: { context: 'after 7 blood paragraphs: coherent change of position' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f3r', word: 'tsheoarom', require: 'paragraph', para: 'P.15' }]) },
  { type: 'II', pred: 'dsholdy',            heb: 'דְּ+שׁוֹל+דִּי',        context: 'Genitiv-Kompositum parallel zu daiindy', en: { context: 'genitive compound parallel to daiindy' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f9r', word: 'dsholdy', require: 'exists' }]) },
  { type: 'II', pred: 'shoiin',             heb: 'שׁוֹ+עַיִן',          context: 'Doppelbeleg auf demselben Folio', en: { context: 'two attestations on the same folio' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f10v', word: 'shoiin', require: 'paragraph', para: 'P.4' }, { folio: 'f10v', word: 'shoiin', require: 'paragraph', para: 'P.6' }]) },
  { type: 'II', pred: 'torshor',            heb: 'תֹּר+שׁוֹר',          context: 'Jahreszeit-Zeichen; erster Beleg dieser Form im Korpus', en: { context: 'season sign; first attestation of this form in the corpus' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f13r', word: 'torshor', require: 'lineStart' }]) },
  { type: 'II', pred: 'pchy',               heb: 'פְּחִי',             context: 'opchy, qopchy, pchy; bestätigt Alant-Identifikation', en: { context: 'opchy, qopchy, pchy; confirms the elecampane identification' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f13r', word: 'pchy', require: 'count', min: 3, match: 'suffix' }]) },
  { type: 'II', pred: 'ykaiin (y+k+aiin)',  heb: 'יְ+כְּ+עַיִן',         context: 'ykchaiin→ycheor→ykchor→ykchy→ykaiin: 5 positive Ankerpunkte (ykshol = 6. Glied negativ, f15r P.12)', en: { context: 'ykchaiin→ycheor→ykchor→ykchy→ykaiin: 5 positive anchor points (ykshol = 6th member, negative, f15r P.12)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f14r', word: 'ykaiin', require: 'paragraph', para: 'P.8' }]) },
  { type: 'II', pred: 'chckhy= (Diagnosekolophon)', heb: 'כְּ+כְּ+הִי',  context: 'Konzentration in Bifolio bB3; auch medial belegt (f14v P.6)', en: { pred: 'chckhy= (diagnostic colophon)', context: 'concentrated in bifolio bB3; also attested medially (f14v P.6)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f14r', word: 'chckhy', require: 'colophon' }, { folio: 'f14v', word: 'chckhy', require: 'colophon', match: 'suffix' }]) },
  { type: 'II', pred: 'ykshol (y+k+shol)',  heb: 'יְ+כְּ+שׁוֹל',         context: 'ykchaiin→ycheor→ykchor→ykchy→ykaiin→ykshol: komplettes Paradigma, positiv + negativ belegt', en: { context: 'ykchaiin→ycheor→ykchor→ykchy→ykaiin→ykshol: complete paradigm, attested positively and negatively' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f15r', word: 'ykshol', require: 'paragraph', para: 'P.12' }]) },
  { type: 'II', pred: 'qotchor (Pupillenzeichen)', heb: 'קוֹ+תְּ+כֹּר',  context: 'qotchor·chaiin·chy·kol·daky=: positives Pupillen-Urteil; ophthalmologische Abschlussformel bB2', en: { pred: 'qotchor (pupil sign)', context: 'qotchor·chaiin·chy·kol·daky=: positive pupil verdict; ophthalmological closing formula bB2' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f15r', word: 'qotchor', require: 'paragraph', para: 'P.14' }]) },
  { type: 'II', pred: 'soloiin',            heb: 'שׁוֹ+לְ+עַיִן',        context: '„Arznei für das Auge“: höchste Heilarznei-Präzision im Gesamtkorpus; Gegenstück zu shoiin (f10v)', en: { context: '“remedy for the eye”: the most precise remedy term in the whole corpus; counterpart of shoiin (f10v)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f15v', word: 'soloiin', require: 'paragraph', para: 'P.11' }]) },
  { type: 'II', pred: 'cthor (vollständige Heilung)', heb: 'כְּ+תֹּר',  context: 'daiin·cthor·chol·chor=: cthor+chor = Heilung der Pupillenpathologie; positiver Abschluss Bifolio bB2', en: { pred: 'cthor (complete healing)', context: 'daiin·cthor·chol·chor=: cthor+chor = healing of the pupil pathology; positive close of bifolio bB2' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f15v', word: 'cthor',  require: 'exists', para: 'P.12' }]) },
  { type: 'II', pred: 'chaiin · ckhy · or · aiin (Prognose-Tetrade)', heb: 'Prognose-Tetrade',                        context: 'vollständiges hippokratisches Schema; kombinierter Test post-v7.4 → Typ II (v8.8), Einzelanker or/chaiin bleiben Typ I', en: { pred: 'chaiin · ckhy · or · aiin (prognosis tetrad)', heb: 'Prognosis tetrad', context: 'complete Hippocratic scheme; combined test after v7.4 → Type II (v8.8), the single anchors or/chaiin stay Type I' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f10r', word: 'chaiin', require: 'paragraph', para: 'P.4' }, { folio: 'f10r', word: 'ckhy', require: 'paragraph', para: 'P.4' }, { folio: 'f10r', word: 'or', require: 'paragraph', para: 'P.4' }, { folio: 'f10r', word: 'aiin', require: 'paragraph', para: 'P.4' }]) },
  { type: 'II', pred: 'dam (Quire B)',      heb: 'דָּם',              context: 'dol · dair · dam: Erstbeleg Blutpathologie in bB3; verbindet f14v mit f3r; post-v7.4 → Typ II (v8.8)', en: { context: 'dol · dair · dam: first attestation of blood pathology in bB3; links f14v with f3r; after v7.4 → Type II (v8.8)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f14v', word: 'dam', require: 'paragraph', para: 'P.8' }]) },
  { type: 'II', pred: 'shol medial · sheol final (R17 Zodiak)',     heb: 'שׁוֹל / שְׁאוֹל',                               context: 'identische Verteilung wie botanische Folios; Zodiak-Register post-v7.4 → Typ II (v8.8)', en: { pred: 'shol medial · sheol final (R17 zodiac)', context: 'same distribution as on the botanical folios; zodiac register after v7.4 → Type II (v8.8)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f72r1', word: 'shol', require: 'count', min: 2 }, { folio: 'f72r1', word: 'sheol', require: 'exists', match: 'prefix' }]) },
  { type: 'II', pred: 'f69r Stresstest — kosmologisches Rad-Diagramm, Currier-Sprache unklassifiziert (Quire J/X)',   heb: 'Mapping v8.0', context: 'Foliotyp: kosmologisches Rad-Diagramm, keine Botanik, kein {plant}-System, keine Currier-Sprachzuordnung; Mapping ohne Anpassung; f69r post-v7.4 → Typ II (v8.8)', en: { pred: 'f69r stress test: cosmological wheel diagram, Currier language unclassified (Quire J/X)', context: 'folio type: cosmological wheel diagram, no botany, no {plant} system, no Currier language assignment; mapping without adjustment; f69r after v7.4 → Type II (v8.8)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f69r', word: 'shol', require: 'colophon' }, { folio: 'f69r', word: 'sar', require: 'exists' }]) },
  { type: 'II', pred: 'otam · otam · chotam (R19/R35)',             heb: 'אוֹת+אָם · אוֹת+אָם · כֹּ+אוֹת+אָם',               context: 'einfach → ×2 → Komparativ ko+X; exaktes R35-Schema; semantisch kohärent: Zeichen der Mutter im Stier-dunkel-Kontext', en: { context: 'simple → ×2 → comparative ko+X; exact R35 scheme; semantically coherent: sign of the mother in the Taurus-dark context' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f72r1', word: 'otam', require: 'consecutive' }, { folio: 'f72r1', word: 'chotam', require: 'exists' }]) },
  { type: 'II', pred: 'okaly= / okal= Minimalpaar (R52a)',          heb: 'עַ+כָּל+יְ / עַ+כָּל',                             context: 'identischer Stamm okal mit und ohne -y-Suffix auf demselben Ring; beweist R52a: -y ist Status-Emphaticus-Marker, kein festes Wortbildungselement', en: { pred: 'okaly= / okal= minimal pair (R52a)', context: 'identical stem okal with and without the -y suffix on the same ring; demonstrates R52a: -y is a status emphaticus marker, not a fixed word-formation element' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f72r2', word: 'okal', require: 'exists' }, { folio: 'f72r2', word: 'okaly', require: 'exists' }]) },
  { type: 'II', pred: 'alef / otalef — Stier-Exklusivmarker',       heb: 'אָלֶף / אוֹת+אָלֶף',                             context: 'alef = Ochsenkopf-Piktogramm (Aleph-Ursprung); fehlt in f71r, f71v, f72r2; erste ikonographisch verankerte Buchstabenreferenz im Zodiak-Corpus', en: { pred: 'alef / otalef: Taurus-exclusive marker', context: 'alef = ox-head pictogram (origin of aleph); absent from f71r, f71v, f72r2; first iconographically anchored letter reference in the zodiac corpus' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f72r1', word: 'alef', require: 'exists', match: 'suffix' }, { folio: 'f72r1', word: 'otalef', require: 'exists' }]) },
  { type: 'II', pred: 'dar·dar-Dopplung (R36) in kosmologischem Register',      heb: 'דַּר·דַּר',                         context: 'R43 erfüllt: f18r + f69r = 2 Folios, 3 Gesamtbelege → R36 ★★★ validiert; Typ A (direkt adjacent) erstmals in kosmologischem Register belegt', en: { pred: 'dar·dar doubling (R36) in the cosmological register', context: 'R43 met: f18r + f69r = 2 folios, 3 attestations in total → R36 ★★★ validated; type A (directly adjacent) attested for the first time in the cosmological register' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f18r', word: 'dar', require: 'consecutive' }, { folio: 'f69r', word: 'dar', require: 'paragraph', para: 'R.17' }, { folio: 'f69r', word: 'dar', require: 'paragraph', para: 'R.22' }]) },
  { type: 'II', pred: 'oldam (f34r P.7) → sofortiger Folgebeleg auf f34v P.2',  heb: 'עַל+דָּם',                         context: 'ol+dam Erstbeleg f34r P.7 → unmittelbarer Folgebeleg auf dem Verso desselben Bifolios; R43-Frist binnen einer Sitzung erfüllt; post-v7.4 → Typ II (v8.8)', en: { pred: 'oldam (f34r P.7) → immediate follow-up attestation on f34v P.2', context: 'ol+dam first attested on f34r P.7 → immediate follow-up attestation on the verso of the same bifolio; R43 deadline met within one session; after v7.4 → Type II (v8.8)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f34r', word: 'oldam', require: 'paragraph', para: 'P.7' }, { folio: 'f34v', word: 'oldam', require: 'paragraph', para: 'P.2' }]) },
  { type: 'II', pred: 'Tanacetum f31r: dam im Schlusskolophon — Tanacetum = Blutfluss-Kraut (Macer floridus)',        heb: 'דָּם', context: 'Tanacetum parthenium ist im mittelalterlichen Kräuterbuch (Macer floridus) als Mittel gegen Menstruationsblutungen gelistet; botanische und textuelle Ebene konvergieren', en: { pred: 'Tanacetum f31r: dam in the closing colophon; Tanacetum = herb against bleeding (Macer floridus)', context: 'the medieval herbal (Macer floridus) lists Tanacetum parthenium as a remedy against menstrual bleeding; botanical and textual level converge' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f31r', word: 'dam', require: 'colophon', match: 'suffix' }]) },
  { type: 'II', pred: 'Gentiana f32v endet ol.sho.chy= — Gentiana als bitteres Diagnostikum (Scheol-Blässe-Formel)',  heb: 'עַל+שׁוֹ+כְּהִי', context: 'Enzian (Gentiana) gilt in der mittelalterlichen Pharmakologie als schweres Diagnostikum für lebensbedrohliche Zustände; Schlusskolophon spiegelt negative Prognose', en: { pred: 'Gentiana f32v ends ol.sho.chy=: gentian as a bitter diagnostic (Sheol pallor formula)', context: 'in medieval pharmacology gentian (Gentiana) counts as a grave diagnostic for life-threatening conditions; the closing colophon reflects a negative prognosis' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f32v', word: 'chy', require: 'colophon' }, { folio: 'f32v', word: 'ol', require: 'paragraph', para: 'P.11' }]) },
  { type: 'II', pred: 'Seseli libanotis f34v P.4: oldar.qoldar = intensivierte Wurzelformeln (dreistufiges Präfix)', heb: 'עַל+דְּ+אַר / וְ+עַל+דְּ+אַר', context: 'f34v (Seseli libanotis, Umbellifere): fibrös-knollige Wurzel ohne zoomorphe Ausformung; oldar/qoldar in P.4 belegt maximale Wurzel-Textintensivierung (qoldar = dreistufig) unabhängig von Zoomorphie; Bryonia-Deutung widerlegt (f34r-Audit)', en: { pred: 'Seseli libanotis f34v P.4: oldar.qoldar = intensified root formulas (three-step prefix)', context: 'f34v (Seseli libanotis, umbellifer): fibrous, tuberous root without zoomorphic shaping; oldar/qoldar in P.4 show the strongest root-text intensification (qoldar = three-step) independent of zoomorphism; Bryonia reading refuted (f34r audit)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f34v', word: 'oldar', require: 'paragraph', para: 'P.4' }, { folio: 'f34v', word: 'qoldar', require: 'paragraph', para: 'P.4' }]) },
  { type: 'II', pred: 'chotchy',            heb: 'כְּאוֹתכְּהִי',        context: 'Blässe-Termin bei Kältepflanze semantisch kohärent; die frühere Deutung als Scheol-Block-Abschluss hat keine Positionsgrundlage (Zeilenende 15 % bei 14 % Durchschnitt)', en: { context: 'pallor term on a cold plant semantically coherent; the earlier reading as end of a Sheol block has no positional basis (line end 15% against a 14% average)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f7r', word: 'chotchy', require: 'paragraph', para: 'P.7' }, { folio: 'f21v', word: 'chotchy', require: 'exists' }, { folio: 'f25r', word: 'chotchy', require: 'exists' }]) },
  { type: 'II', pred: 'tcheey',             heb: 'תְּחֵיי',           context: 't-Präfix + cheey-Stamm', en: { context: 't- prefix + cheey stem' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f7v', word: 'tcheey', require: 'colophon' }]) },
  { type: 'II', pred: 'lokaiin',            heb: 'לְ+עֹק+עַיִן',       context: 'Direktional "zum Auge"; f103r zwischen checkhy und shedy, therapeutischer Direktional-Kontext', en: { context: 'directional “to the eye”; f103r between checkhy and shedy, therapeutic directional context' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f8v', word: 'lokaiin', require: 'exists' }, { folio: 'f103r', word: 'lokaiin', require: 'exists' }]) },
  { type: 'II', pred: 'oram', heb: 'עַרָם', result: '✓ f33v P.11', context: 'Kolophon-terminal; finales Token vor =-Marker; C/H/U 3/4', en: { context: 'colophon-terminal; final token before the = marker; C/H/U 3/4' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f33v', word: 'oram', require: 'colophon' }, { folio: 'f33v', word: 'oram', require: 'terminal' }]) },
  { type: 'II', pred: 'ytam', heb: 'יְ+תָּם', result: '✓ f43r P.5 phrasenfinal', context: 'Abschlussform des Paragraphenblocks, korpusweit 7 von 13 H-Belegen an Phrasen- oder Paragraphengrenze', en: { result: '✓ f43r P.5 phrase-final', context: 'closing form of the paragraph block; corpus-wide 7 of 13 H attestations at a phrase or paragraph boundary' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f43r', word: 'ytam', require: 'lineEnd' }]) },
  { type: 'II', pred: 'odain', heb: 'עַ+דָּן', result: '✓ f43r P.9 paragraphenfinal', context: 'Parallelbildung zu chodain, dort mit derselben Stammbasis dain', en: { result: '✓ f43r P.9 paragraph-final', context: 'parallel formation to chodain, which has the same stem base dain' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f43r', word: 'odain', require: 'colophon' }]) },
  { type: 'II', pred: 'chedal', heb: 'כְּדַּל', result: '✓ f43v P.14 (5/5)', context: 'präfixlose Basisform der bereits gelisteten Erweiterung pchedal (p- + k- + dal); korpusweit 24 H-Layer-Belege über 19 Folios', en: { context: 'prefixless base form of the already listed extension pchedal (p- + k- + dal); 24 H-layer attestations across 19 folios corpus-wide' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f43v', word: 'chedal', require: 'exists' }]) },
  { type: 'II', pred: 'otytam', heb: 'אוֹת+תָּם', result: '✓ f45v P.5 (3/4) + f86v6 P.31 (2/2)', context: 'Vollständigkeitsterm tam im ot-Kompositum; auf f45v phrasenfinal (Grenztyp -)', en: { context: 'completeness term tam in the ot- compound; phrase-final on f45v (boundary type -)' },
    checks: /** @type {BacktestCheck[]} */ ([{ folio: 'f45v', word: 'otytam', require: 'lineEnd' }, { folio: 'f86v6', word: 'otytam', require: 'exists' }]) },
];

export const STATS = [
  { label: 'R1 qo-Nulltest f1r (0 qo- in 260 Token)', en: 'R1 qo zero test f1r (0 qo- in 260 tokens)', pct: 100, num: '260 / 260', color: 'var(--green)' },
];

/**
 * Display fields of a backtest entry in the requested locale.
 * @template {Record<string, any>} T
 * @param {T} t
 * @param {'en'|'de'} locale
 * @returns {T}
 */
export function localizedTest(t, locale) {
  return locale === 'en' && t.en ? { ...t, ...t.en } : t;
}
