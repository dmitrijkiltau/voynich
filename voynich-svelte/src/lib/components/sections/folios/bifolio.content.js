/**
 * Bilingual bifolio-view chrome. Research content (reading-order models,
 * evidence, sources) lives in reading-order.data.js. Resolve per-locale via
 * {@link bifolioContent}.
 */
export const BIFOLIO_CONTENT = {
  de: {
    kicker:        'Bifolio',
    views: {
      leaves:  'Blätter',
      sheet:   'Bogen',
      reading: 'Lesefolge',
    },
    viewsAria:     'Ansicht',
    hints: {
      leaves:  'Ein Blatt anklicken, um es zu wenden (recto ↔ verso).',
      sheet:   'Der aufgefaltete Bogen. Wenden zeigt Außen- bzw. Innenseite.',
      reading: 'Öffnungen, in denen Seiten dieses Bifolios erscheinen. Rechte Seite / → blättert vor, linke Seite / ← zurück.',
    },
    order:         'Lesefolge',
    recto:         'recto',
    verso:         'verso',
    outerSide:     'Außenseite',
    innerSide:     'Innenseite',
    turnSheet:     'Bogen wenden',
    turnAll:       'Alle Blätter wenden',
    lostLeaf:      'Blatt verloren',
    imageMissing:  'Bild nicht verfügbar',
    closedBook:    'geschlossen',
    prevOpening:   'Vorherige Öffnung',
    nextOpening:   'Nächste Öffnung',
    openingsAria:  'Öffnungen',
    prevBifolio:   'Vorheriges Bifolio',
    nextBifolio:   'Nächstes Bifolio',
    sections: {
      pages:     'Seiten',
      quire:     'Lagenstruktur',
      models:    'Modelle der Seitenfolge',
      evidence:  'Physische Indizien',
      direction: 'Leserichtung',
    },
    quire: {
      lost:        'verloren',
      unknown:     'Abfolge der Singulionen in dieser Lage unbekannt — heutige Reihenfolge.',
      singulion:   'Jeder Bogen ist ein eigenständiges Heft.',
    },
    evidence: {
      show:      'In Öffnung zeigen',
      kinds: {
        gutter:  'Über den Falz',
        motif:   'Motiv-Anschluss',
        offset:  'Abklatsch',
        scribe:  'Schreiber',
        section: 'Lagenbefund',
        end:     'Buchende',
      },
    },
    status: {
      established: 'Befund',
      consensus:   'Konsens',
      hypothesis:  'Hypothese',
      contested:   'umstritten',
      preprint:    'Preprint',
    },
    useOrder:      'Diese Lesefolge zeigen',
    critique:      'Kritik',
  },
  en: {
    kicker:        'Bifolio',
    views: {
      leaves:  'Leaves',
      sheet:   'Sheet',
      reading: 'Reading',
    },
    viewsAria:     'View',
    hints: {
      leaves:  'Click a leaf to turn it over (recto ↔ verso).',
      sheet:   'The unfolded sheet. Turn it over to switch between the outer and the inner side.',
      reading: 'Openings in which pages of this bifolio appear. Right page / → turns forward, left page / ← back.',
    },
    order:         'Reading order',
    recto:         'recto',
    verso:         'verso',
    outerSide:     'Outer side',
    innerSide:     'Inner side',
    turnSheet:     'Turn sheet over',
    turnAll:       'Turn all leaves',
    lostLeaf:      'Leaf lost',
    imageMissing:  'Image not available',
    closedBook:    'closed',
    prevOpening:   'Previous opening',
    nextOpening:   'Next opening',
    openingsAria:  'Openings',
    prevBifolio:   'Previous bifolio',
    nextBifolio:   'Next bifolio',
    sections: {
      pages:     'Pages',
      quire:     'Quire structure',
      models:    'Page-order models',
      evidence:  'Physical evidence',
      direction: 'Reading direction',
    },
    quire: {
      lost:        'lost',
      unknown:     'Order of the singulions in this quire unknown — current order shown.',
      singulion:   'Each sheet is a booklet of its own.',
    },
    evidence: {
      show:      'Show in opening',
      kinds: {
        gutter:  'Across the gutter',
        motif:   'Matching motif',
        offset:  'Offset',
        scribe:  'Scribe',
        section: 'Quire evidence',
        end:     'End of book',
      },
    },
    status: {
      established: 'Fact',
      consensus:   'Consensus',
      hypothesis:  'Hypothesis',
      contested:   'Contested',
      preprint:    'Preprint',
    },
    useOrder:      'Show this reading order',
    critique:      'Critique',
  },
};

/**
 * Resolve the bifolio-view chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof BIFOLIO_CONTENT.en}
 */
export function bifolioContent(locale = 'de') {
  return BIFOLIO_CONTENT[locale] ?? BIFOLIO_CONTENT.de;
}

