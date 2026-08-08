/**
 * Bilingual manuscript-history content for the homepage. Resolve via
 * {@link historyContent}.
 */
export const HISTORY_CONTENT = {
  de: {
    title: 'Geschichte des Manuskripts',
    description: 'Von den Pergamentwerkstätten des 15. Jahrhunderts bis zur digitalen Analyse im 21. Jahrhundert.',
    milestones: [
      {
        years: '1404–1438',
        title: 'Entstehung des Pergaments',
        textHtml:
          'Radiokarbondatierung von vier Pergamentproben (Folios 8, 26, 47, 68) an der University of Arizona (2009) ergibt übereinstimmend diesen Zeitraum. Tinten- und Pigmentanalysen bestätigen Materialien, die zum frühen 15. Jahrhundert passen — eine moderne Fälschung gilt damit als unwahrscheinlich. Stilistische Merkmale der Illustrationen deuten auf einen Entstehungsort in Norditalien.',
      },
      {
        years: '1576–1612',
        title: 'Am Hof Rudolfs II.',
        textHtml:
          'Ein überlieferter Begleitbrief nennt Kaiser Rudolf II. als frühen Besitzer, angeblich erworben für 600 Dukaten. Die Herkunft davor bleibt unbekannt; die Besitzgeschichte zwischen dem 17. und frühen 20. Jahrhundert ist lückenhaft dokumentiert.',
      },
      {
        years: '1912',
        title: 'Wiederentdeckung durch Wilfrid Voynich',
        textHtml:
          'Der Antiquar Wilfrid M. Voynich erwirbt den Codex aus dem Bestand des Jesuitenkollegs Villa Mondragone bei Frascati. Ein Verkauf zum geforderten Preis von rund 100.000 US-Dollar kommt zu Lebzeiten nicht zustande.',
      },
      {
        years: '1930–1969',
        title: 'Zwischenstationen',
        textHtml:
          'Nach Voynichs Tod verbleibt das Manuskript zunächst bei Ethel Voynich, später im Nachlass ihrer Sekretärin, bevor es über den Antiquar H. P. Kraus weitergegeben wird.',
      },
      {
        years: '1969–heute',
        title: 'Beinecke Library, Yale',
        textHtml:
          'Übergabe an die Beinecke Rare Book & Manuscript Library der Yale University. Die digitalisierten Seiten zählen seither zu den meistaufgerufenen Beständen der Bibliothek — entziffert ist der Text bis heute nicht.',
      },
    ],
  },
  en: {
    title: 'History of the manuscript',
    description: 'From 15th-century parchment workshops to digital analysis in the 21st century.',
    milestones: [
      {
        years: '1404–1438',
        title: 'Creation of the parchment',
        textHtml:
          'Radiocarbon dating of four parchment samples (folios 8, 26, 47, 68) at the University of Arizona (2009) consistently yields this period. Ink and pigment analyses confirm materials consistent with the early 15th century — a modern forgery is therefore considered unlikely. Stylistic features of the illustrations point to a place of origin in northern Italy.',
      },
      {
        years: '1576–1612',
        title: 'At the court of Rudolf II',
        textHtml:
          'A surviving accompanying letter names Emperor Rudolf II as an early owner, supposedly acquired for 600 ducats. Its earlier provenance remains unknown; the ownership record between the 17th and early 20th century is poorly documented.',
      },
      {
        years: '1912',
        title: 'Rediscovery by Wilfrid Voynich',
        textHtml:
          'The antiquarian Wilfrid M. Voynich acquires the codex from the holdings of the Jesuit College of Villa Mondragone near Frascati. A sale at the demanded price of around 100,000 US dollars is not concluded during his lifetime.',
      },
      {
        years: '1930–1969',
        title: 'Intermittent locations',
        textHtml:
          'After Voynich\u2019s death the manuscript stays first with Ethel Voynich, later in the estate of her secretary, before being passed on through the antiquarian H. P. Kraus.',
      },
      {
        years: '1969–today',
        title: 'Beinecke Library, Yale',
        textHtml:
          'Transfer to the Beinecke Rare Book & Manuscript Library at Yale University. The digitized pages have since counted among the library\u2019s most-viewed holdings — the text remains undeciphered to this day.',
      },
    ],
  },
};

/**
 * Resolve the history content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof HISTORY_CONTENT.en}
 */
export function historyContent(locale = 'de') {
  return HISTORY_CONTENT[locale] ?? HISTORY_CONTENT.de;
}
