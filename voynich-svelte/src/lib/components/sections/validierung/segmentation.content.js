export const SEGMENTATION_CONTENT = {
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
      excludeSuffixDominantLabel: 'Suffix-dominante Einheiten ausschließen',
      suffixDominanceLabel: 'Suffix-Dominanz-Schwelle',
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
};
