/**
 * Bilingual chrome of the hapax check (HapaxSection). Resolve via {@link hapaxContent}.
 * Verdict logic and the numbers live in hapax.utils.js.
 */
export const HAPAX_CONTENT = {
  de: {
    title: 'Hapax-Check',
    intro: 'Hapaxe sind Typen mit genau einem Vorkommen im Korpus (OP16). Der Check prüft, ob sie Namen sein könnten. Namen stünden dort, wo Namen zu erwarten sind (Labels, Absatzanfang), und wären keine Varianten häufiger Wörter. Gelesen wird der Mehrheitskonsens mit sicheren Tokens.',
    note: (/** @type {number} */ seed, /** @type {number} */ shuffles) => `Jede Aussage steht neben ihrer Kontrolle. Der Positions-Shuffle verteilt dieselben Tokens zufällig auf dieselben Positionen (${shuffles} Durchläufe, Seed ${seed}); ein Markov-2-Text gleicher Größe ist die Kontrolle für die Form.`,
    computing: 'Wird berechnet …',
    tabs: { test: 'Test', names: 'Namenskandidaten', list: 'Alle Hapaxe' },
    chart: {
      position: { above: 'Beobachtet, außerhalb des Kontrollbands', within: 'Beobachtet, innerhalb', band: 'Kontrollband', control: 'Mittel der Kontrolle', axis: 'Hapax-Anteil der Tokens', aria: 'Hapax-Anteil nach Position gegen das Kontrollband' },
      form: { hapax: 'Hapax-Typen', other: 'Gleich lange Nicht-Hapaxe', axis: 'Ø Editierabstand zum nächsten häufigen Typ', aria: 'Editierabstand von Hapaxen und Nicht-Hapaxen zum nächsten häufigen Typ, Manuskript und Kontrolle' },
    },
    specimen: { title: 'Hapaxe in Labels', all: 'Alle Namenskandidaten' },
    names: {
      intro: 'Hapaxe in Labels und am Absatzanfang, gesetzt in der Voynich-Schrift. Jede Kachel öffnet das Folio.',
      kindLabel: 'Fundort',
      kinds: { all: 'Alle', label: 'Labels', start: 'Absatzanfang' },
      count: (/** @type {number} */ shown, /** @type {number} */ total) => `${shown} von ${total} Namenskandidaten`,
      more: 'Mehr anzeigen',
      empty: 'Keine Namenskandidaten für diesen Filter.',
      open: (/** @type {string} */ folio) => `Folio ${folio} öffnen`,
    },
    headline: {
      hapaxTypes: 'Hapax-Typen',
      share: 'Anteil an allen Typen',
      label: 'Hapax-Anteil in Labels',
      start: 'Hapax-Anteil am Absatzanfang',
    },
    position: {
      title: 'Position: Hapax-Anteil der Tokens',
      columns: ['Position', 'Tokens', 'Hapax-Anteil', 'Kontrolle', 'Kontrollband', 'Urteil'],
      rows: {
        label: 'Labels',
        start: 'Absatzanfang',
        startPlain: 'Absatzanfang ohne Galgenanfang',
        other: 'Fließtext sonst',
        lineFirst: 'Zeilenanfang (ohne Absatzanfang)',
        lineLast: 'Zeilenende',
        lineMid: 'Zeilenmitte',
      },
      controlShuffle: 'Shuffle',
      controlBaseline: 'Fließtext ohne Galgenanfang',
      verdicts: { above: 'über der Kontrolle', below: 'unter der Kontrolle', within: 'innerhalb der Kontrolle', reference: 'Referenz' },
      note: 'Absatzanfang ist das erste Token eines Absatzes im Fließtext. Die Zeile ohne Galgenanfang schließt Wörter aus, die mit k, t, p, f oder einer Bank-Ligatur beginnen, weil die großen Initialen ungleich transkribiert werden; ihre Kontrolle ist der Hapax-Anteil des übrigen Fließtexts ohne Galgenanfang (obere Grenze des 95-%-Intervalls). Die letzten drei Zeilen teilen den übrigen Fließtext nach der Position in der Zeile (Absatzanfänge bleiben eigene Zeile, Zeilen mit nur einem Token zählen für keine der drei). Ein Zeilenrand sagt nichts über die Bedeutung: Der Shuffle zeigt nur, dass Hapaxe an den Rändern häufiger und in der Mitte seltener sind, als es die Verteilung der Tokens erwarten lässt. Handgeschriebene mittelhochdeutsche Prosa zeigt eine Häufung ähnlicher Höhe; sie ist an Zeilenrändern nicht manuskriptspezifisch (siehe OP16).',
    },
    form: {
      title: 'Form: Abstand zum nächsten häufigen Typ',
      intro: (/** @type {number} */ frequent, /** @type {number} */ cap) => `Editierabstand zum nächsten Typ mit mindestens ${frequent} Vorkommen, gedeckelt bei ${cap}. Jeder Hapax steht neben einem gleich langen Typ mit 2 bis ${frequent - 1} Vorkommen.`,
      columns: ['Text', 'Hapax-Typen (∅ Abstand)', 'Gleich lange Nicht-Hapaxe (∅ Abstand)', 'Differenz', 'Stichprobe'],
      rows: { real: 'Manuskript', control: 'Markov-2-Kontrolle' },
      note: 'Hapaxe, die sich stärker von häufigen Wörtern unterscheiden als Nicht-Hapaxe, wären nicht einfach Varianten davon. Das zählt nur, wenn der Abstand deutlich über dem der Kontrolle liegt.',
    },
    verdict: {
      title: 'Befund',
      names: 'Hapaxe häufen sich in Labels oder am Absatzanfang über dem Kontrollband, ihre Form unterscheidet sich aber nicht über die Kontrolle hinaus von der häufiger Wörter. Das passt zu Namen an diesen Stellen und zu Varianten im übrigen Text. Es beweist keine Namen.',
      form: 'Hapaxe unterscheiden sich in der Form stärker von häufigen Wörtern, als die Kontrolle erwarten lässt: Sie sind nicht einfach Varianten häufiger Wörter.',
      none: 'Weder eine Häufung an Namenspositionen noch ein Formunterschied: Die Namenshypothese findet in diesen Daten keine Stütze.',
      startsKept: 'Der Überschuss am Absatzanfang bleibt ohne Wörter mit Galgenanfang bestehen; die großen Initialen erklären ihn nicht.',
      startsLost: 'Der Überschuss am Absatzanfang verschwindet ohne Wörter mit Galgenanfang; er kann von den großen Initialen kommen.',
    },
    classes: 'Namenskandidat: Hapax in einem Label oder am Absatzanfang. Variantenkandidat: Hapax im übrigen Fließtext. Hapaxe anderer Register (Sterne, Ringe, Randtext) werden nicht eingestuft.',
    list: {
      registerLabel: 'Register',
      registers: { all: 'Alle', label: 'Labels', text: 'Fließtext', other: 'Andere' },
      startLabel: 'Position',
      starts: { all: 'Alle', start: 'Absatzanfang' },
      search: 'EVA suchen',
      searchLabel: 'Suche',
      count: (/** @type {number} */ shown, /** @type {number} */ total) => `${shown} von ${total} Hapaxen`,
      more: 'Mehr anzeigen',
      empty: 'Keine Hapaxe für diese Filter.',
      columns: { eva: 'EVA', folio: 'Folio', locus: 'Locus', register: 'Register', position: 'Position', length: 'Länge', nearest: 'Nächster häufiger Typ', cls: 'Einstufung' },
      registerNames: { label: 'Label', text: 'Fließtext', other: 'Andere' },
      positionNames: { start: 'Absatzanfang', other: 'sonst' },
      classNames: { name: 'Namenskandidat', variant: 'Variantenkandidat' },
      atLeast: (/** @type {number} */ n) => `≥ ${n}`,
    },
  },
  en: {
    title: 'Hapax check',
    intro: 'Hapaxes are types with exactly one occurrence in the corpus (OP16). The check asks whether they could be names. Names would stand where names are expected (labels, paragraph openers) and would not be variants of frequent words. It reads the majority consensus with certain tokens only.',
    note: (/** @type {number} */ seed, /** @type {number} */ shuffles) => `Every statement stands next to its control. The position shuffle spreads the same tokens randomly over the same positions (${shuffles} runs, seed ${seed}); Markov-2 text of the same size is the control for form.`,
    computing: 'Computing …',
    tabs: { test: 'Test', names: 'Name candidates', list: 'All hapaxes' },
    chart: {
      position: { above: 'Observed, outside the control band', within: 'Observed, inside', band: 'Control band', control: 'Control mean', axis: 'Hapax share of tokens', aria: 'Hapax share by position against the control band' },
      form: { hapax: 'Hapax types', other: 'Same-length non-hapaxes', axis: 'Mean edit distance to the nearest frequent type', aria: 'Edit distance of hapaxes and non-hapaxes to the nearest frequent type, manuscript and control' },
    },
    specimen: { title: 'Hapaxes in labels', all: 'All name candidates' },
    names: {
      intro: 'Hapaxes in labels and at paragraph starts, set in the Voynich script. Each tile opens its folio.',
      kindLabel: 'Found in',
      kinds: { all: 'All', label: 'Labels', start: 'Paragraph start' },
      count: (/** @type {number} */ shown, /** @type {number} */ total) => `${shown} of ${total} name candidates`,
      more: 'Show more',
      empty: 'No name candidates for this filter.',
      open: (/** @type {string} */ folio) => `Open folio ${folio}`,
    },
    headline: {
      hapaxTypes: 'Hapax types',
      share: 'Share of all types',
      label: 'Hapax share in labels',
      start: 'Hapax share at paragraph start',
    },
    position: {
      title: 'Position: hapax share of tokens',
      columns: ['Position', 'Tokens', 'Hapax share', 'Control', 'Control band', 'Verdict'],
      rows: {
        label: 'Labels',
        start: 'Paragraph start',
        startPlain: 'Paragraph start without gallows start',
        other: 'Other running text',
        lineFirst: 'Line start (not paragraph start)',
        lineLast: 'Line end',
        lineMid: 'Line middle',
      },
      controlShuffle: 'Shuffle',
      controlBaseline: 'Running text without gallows start',
      verdicts: { above: 'above the control', below: 'below the control', within: 'within the control', reference: 'reference' },
      note: 'Paragraph start is the first token of a paragraph in running text. The row without a gallows start leaves out words beginning with k, t, p, f or a bench ligature, because the large initials are transcribed unevenly; its control is the hapax share of the remaining running text without a gallows start (upper limit of the 95% interval). The last three rows split the remaining running text by position in the line (paragraph starts stay their own row, lines with a single token count for none of the three). A line edge says nothing about meaning: the shuffle only shows that hapaxes are more frequent at the edges and rarer in the middle than the token distribution leads one to expect. Handwritten Middle High German prose shows a pile-up of similar size; at line edges it is not specific to the manuscript (see OP16).',
    },
    form: {
      title: 'Form: distance to the nearest frequent type',
      intro: (/** @type {number} */ frequent, /** @type {number} */ cap) => `Edit distance to the nearest type with at least ${frequent} occurrences, capped at ${cap}. Every hapax is paired with a type of the same length that has 2 to ${frequent - 1} occurrences.`,
      columns: ['Text', 'Hapax types (mean distance)', 'Same-length non-hapaxes (mean distance)', 'Difference', 'Sample'],
      rows: { real: 'Manuscript', control: 'Markov-2 control' },
      note: 'Hapaxes that differ from frequent words more than non-hapaxes do would not simply be variants of them. This counts only when the gap is clearly above the control\'s.',
    },
    verdict: {
      title: 'Finding',
      names: 'Hapaxes cluster in labels or at paragraph starts above the control band, but their form does not differ from frequent words beyond the control. That fits names at those places and variants in the rest of the text. It does not prove names.',
      form: 'Hapaxes differ in form from frequent words more than the control predicts: they are not simply variants of frequent words.',
      none: 'Neither a cluster at name positions nor a difference in form: the name hypothesis finds no support in this data.',
      startsKept: 'The excess at paragraph starts remains without words that begin with a gallows; the large initials do not explain it.',
      startsLost: 'The excess at paragraph starts disappears without words that begin with a gallows; it may come from the large initials.',
    },
    classes: 'Name candidate: hapax in a label or at a paragraph start. Variant candidate: hapax in the rest of the running text. Hapaxes of other registers (stars, rings, margin text) are not classified.',
    list: {
      registerLabel: 'Register',
      registers: { all: 'All', label: 'Labels', text: 'Running text', other: 'Other' },
      startLabel: 'Position',
      starts: { all: 'All', start: 'Paragraph start' },
      search: 'Search EVA',
      searchLabel: 'Search',
      count: (/** @type {number} */ shown, /** @type {number} */ total) => `${shown} of ${total} hapaxes`,
      more: 'Show more',
      empty: 'No hapaxes for these filters.',
      columns: { eva: 'EVA', folio: 'Folio', locus: 'Locus', register: 'Register', position: 'Position', length: 'Length', nearest: 'Nearest frequent type', cls: 'Class' },
      registerNames: { label: 'Label', text: 'Running text', other: 'Other' },
      positionNames: { start: 'Paragraph start', other: 'other' },
      classNames: { name: 'Name candidate', variant: 'Variant candidate' },
      atLeast: (/** @type {number} */ n) => `≥ ${n}`,
    },
  },
};

/**
 * Resolve the hapax check chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof HAPAX_CONTENT.en}
 */
export function hapaxContent(locale = 'de') {
  return HAPAX_CONTENT[locale] ?? HAPAX_CONTENT.de;
}
