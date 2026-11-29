import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual segmentation chrome used by SegmentationSection. Resolve via
 * {@link segmentationContent}.
 */
export const SEGMENTATION_CONTENT = {
  de: {
    title: 'Affix-Tabelle: statistischer Gegencheck',
    tabs: {
      affixes: 'Präfixe/Suffixe',
    },
    intro: `Die statistisch auffälligen Affix-Kandidaten der <a href="${linkFor('de', '/validation?check=segmentation')}">Segmentierung</a> (Byte-Pair-Encoding, Verzweigungsgrad), gefunden ohne Hebräisch-Hypothese, werden gegen die von Hand erschlossene Präfix-/Suffix-Tabelle des archivierten Modells abgeglichen: Bestätigt reine Statistik unabhängig dieselben Grenzen?`,
    note: 'Heuristische Näherung über eine Verzweigungsgrad-Schwelle, kein vollständiges informationstheoretisches Kostenmodell.',
    controls: {
      mergesLabel: 'Merges',
      branchingLabel: 'Min. Verzweigungsgrad',
      supportLabel: 'Min. Belege',
      train: 'Neu trainieren',
      training: 'Training läuft…',
    },
    stats: {
      merges: 'Gelernte Merges',
      confirmed: 'Bestätigte Affixe',
      novel: 'Neue Kandidaten',
      matchRate: 'Übereinstimmung',
    },
    verdicts: {
      /** @param {number} rate @param {number} novel */
      ok: (rate, novel) => `${rate}% der von Hand erschlossenen Präfixe/Suffixe zeigen unabhängig einen auffälligen Verzweigungsgrad im Korpus. Die Schwelle ist allerdings wenig trennscharf: Sie lässt zusätzlich ${novel} weitere Formen passieren. Die Grammatiktabelle ist mit der Statistik verträglich, die Statistik wählt aber nicht gezielt diese Affixe aus.`,
      /** @param {number} rate @param {number} novel */
      warn: (rate, novel) => `${rate}% der von Hand erschlossenen Präfixe/Suffixe zeigen einen auffälligen Verzweigungsgrad, bei ${novel} weiteren Formen über derselben Schwelle. Teilweise verträglich, weitere Prüfung sinnvoll.`,
      /** @param {number} rate */
      fail: rate => `Nur ${rate}% Übereinstimmung. Die Statistik stützt die Grammatiktabelle in ihrer aktuellen Form nicht.`,
    },
    stackChart: {
      buckets: ['Bestätigt', 'Neu', 'Statistisch unauffällig'],
      metaLabel: 'Gesamt',
      aria: 'Affix-Kandidaten je Position: bestätigt, neu, statistisch unauffällig',
    },
    groups: {
      confirmed: 'Bestätigte Kandidaten (Statistik + Grammatiktabelle)',
      novel: 'Neue Kandidaten (statistisch auffällig, noch nicht in der Grammatiktabelle)',
      unconfirmed: 'Statistisch unauffällig (in der Grammatiktabelle, aber ohne Verzweigungsgrad-Spitze)',
    },
    columns: {
      form: 'Form',
      branching: 'Verzweigungsgrad',
      support: 'Belege',
    },
    positionGroups: {
      prefix: 'Präfixe',
      suffix: 'Suffixe',
    },
    /** @param {number} n */
    more: n => `+${n} mehr`,
    less: 'weniger anzeigen',
    empty: 'Keine Kandidaten über der aktuellen Schwelle.',
    methodologyFootnote: 'Frequenzgewichtetes Byte-Pair-Encoding auf Zeichenebene, dann der Verzweigungsgrad nach Harris auf einem Vorwärts- und Rückwärts-Trie. Stammfamilien: Jaccard-Ähnlichkeit der Affixkontexte mit vollständiger Verkettung; einfache Verkettung zog die meisten Stämme in ein Cluster. Kein Kostenmodell (MDL, Morfessor), kein Sprachabgleich.',
    plain: {
      title: 'Morphem-Segmentierung: statistische Affix-Kandidaten',
      intro: 'Wo zerfallen Wörter? Häufige Zeichenpaare werden verschmolzen (Byte-Pair-Encoding); eine Grenze mit vielen verschiedenen Fortsetzungen (Verzweigungsgrad) ist eine wahrscheinliche Morphemgrenze. Die Kontrollen wenden dieselbe Methode auf Texte ohne Botschaft an.',
      tabs: { controls: 'Kontrollen' },
      stats: { merges: 'Gelernte Merges', prefixes: 'Auffällige Präfixe', suffixes: 'Auffällige Suffixe' },
      groups: { salient: 'Statistisch auffällige Kandidaten' },
      compare: {
        title: 'Kontrolle: gleich große Stichproben',
        intro: (/** @type {number} */ size, /** @type {number} */ support) => `Gleiche Merges und Schwelle auf Stichproben von je ${size} Token. Die Mindestbelege sind auf die Größe skaliert (${support}).`,
        columns: { source: 'Text', size: 'Token', prefixes: 'Auffällige Präfixe', suffixes: 'Auffällige Suffixe' },
        rows: { voynich: 'Manuskript (Stichprobe)', markov: 'Markov-2-Text', naibbe: 'Naibbe-Chiffretext' },
        verdictAbove: 'Das Manuskript liefert mehr auffällige Affixe als beide Kontrollen: Die Affixstruktur ist kein bloßes Nebenprodukt von Byte-Pair-Encoding und Schwelle.',
        verdictWithin: 'Mindestens eine Kontrolle liefert ebenso viele auffällige Affixe wie das Manuskript: Der Verzweigungsgrad beschreibt hier die Methode, nicht den Text.',
      },
    },
    stems: {
      title: 'Stammfamilien',
      intro: 'Auffällige Affixe werden von jedem Wort abgezogen. Stämme mit gemeinsamen Präfixen, Suffixen und Positionen (Phrasen- oder Absatzende) bilden eine Familie.',
      controls: {
        similarityLabel: 'Min. Ähnlichkeit',
        stemSupportLabel: 'Min. Stamm-Belege',
        excludeSuffixDominantLabel: 'Suffix-Kandidaten ausschließen',
        suffixDominanceLabel: 'ab Suffixanteil',
      },
      stats: {
        clusters: 'Gefundene Familien',
        avgSize: 'Ø Familiengröße',
        suffixCandidates: 'Ausgeschlossene Suffix-Kandidaten',
      },
      columns: {
        stems: 'Stämme',
        prefixes: 'Gemeinsame Präfixe',
        suffixes: 'Gemeinsame Suffixe',
        boundaryTags: 'Gemeinsame Positionsrolle',
        support: 'Belege',
        examples: 'Beispiele',
      },
      /** @param {number} n @param {number} size */
      cardTitle: (n, size) => `Familie ${n} (${size} Stämme)`,
      empty: 'Keine Familien über der aktuellen Schwelle gefunden.',
    },
  },
  en: {
    title: 'Affix table: statistical cross-check',
    tabs: {
      affixes: 'Prefixes/suffixes',
    },
    intro: `The statistically salient affix candidates of the <a href="${linkFor('en', '/validation?check=segmentation')}">segmentation</a> (byte-pair encoding, branching factor), found without any Hebrew hypothesis, are matched against the hand-derived prefix/suffix table of the archived model: does pure statistics independently confirm the same boundaries?`,
    note: 'Heuristic approximation via a branching-factor threshold, not a full information-theoretic cost model.',
    controls: {
      mergesLabel: 'Merges',
      branchingLabel: 'Min. branching factor',
      supportLabel: 'Min. occurrences',
      train: 'Retrain',
      training: 'Training…',
    },
    stats: {
      merges: 'Learned merges',
      confirmed: 'Confirmed affixes',
      novel: 'New candidates',
      matchRate: 'Agreement',
    },
    verdicts: {
      /** @param {number} rate @param {number} novel */
      ok: (rate, novel) => `${rate}% of the hand-derived prefixes/suffixes independently show a salient branching factor in the corpus. The threshold is not very selective, though: it also lets ${novel} further forms through. The grammar table is compatible with the statistics, but the statistics do not specifically single out these affixes.`,
      /** @param {number} rate @param {number} novel */
      warn: (rate, novel) => `${rate}% of the hand-derived prefixes/suffixes show a salient branching factor, with ${novel} further forms above the same threshold. Partly compatible, further checking advisable.`,
      /** @param {number} rate */
      fail: rate => `Only ${rate}% agreement. The statistics do not support the grammar table in its current form.`,
    },
    stackChart: {
      buckets: ['Confirmed', 'New', 'Statistically unremarkable'],
      metaLabel: 'Total',
      aria: 'Affix candidates per position: confirmed, new, statistically unremarkable',
    },
    groups: {
      confirmed: 'Confirmed candidates (statistics + grammar table)',
      novel: 'New candidates (statistically salient, not yet in the grammar table)',
      unconfirmed: 'Statistically unremarkable (in the grammar table, but without a branching-factor peak)',
    },
    columns: {
      form: 'Form',
      branching: 'Branching factor',
      support: 'Occurrences',
    },
    positionGroups: {
      prefix: 'Prefixes',
      suffix: 'Suffixes',
    },
    /** @param {number} n */
    more: n => `+${n} more`,
    less: 'show less',
    empty: 'No candidates above the current threshold.',
    methodologyFootnote: 'Frequency-weighted byte-pair encoding on glyphs, then the branching factor after Harris on a forward and backward trie. Stem families: Jaccard similarity of affix contexts with complete linkage; single linkage pulled most stems into one cluster. No cost model (MDL, Morfessor), no language matching.',
    plain: {
      title: 'Morpheme segmentation: statistical affix candidates',
      intro: 'Where do words split? Frequent glyph pairs are merged (byte-pair encoding); a boundary with many different continuations (branching factor) is a likely morpheme boundary. The controls run the same method on texts without a message.',
      tabs: { controls: 'Controls' },
      stats: { merges: 'Learned merges', prefixes: 'Salient prefixes', suffixes: 'Salient suffixes' },
      groups: { salient: 'Statistically salient candidates' },
      compare: {
        title: 'Control: equally sized samples',
        intro: (/** @type {number} */ size, /** @type {number} */ support) => `Same merges and threshold on samples of ${size} tokens each. Minimum occurrences are scaled to the size (${support}).`,
        columns: { source: 'Text', size: 'Tokens', prefixes: 'Salient prefixes', suffixes: 'Salient suffixes' },
        rows: { voynich: 'Manuscript (sample)', markov: 'Markov-2 text', naibbe: 'Naibbe ciphertext' },
        verdictAbove: 'The manuscript yields more salient affixes than both controls: the affix structure is not a mere by-product of byte-pair encoding and the threshold.',
        verdictWithin: 'At least one control yields as many salient affixes as the manuscript: here the branching factor describes the method, not the text.',
      },
    },
    stems: {
      title: 'Stem families',
      intro: 'Salient affixes are stripped from every word. Stems sharing prefixes, suffixes and positions (phrase or paragraph end) form a family.',
      controls: {
        similarityLabel: 'Min. similarity',
        stemSupportLabel: 'Min. stem occurrences',
        excludeSuffixDominantLabel: 'Exclude suffix candidates',
        suffixDominanceLabel: 'from suffix share',
      },
      stats: {
        clusters: 'Families found',
        avgSize: 'Ø family size',
        suffixCandidates: 'Excluded suffix candidates',
      },
      columns: {
        stems: 'Stems',
        prefixes: 'Shared prefixes',
        suffixes: 'Shared suffixes',
        boundaryTags: 'Shared positional role',
        support: 'Occurrences',
        examples: 'Examples',
      },
      /** @param {number} n @param {number} size */
      cardTitle: (n, size) => `Family ${n} (${size} stems)`,
      empty: 'No families found above the current threshold.',
    },
  },
};

/**
 * Resolve the segmentation content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof SEGMENTATION_CONTENT.en}
 */
export function segmentationContent(locale = 'de') {
  return SEGMENTATION_CONTENT[locale] ?? SEGMENTATION_CONTENT.de;
}
