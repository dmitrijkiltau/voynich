/**
 * Bilingual segmentation chrome used by SegmentationSection. Resolve via
 * {@link segmentationContent}.
 */
export const SEGMENTATION_CONTENT = {
  de: {
    title: 'Morphem-Segmentierung — statistischer Gegencheck',
    tabs: {
      affixes: 'Präfixe/Suffixe',
    },
    intro: 'Lernt rein aus der Vorkommenshäufigkeit im Korpus, an welchen Stellen Wörter am ehesten in Bausteine zerfallen: Zeichen werden iterativ zu den jeweils häufigsten benachbarten Paaren verschmolzen (Byte-Pair-Encoding), anschließend wird an jeder möglichen Wortgrenze gemessen, wie viele unterschiedliche Fortsetzungen im Korpus auftreten (Verzweigungsgrad). Ein hoher Verzweigungsgrad markiert eine wahrscheinliche Morphemgrenze. Die so — ganz ohne Hebräisch-Hypothese — gefundenen Kandidaten werden anschließend gegen die von Hand erschlossene Präfix-/Suffix-Tabelle abgeglichen: Bestätigt reine Statistik unabhängig dieselben Grenzen?',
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
      warn: (rate, novel) => `${rate}% der von Hand erschlossenen Präfixe/Suffixe zeigen einen auffälligen Verzweigungsgrad, bei ${novel} weiteren Formen über derselben Schwelle — teilweise verträglich, weitere Prüfung sinnvoll.`,
      /** @param {number} rate */
      fail: rate => `Nur ${rate}% Übereinstimmung — die Statistik stützt die Grammatiktabelle in ihrer aktuellen Form nicht.`,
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
    methodologyFootnote: 'Methodik: frequenzgewichtetes Byte-Pair-Encoding auf Zeichenebene, gefolgt von einem Vorwärts-/Rückwärts-Trie über die gelernten Bausteine (Erfolgstyp-Verzweigungsgrad nach Harris). Die Stammfamilien darunter clustern per Jaccard-Ähnlichkeit über Präfix-/Suffix-Kontextsets, mit vollständiger Verkettung (ein Stamm muss allen bereits im Cluster ähnlich sein, nicht nur einem) statt einfacher Verkettung über Zusammenhangskomponenten — Letzteres hat auf dem echten Korpus einen Großteil aller Stämme über lange Ähnlichkeitsketten in ein einziges, unlesbares Cluster gezogen. Keine separate normalisierte Übergangswahrscheinlichkeits-Matrix — das Kontextset trägt dasselbe Nachbarschaftssignal. Ein vollständiges MDL/EM-Kostenmodell (Morfessor-Stil) sowie ein Sprachabgleich per Simulated Annealing sind als Erweiterung denkbar, aber nicht Teil dieser Prüfung.',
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
    title: 'Morpheme segmentation — statistical cross-check',
    tabs: {
      affixes: 'Prefixes/suffixes',
    },
    intro: 'Learns purely from corpus frequencies where words most likely split into building blocks: glyphs are iteratively merged into the most frequent adjacent pairs (byte-pair encoding), then at every possible word boundary it measures how many different continuations occur in the corpus (branching factor). A high branching factor marks a likely morpheme boundary. The candidates found this way — without any Hebrew hypothesis — are then matched against the hand-derived prefix/suffix table: does pure statistics independently confirm the same boundaries?',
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
      warn: (rate, novel) => `${rate}% of the hand-derived prefixes/suffixes show a salient branching factor, with ${novel} further forms above the same threshold — partly compatible, further checking advisable.`,
      /** @param {number} rate */
      fail: rate => `Only ${rate}% agreement — the statistics do not support the grammar table in its current form.`,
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
    methodologyFootnote: 'Method: frequency-weighted byte-pair encoding at glyph level, followed by a forward/backward trie over the learned units (successor-variety branching factor after Harris). The stem families below are clustered by Jaccard similarity over prefix/suffix context sets, with complete linkage (a stem must be similar to every stem already in the cluster, not just one) instead of single linkage over connected components — on the real corpus the latter pulled most stems through long similarity chains into a single, unreadable cluster. No separate normalized transition-probability matrix — the context set carries the same neighbourhood signal. A full MDL/EM cost model (Morfessor style) and a language match via simulated annealing are conceivable extensions, but not part of this check.',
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
