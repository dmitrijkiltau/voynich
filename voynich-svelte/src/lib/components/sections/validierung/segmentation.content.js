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
    methodologyFootnote: 'Methodik: frequenzgewichtetes Byte-Pair-Encoding auf Zeichenebene, gefolgt von einem Vorwärts-/Rückwärts-Trie über die gelernten Bausteine (Erfolgstyp-Verzweigungsgrad nach Harris). Die Stammfamilien darunter clustern per Jaccard-Ähnlichkeit über Präfix-/Suffix-Kontextsets, mit vollständiger Verkettung (ein Stamm muss allen bereits im Cluster ähnlich sein, nicht nur einem) statt einfacher Verkettung über Zusammenhangskomponenten. Letzteres hat auf dem echten Korpus einen Großteil aller Stämme über lange Ähnlichkeitsketten in ein einziges, unlesbares Cluster gezogen. Keine separate normalisierte Übergangswahrscheinlichkeits-Matrix, denn das Kontextset trägt dasselbe Nachbarschaftssignal. Ein vollständiges MDL/EM-Kostenmodell (Morfessor-Stil) sowie ein Sprachabgleich per Simulated Annealing sind als Erweiterung denkbar, aber nicht Teil dieser Prüfung.',
    plain: {
      title: 'Morphem-Segmentierung: statistische Affix-Kandidaten',
      intro: 'Lernt rein aus der Vorkommenshäufigkeit im Korpus, an welchen Stellen Wörter am ehesten in Bausteine zerfallen: Zeichen werden iterativ zu den jeweils häufigsten benachbarten Paaren verschmolzen (Byte-Pair-Encoding), anschließend wird an jeder möglichen Wortgrenze gemessen, wie viele unterschiedliche Fortsetzungen im Korpus auftreten (Verzweigungsgrad). Ein hoher Verzweigungsgrad markiert eine wahrscheinliche Morphemgrenze. Die Kontrollen zeigen, wie viele solche Affixe dieselbe Methode auch in Texten ohne Botschaft findet.',
      tabs: { controls: 'Kontrollen' },
      stats: { merges: 'Gelernte Merges', prefixes: 'Auffällige Präfixe', suffixes: 'Auffällige Suffixe' },
      groups: { salient: 'Statistisch auffällige Kandidaten' },
      compare: {
        title: 'Kontrolle: gleich große Stichproben',
        intro: (/** @type {number} */ size, /** @type {number} */ support) => `Dieselbe Messung (gleiche Merges, gleicher Verzweigungsgrad) an Stichproben von je ${size} Token: eine Zufallsziehung aus dem Manuskript, Markov-2-Text mit den lokalen Zeichenstatistiken des Manuskripts und Naibbe-Chiffretext eines lateinischen Klartexts. Die Mindestbelege sind auf die Stichprobengröße skaliert (${support}).`,
        columns: { source: 'Text', size: 'Token', prefixes: 'Auffällige Präfixe', suffixes: 'Auffällige Suffixe' },
        rows: { voynich: 'Manuskript (Stichprobe)', markov: 'Markov-2-Text', naibbe: 'Naibbe-Chiffretext' },
        verdictAbove: 'Das Manuskript liefert mehr auffällige Affixe als beide Kontrollen: Die Affixstruktur ist kein bloßes Nebenprodukt von Byte-Pair-Encoding und Schwelle.',
        verdictWithin: 'Mindestens eine Kontrolle liefert ebenso viele auffällige Affixe wie das Manuskript: Der Verzweigungsgrad beschreibt hier die Methode, nicht den Text.',
      },
    },
    stems: {
      title: 'Stammfamilien',
      intro: 'Zieht die oben gefundenen, statistisch auffälligen Präfixe/Suffixe von jedem Wort ab; was übrig bleibt (der Stamm, z. B. che, cho, kai), wird nach gemeinsamem Kontext gruppiert: Stämme, die dieselben Präfixe vor sich, dieselben Suffixe nach sich und dieselbe Positionsrolle (Phrasen-/Paragraphenende, ggf. vor einem Pflanzenmarker) zulassen, bilden eine Familie.',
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
    methodologyFootnote: 'Method: frequency-weighted byte-pair encoding at glyph level, followed by a forward/backward trie over the learned units (successor-variety branching factor after Harris). The stem families below are clustered by Jaccard similarity over prefix/suffix context sets, with complete linkage (a stem must be similar to every stem already in the cluster, not just one) instead of single linkage over connected components. On the real corpus the latter pulled most stems through long similarity chains into a single, unreadable cluster. No separate normalized transition-probability matrix, since the context set carries the same neighbourhood signal. A full MDL/EM cost model (Morfessor style) and a language match via simulated annealing are conceivable extensions, but not part of this check.',
    plain: {
      title: 'Morpheme segmentation: statistical affix candidates',
      intro: 'Learns purely from corpus frequencies where words most likely split into building blocks: glyphs are iteratively merged into the most frequent adjacent pairs (byte-pair encoding), then at every possible word boundary it measures how many different continuations occur in the corpus (branching factor). A high branching factor marks a likely morpheme boundary. The controls show how many such affixes the same method also finds in texts without a message.',
      tabs: { controls: 'Controls' },
      stats: { merges: 'Learned merges', prefixes: 'Salient prefixes', suffixes: 'Salient suffixes' },
      groups: { salient: 'Statistically salient candidates' },
      compare: {
        title: 'Control: equally sized samples',
        intro: (/** @type {number} */ size, /** @type {number} */ support) => `The same measurement (same merges, same branching factor) on samples of ${size} tokens each: a random draw from the manuscript, order-2 Markov text with the manuscript's local glyph statistics and Naibbe ciphertext of a Latin plaintext. The minimum occurrences are scaled to the sample size (${support}).`,
        columns: { source: 'Text', size: 'Tokens', prefixes: 'Salient prefixes', suffixes: 'Salient suffixes' },
        rows: { voynich: 'Manuscript (sample)', markov: 'Markov-2 text', naibbe: 'Naibbe ciphertext' },
        verdictAbove: 'The manuscript yields more salient affixes than both controls: the affix structure is not a mere by-product of byte-pair encoding and the threshold.',
        verdictWithin: 'At least one control yields as many salient affixes as the manuscript: here the branching factor describes the method, not the text.',
      },
    },
    stems: {
      title: 'Stem families',
      intro: 'Strips the statistically salient prefixes/suffixes found above from every word; what remains (the stem, e.g. che, cho, kai) is grouped by shared context: stems that take the same prefixes before them, the same suffixes after them and the same positional role (phrase/paragraph end, possibly before a plant marker) form a family.',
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
