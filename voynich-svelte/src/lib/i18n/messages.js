import { DEFAULT_LOCALE } from './locales.js';

/**
 * UI chrome message dictionary. Research content (lexicon glosses, rule prose,
 * section content) lives in its own bilingual data/content files, not here.
 *
 * @type {Record<string, Record<'en'|'de', string>>}
 */
export const MESSAGES = {
	// ── Navigation ───────────────────────────────────────────────
	'nav.home': { en: 'Home', de: 'Startseite' },
	'nav.folios': { en: 'Folios', de: 'Folios' },
	'nav.lexicon': { en: 'Lexicon', de: 'Lexikon' },
	'nav.translator': { en: 'Translator', de: 'Übersetzer' },
	'nav.grammar': { en: 'Grammar', de: 'Grammatik' },
	'nav.methodology': { en: 'Methodology', de: 'Methodik' },
	'nav.validation': { en: 'Validation', de: 'Validierung' },
	'nav.archive': { en: 'Archive', de: 'Archiv' },
	'nav.archive-overview': { en: 'Overview', de: 'Übersicht' },
	'nav.archive-validation': { en: 'Validations', de: 'Validierungen' },
	'nav.archive-system': { en: 'System document', de: 'Systemdokument' },
	'nav.archive-bar': { en: 'Archive sections', de: 'Archivbereiche' },

	'nav.grammar-grammar': { en: 'Grammar', de: 'Grammatik' },
	'nav.grammar-rules': { en: 'Grammar rules', de: 'Grammatikregeln' },
	'nav.grammar-languages': { en: 'Language A vs B', de: 'Sprache A vs. B' },
	'nav.methodology-intro': { en: 'Methodology', de: 'Methodik' },
	'nav.methodology-mapping': { en: 'Character mapping', de: 'Zeichenmapping' },
	'nav.methodology-word-classes': { en: 'Word classes', de: 'Wortklassen' },
	'nav.methodology-margin-stars': { en: 'Margin stars', de: 'Randsterne' },
	'nav.validation-model-comparison': { en: 'Model comparison', de: 'Modellvergleich' },
	'nav.validation-tests': { en: 'Controlled tests', de: 'Kontrollierte Tests' },
	'nav.validation-backwards-test': { en: 'Backwards test', de: 'Rückwärtstest' },
	'nav.validation-cut': { en: 'CUT test', de: 'CUT-Test' },
	'nav.validation-segmentation': { en: 'Segmentation', de: 'Segmentierung' },
	'nav.validation-segmentation-grammar': { en: 'Affix table', de: 'Affix-Tabelle' },
	'nav.validation-edge-check': { en: 'Edge check', de: 'Edge-Check' },
	'nav.validation-gibberish': { en: 'Gibberish test (rule system)', de: 'Gibberish-Test (Regelsystem)' },
	'nav.validation-word-length': { en: 'Word length', de: 'Wortlänge' },
	'nav.validation-slot-grammar': { en: 'Slot grammar', de: 'Slot-Grammatik' },
	'nav.validation-entropy': { en: 'Entropy', de: 'Entropie' },
	'nav.validation-zipf': { en: 'Zipf', de: 'Zipf' },
	'nav.validation-hapax': { en: 'Hapax', de: 'Hapax' },
	'nav.validation-alphabet-lab': { en: 'Alphabet lab', de: 'Alphabet-Labor' },
	'nav.validation-open-problems': { en: 'Open problems', de: 'Offene Probleme' },

	// ── Header / search ──────────────────────────────────────────
	'header.nav': { en: 'Main navigation', de: 'Hauptnavigation' },
	'header.brand.tagline': { en: 'Research Framework', de: 'Forschungs-Framework' },
	'header.search': { en: 'Search', de: 'Suche' },
	'header.search.open': { en: 'Open search', de: 'Suche öffnen' },
	'header.nav.toggle': { en: 'Toggle navigation', de: 'Navigation öffnen/schließen' },
	'header.lang': { en: 'Language', de: 'Sprache' },
	'layout.readingProgress': { en: 'Reading progress', de: 'Lesefortschritt' },

	// ── Footer ───────────────────────────────────────────────────
	'footer.print': { en: 'Print', de: 'Drucken' },
	'footer.markdown': { en: 'Markdown', de: 'Markdown' },
	'footer.api': { en: 'API', de: 'API' },
	'footer.export.title': { en: 'Export or print', de: 'Exportieren oder drucken' },
	'footer.markdown.title': { en: 'System document as Markdown', de: 'Systemdokument als Markdown' },
	'footer.markdown.archive.title': { en: 'System document of the archived model as Markdown', de: 'Systemdokument des archivierten Modells als Markdown' },
	'footer.api.title': { en: 'API documentation as Markdown', de: 'API-Dokumentation als Markdown' },

	// ── Command palette ──────────────────────────────────────────
	'palette.title': { en: 'Command palette', de: 'Befehlspalette' },
	'palette.placeholder': { en: 'Search folios …', de: 'Suche Folia …' },
	'palette.placeholder.archive': { en: 'Search folios, lexicon, grammar …', de: 'Suche Folia, Lexikon, Grammatik …' },
	'palette.search': { en: 'Search', de: 'Suche' },
	'palette.noResults': { en: 'No results.', de: 'Keine Ergebnisse.' },
	'palette.group.folios': { en: 'Folios', de: 'Folia' },
	'palette.group.lexicon': { en: 'Lexicon (archived)', de: 'Lexikon (archiviert)' },
	'palette.group.grammar': { en: 'Grammar (archived)', de: 'Grammatik (archiviert)' },

	// ── Common ───────────────────────────────────────────────────
	'common.close': { en: 'Close', de: 'Schließen' },
	'common.loading': { en: 'Loading…', de: 'Lade …' },
	'common.lexicon': { en: 'Lexicon', de: 'Lexikon' },
	'common.folio': { en: 'Folio', de: 'Folio' },
	'common.folios': { en: 'Folios', de: 'Folios' },

	// ── Detail-page pager (lexicon entry / rule) ─────────────────
	'pager.label': { en: 'Entry navigation', de: 'Eintragsnavigation' },
	'pager.prev': { en: 'Previous', de: 'Vorheriger' },
	'pager.next': { en: 'Next', de: 'Nächster' },
	'pager.positionTitle': { en: 'Position in your current lexicon results (← / → to step)', de: 'Position in deinen aktuellen Lexikon-Ergebnissen (← / → zum Blättern)' },
	'pager.positionTitlePlain': { en: '← / → to step', de: '← / → zum Blättern' },

	// ── Context panel ────────────────────────────────────────────
	'contextPanel.aria': { en: 'Context panel', de: 'Kontext-Panel' },
	'contextPanel.empty': { en: 'Select a word in the text to see details.', de: 'Wähle ein Wort im Text aus, um Details zu sehen.' },

	// ── Lexicon detail card ──────────────────────────────────────
	'lexDetail.more': { en: '+{n} more', de: '+{n} weitere' },
	'lexDetail.full': { en: 'Full entry →', de: 'Vollständig →' },

	// ── Rule detail card ─────────────────────────────────────────
	'ruleDetail.candidate': { en: 'Cand.', de: 'Kand.' },
	'ruleDetail.less': { en: '▲ less', de: '▲ weniger' },
	'ruleDetail.more': { en: '+{n} more', de: '+{n} weitere' },
	'ruleDetail.folio': { en: 'folio', de: 'Folio' },
	'ruleDetail.folios': { en: 'folios', de: 'Folios' },
	'ruleDetail.full': { en: 'Full rule →', de: 'Vollständig →' },

	// ── Star detail popover ──────────────────────────────────────
	'starDetail.points': { en: '{n} points', de: '{n} Zacken' },
	'starDetail.fallback': { en: 'Margin star', de: 'Randstern' },
	'starDetail.loop': { en: 'Special star', de: 'Sonderstern' },
	'starDetail.hollow': { en: 'Hollow', de: 'Leer' },
	'starDetail.dot': { en: 'Dot', de: 'Punkt' },
	'starDetail.coreRedDot': { en: 'Red core, dot', de: 'Rot gefüllte Mitte, Punkt' },
	'starDetail.coreBeigeDot': { en: 'Beige core, dot', de: 'Beige gefüllte Mitte, Punkt' },
	'starDetail.coreRed': { en: 'Red core', de: 'Rot gefüllte Mitte' },
	'starDetail.coreBeige': { en: 'Beige core', de: 'Beige gefüllte Mitte' },
	'starDetail.red': { en: 'Red filled', de: 'Rot gefüllt' },
	'starDetail.beige': { en: 'Beige filled', de: 'Beige gefüllt' },

	// ── Markdown page ────────────────────────────────────────────
	'md.sidebarAria': { en: 'Page navigation', de: 'Seitennavigation' },
	'md.markdownTitle': { en: 'Open raw Markdown file', de: 'Rohe Markdown-Datei öffnen' },
	'md.navToggle': { en: 'Toggle navigation', de: 'Navigation öffnen/schließen' },

	// ── Folio page ───────────────────────────────────────────────
	'folio.archive': { en: 'Archived model', de: 'Archiviertes Modell' },
	'folio.archive.aria': { en: 'Show content of the archived model', de: 'Inhalte des archivierten Modells einblenden' },
	'folio.details': { en: 'Folio details', de: 'Folio-Details' },
	'folio.details.aria': { en: 'Open folio details', de: 'Folio-Details öffnen' },
	'folio.meta.desc': {
		en: 'Voynich manuscript folio {id}: transcription and image analysis.',
		de: 'Voynich-Manuskript Folio {id}: Transkription und Bildanalyse.',
	},
	'folio.title': { en: 'Folio {id} · {brand}', de: 'Folio {id} · {brand}' },
	'folio.preview.open': { en: 'Open folio', de: 'Folio öffnen' },
	'folio.preview.prev': { en: 'Previous folio (←)', de: 'Vorheriges Folio (←)' },
	'folio.preview.next': { en: 'Next folio (→)', de: 'Nächstes Folio (→)' },
	'folio.preview.hand': { en: 'Hand {n}', de: 'Hand {n}' },
	'folio.preview.language': { en: 'Language', de: 'Sprache' },
	'folio.preview.paragraph': { en: '{n} paragraph', de: '{n} Absatz' },
	'folio.preview.paragraphs': { en: '{n} paragraphs', de: '{n} Absätze' },
	'folio.preview.label': { en: '{n} label', de: '{n} Label' },
	'folio.preview.labels': { en: '{n} labels', de: '{n} Labels' },
	'folio.bifolio': { en: 'Bifolio view (recto, verso, sheet)', de: 'Bifolio-Ansicht (recto, verso, Bogen)' },

	// ── Bifolio page ─────────────────────────────────────────────
	'bifolio.title': { en: 'Bifolio {id} ({leaves}) · {brand}', de: 'Bifolio {id} ({leaves}) · {brand}' },
	'bifolio.meta.desc': {
		en: 'Voynich manuscript bifolio {id} ({leaves}): both leaves recto and verso, the unfolded sheet and its reading order under current codicological hypotheses.',
		de: 'Voynich-Manuskript Bifolio {id} ({leaves}): beide Blätter recto und verso, der aufgefaltete Bogen und seine Lesefolge nach aktuellen kodikologischen Hypothesen.',
	},
	'bifolio.turnLeaf': { en: 'Turn leaf {leaf}', de: 'Blatt {leaf} wenden' },
	'bifolio.opening': { en: 'Opening {n} of {total}', de: 'Öffnung {n} von {total}' },
	'bifolio.skipped': { en: '{n} openings of other bifolios', de: '{n} Öffnungen anderer Bifolios' },
	'bifolio.quire.aria': { en: 'Quire diagram {quire}', de: 'Lagendiagramm {quire}' },
	'bifolio.quire.position': { en: 'Bifolio {n} of {total} in this quire', de: 'Bifolio {n} von {total} in dieser Lage' },

	// ── Folio image viewer ───────────────────────────────────────
	'viewer.loading': { en: 'Loading image …', de: 'Lade Bild …' },
	'viewer.fallback': { en: 'Folio image not available', de: 'Folio-Bild nicht verfügbar' },
	'viewer.imageAria': { en: 'Folio {id}', de: 'Folio {id}' },
	'viewer.drawings': { en: 'Drawings on this folio', de: 'Zeichnungen auf diesem Folio' },
	'viewer.zoomOut': { en: 'Zoom out', de: 'Herauszoomen' },
	'viewer.zoomIn': { en: 'Zoom in', de: 'Hineinzoomen' },
	'viewer.reset': { en: 'Reset view', de: 'Ansicht zurücksetzen' },
	'viewer.reset.aria': { en: 'Reset view', de: 'Zurücksetzen' },
	'viewer.fullscreen': { en: 'Fullscreen', de: 'Vollbild' },
	'viewer.fullscreen.aria': { en: 'Toggle fullscreen', de: 'Vollbild umschalten' },
	'viewer.rotate': { en: 'Rotate {deg}°', de: 'Drehen {deg}°' },
	'viewer.rotate.aria': { en: 'Rotate image', de: 'Bild drehen' },
	'viewer.drawMode': { en: 'Drawing mode ({state}), key D', de: 'Zeichenmodus ({state}), Taste D' },
	'viewer.drawMode.active': { en: 'active', de: 'aktiv' },
	'viewer.drawMode.inactive': { en: 'off', de: 'aus' },
	'viewer.drawMode.toggle': { en: 'Toggle drawing mode', de: 'Zeichenmodus umschalten' },

	// ── Image filter ─────────────────────────────────────────────
	'filter.toggle': { en: 'Image filters, key E', de: 'Bildfilter, Taste E' },
	'filter.toggle.aria': { en: 'Image filters', de: 'Bildfilter' },
	'filter.panel': { en: 'Image filters', de: 'Bildfilter' },
	'filter.presets': { en: 'Presets', de: 'Voreinstellungen' },
	'filter.preset.negative': { en: 'Negative', de: 'Negativ' },
	'filter.preset.negative.tip': { en: 'Inverted colors: pale ink turns bright on a dark page', de: 'Invertierte Farben: blasse Tinte wird hell auf dunklem Grund' },
	'filter.preset.gray': { en: 'Gray', de: 'Grau' },
	'filter.preset.gray.tip': { en: 'Grayscale with stretched levels', de: 'Graustufen mit gespreizten Werten' },
	'filter.preset.ink': { en: 'Faded ink', de: 'Verblasste Tinte' },
	'filter.preset.ink.tip': { en: 'Blue channel, blur and local contrast for faint or erased writing', de: 'Blaukanal, Unschärfe und Lokalkontrast für blasse oder getilgte Schrift' },
	'filter.preset.showthrough': { en: 'Show-through', de: 'Durchscheinen' },
	'filter.preset.showthrough.tip': { en: 'Faded ink, mirrored: ink of the reverse side bleeding through', de: 'Verblasste Tinte, gespiegelt: Tinte der Rückseite, die durchscheint' },
	'filter.reset': { en: 'Reset', de: 'Zurücksetzen' },
	'filter.close': { en: 'Close image filters', de: 'Bildfilter schließen' },
	'filter.channel': { en: 'Channel', de: 'Kanal' },
	'filter.channel.color': { en: 'Color', de: 'Farbe' },
	'filter.channel.gray': { en: 'Gray', de: 'Grau' },
	'filter.channel.red': { en: 'Red', de: 'Rot' },
	'filter.channel.green': { en: 'Green', de: 'Grün' },
	'filter.channel.blue': { en: 'Blue', de: 'Blau' },
	'filter.invert': { en: 'Invert', de: 'Invertieren' },
	'filter.invert.tip': { en: 'Invert, key I', de: 'Invertieren, Taste I' },
	'filter.mirror': { en: 'Mirror', de: 'Spiegeln' },
	'filter.mirror.tip': { en: 'Mirror left to right, key M', de: 'Links-rechts spiegeln, Taste M' },
	'filter.mirror.note': { en: 'Layers and drawings are hidden while mirrored', de: 'Ebenen und Zeichnungen sind gespiegelt ausgeblendet' },
	'filter.smooth': { en: 'Blur', de: 'Unschärfe' },
	'filter.detail': { en: 'Local contrast', de: 'Lokalkontrast' },
	'filter.radius': { en: 'Radius', de: 'Radius' },
	'filter.black': { en: 'Black point', de: 'Schwarzpunkt' },
	'filter.white': { en: 'White point', de: 'Weißpunkt' },
	'filter.gamma': { en: 'Gamma', de: 'Gamma' },

	// ── Drawing toolbar ──────────────────────────────────────────
	'draw.tools': { en: 'Tools', de: 'Werkzeug' },
	'draw.pen': { en: 'Pen', de: 'Stift' },
	'draw.highlighter': { en: 'Highlighter', de: 'Marker' },
	'draw.eraser': { en: 'Eraser', de: 'Radiergummi' },
	'draw.eraser.tip': { en: 'Eraser (removes whole strokes)', de: 'Radiergummi (löscht ganze Striche)' },
	'draw.color': { en: 'Color', de: 'Farbe' },
	'draw.color.aria': { en: 'Color {color}', de: 'Farbe {color}' },
	'draw.colorName.red': { en: 'Red', de: 'Rot' },
	'draw.colorName.blue': { en: 'Blue', de: 'Blau' },
	'draw.colorName.green': { en: 'Green', de: 'Grün' },
	'draw.colorName.gold': { en: 'Gold', de: 'Gold' },
	'draw.colorName.parch': { en: 'White', de: 'Weiß' },
	'draw.width': { en: 'Stroke width', de: 'Strichbreite' },
	'draw.width.aria': { en: 'Stroke width as number', de: 'Strichbreite als Zahl' },
	'draw.edit': { en: 'Edit', de: 'Bearbeiten' },
	'draw.undo': { en: 'Undo', de: 'Rückgängig' },
	'draw.redo': { en: 'Redo', de: 'Wiederholen' },
	'draw.clear': { en: 'Delete all drawings', de: 'Alle Zeichnungen löschen' },
	'draw.hide': { en: 'Hide drawings', de: 'Zeichnungen ausblenden' },
	'draw.show': { en: 'Show drawings', de: 'Zeichnungen einblenden' },
	'draw.toggle': { en: 'Hide or show drawings', de: 'Zeichnungen ausblenden oder einblenden' },
	'draw.exit': { en: 'Exit drawing mode', de: 'Zeichenmodus beenden' },

	// ── Folio layers ─────────────────────────────────────────────
	'layer.group': { en: 'Layers', de: 'Ebenen' },
	'layer.transcription': { en: 'Transcription', de: 'Transkription' },
	'layer.voynich': { en: 'Voynich font', de: 'Voynich-Schrift' },
	'layer.morphology': { en: 'Plant morphology', de: 'Pflanzenmorphologie' },
	'layer.layout': { en: 'Layout', de: 'Layout' },
	'layer.text': { en: 'Not transcribed', de: 'Nicht transkribiert' },
	'layer.paint': { en: 'Paint measure', de: 'Farbmessung' },
	'layer.show': { en: 'Show layer: {layer}', de: 'Ebene einblenden: {layer}' },
	'layer.hide': { en: 'Hide layer: {layer}', de: 'Ebene ausblenden: {layer}' },
	'layer.noText': { en: 'No transcription data available.', de: 'Keine Transkriptionsdaten vorhanden.' },
	'layer.noMarkers': { en: 'No plant markers on this folio.', de: 'Keine Pflanzenmarkierungen auf diesem Folio.' },
	'layer.noPaint': { en: 'No paint measure for this page.', de: 'Für diese Seite gibt es keine Farbmessung.' },
	'layer.paintNote': {
		en: 'Highlighted: image points counted as green, blue or red paint. The frame marks the measured page.',
		de: 'Hervorgehoben: Bildpunkte, die als grüne, blaue oder rote Farbe zählen. Der Rahmen zeigt die gemessene Seite.',
	},
	'layer.credit': {
		en: 'Word positions: The Voynichese Project (Apache 2.0), fitted to the scans automatically.',
		de: 'Wortpositionen: The Voynichese Project (Apache 2.0), automatisch auf die Scans eingepasst.',
	},
	'layer.noPositions': {
		en: 'No word positions for this page: lines in transcription order.',
		de: 'Keine Wortpositionen für diese Seite: Zeilen in Transkriptionsreihenfolge.',
	},
	'layer.opacity': { en: 'Background', de: 'Hintergrund' },
	'layer.archiveNote': { en: 'Lexicon readings of the archived model, no evidence.', de: 'Lexikonlesungen des archivierten Modells, kein Beleg.' },

	// ── Folio detail panel ───────────────────────────────────────
	'folioDetail.r60.active': { en: 'active', de: 'aktiv' },
	'folioDetail.r60.inactive': { en: 'not active', de: 'nicht aktiv' },
	'folioDetail.allLines': { en: 'all {total} lines', de: 'alle {total} Zeilen' },
	'folioDetail.lines': { en: '{ranges} ({count} of {total} lines)', de: '{ranges} ({count} von {total} Zeilen)' },
	'folioDetail.deviating': { en: 'diverging: {words}', de: 'abweichend: {words}' },
	'folioDetail.currier': { en: 'Currier {class}', de: 'Currier {class}' },

	// ── Folio status labels ──────────────────────────────────────
	'status.confirmed': { en: 'analyzed', de: 'analysiert' },
	'status.partial': { en: 'transcribed', de: 'transkribiert' },
	'status.none': { en: 'pending', de: 'ausstehend' },
	'status.lacuna': { en: 'not preserved', de: 'nicht erhalten' },

	// ── Lexicon entry page ───────────────────────────────────────
	'lexPage.title': { en: 'Lexicon entry', de: 'Lexikon-Eintrag' },
	'lexPage.candidate': { en: 'Candidate', de: 'Kandidat' },
	'lexPage.notFoundId': { en: 'Lexeme "{eva}" not found', de: 'Lexem „{eva}“ nicht gefunden' },
	'lexPage.meta.title': { en: '{eva} · Lexicon · {brand} {version}', de: '{eva} · Lexikon · {brand} {version}' },
	'lexPage.meta.desc': { en: 'Lexicon entry {eva}: {de} (Hebrew {heb})', de: 'Lexikon-Eintrag {eva}: {de} (Hebräisch {heb})' },
	'lexPage.confidence': { en: 'Confidence', de: 'Konfidenz' },
	'lexPage.anchorFolio': { en: 'Anchor folio', de: 'Anker-Folio' },
	'lexPage.evidence': { en: 'Evidence ({n} {folio})', de: 'Evidenz ({n} {folio})' },
	'lexPage.firstAttestation': { en: 'First documented attestation', de: 'Erste dokumentierte Fundstelle' },
	'lexPage.firstAttested': { en: 'First attestation', de: 'Erstbeleg' },
	'lexPage.corpusStats': { en: 'Corpus statistics', de: 'Korpusstatistik' },
	'lexPage.lines': { en: 'Lines', de: 'Zeilen' },
	'lexPage.phrases': { en: 'Phrases', de: 'Phrasen' },
	'lexPage.paragraphs': { en: 'Paragraphs', de: 'Paragraphen' },
	'lexPage.occurrence': { en: 'Occurrences', de: 'Vorkommen' },
	'lexPage.beforePlant': { en: 'of which before plant', de: 'davon vor Pflanze' },
	'lexPage.backtestPrediction': { en: 'Backtest prediction', de: 'Backtest-Vorhersage' },
	'lexPage.type': { en: 'Type', de: 'Typ' },
	'lexPage.passed': { en: 'passed', de: 'bestanden' },
	'lexPage.failed': { en: 'not passed', de: 'nicht bestanden' },
	'lexPage.prediction': { en: 'Prediction', de: 'Vorhersage' },
	'lexPage.context': { en: 'Context', de: 'Kontext' },
	'lexPage.result': { en: 'Result', de: 'Ergebnis' },
	'lexPage.checks': { en: 'Checks', de: 'Prüfungen' },
	'lexPage.neighbors': { en: 'Nearest neighbors', de: 'Nächste Nachbarn' },
	'lexPage.neighborsIntro': { en: 'Most frequent immediate neighbors of the lexeme in the corpus.', de: 'Häufigste unmittelbare Nachbarn des Lexems im Korpus.' },
	'lexPage.leftNeighbors': { en: 'Left neighbors', de: 'Linke Nachbarn' },
	'lexPage.rightNeighbors': { en: 'Right neighbors', de: 'Rechte Nachbarn' },
	'lexPage.segmentation': { en: 'Segmentation', de: 'Segmentierung' },
	'lexPage.asPrefix': { en: 'As prefix', de: 'Als Präfix' },
	'lexPage.asSuffix': { en: 'As suffix', de: 'Als Suffix' },
	'lexPage.confirmed': { en: 'confirmed', de: 'bestätigt' },
	'lexPage.status': { en: 'Status', de: 'Status' },
	'lexPage.support': { en: 'Support', de: 'Support' },
	'lexPage.stemCluster': { en: 'Stem cluster', de: 'Stem-Cluster' },
	'lexPage.stems': { en: 'Stems', de: 'Stems' },
	'lexPage.sharedPrefixes': { en: 'Shared prefixes', de: 'Gemeinsame Präfixe' },
	'lexPage.sharedSuffixes': { en: 'Shared suffixes', de: 'Gemeinsame Suffixe' },
	'lexPage.totalSupport': { en: 'Total support', de: 'Gesamt-Support' },
	'lexPage.branchingFactor': { en: 'Branching factor', de: 'Verzweigungsfaktor' },
	'lexPage.req.exists': { en: 'Occurrence', de: 'Vorkommen' },
	'lexPage.req.lineEnd': { en: 'Line end', de: 'Zeilenende' },
	'lexPage.req.lineStart': { en: 'Line start', de: 'Zeilenstart' },
	'lexPage.req.colophon': { en: 'Colophon', de: 'Kolophon' },
	'lexPage.req.plant': { en: 'Plant annotation', de: 'Pflanzen-Annotation' },
	'lexPage.req.terminal': { en: 'Terminal', de: 'Abschluss' },
	'lexPage.req.consecutive': { en: 'Consecutive', de: 'Aufeinanderfolgend' },
	'lexPage.req.count': { en: 'Minimum count', de: 'Mindestanzahl' },
	'lexPage.req.paragraph': { en: 'Paragraph', de: 'Absatz' },
	'lexPage.match.exact': { en: 'exact', de: 'exakt' },
	'lexPage.match.suffix': { en: 'suffix', de: 'Suffix' },
	'lexPage.match.prefix': { en: 'prefix', de: 'Präfix' },
	'lexPage.match.contains': { en: 'contains', de: 'Enthält' },
	'lexPage.showInLexicon': { en: 'Show in lexicon', de: 'Im Lexikon zeigen' },
	'lexPage.concordance': { en: 'Concordance', de: 'Konkordanz' },
	'lexPage.concordanceIntro': { en: 'Every consensus-transcription line containing the word, in corpus order. The locus opens the folio at that line of its consensus transcription.', de: 'Jede Zeile der Konsens-Transkription mit diesem Wort, in Korpusreihenfolge. Der Lokus öffnet das Folio an dieser Zeile seiner Konsens-Transkription.' },
	'lexPage.concordanceCount': { en: '{n} occurrences', de: '{n} Vorkommen' },
	'lexPage.concordanceCapped': { en: 'first {shown} of {n} occurrences', de: 'erste {shown} von {n} Vorkommen' },
	'lexPage.showMore': { en: 'Show {n} more', de: '{n} weitere zeigen' },
	'lexPage.family': { en: 'Word family', de: 'Wortfamilie' },
	'lexPage.familyIntro': { en: 'Derived from the morphological analyses: which entries this word is built on, which are built on it, and which share its base.', de: 'Abgeleitet aus den morphologischen Analysen: worauf dieses Wort aufbaut, was darauf aufbaut und was dieselbe Basis teilt.' },
	'lexPage.family.bases': { en: 'Built on', de: 'Gebildet aus' },
	'lexPage.family.derived': { en: 'Derived forms', de: 'Abgeleitete Formen' },
	'lexPage.family.siblings': { en: 'Same base', de: 'Gleiche Basis' },
	'lexPage.family.variants': { en: 'Variants pointing here', de: 'Verweisende Varianten' },

	// ── Grammar rule page ────────────────────────────────────────
	'rulePage.kicker': { en: 'Rule', de: 'Regel' },
	'rulePage.notFoundId': { en: 'Rule "{id}" not found', de: 'Regel „{id}“ nicht gefunden' },
	'rulePage.meta.title': { en: '{id} · Grammar · {brand} {version}', de: '{id} · Grammatik · {brand} {version}' },
	'rulePage.meta.desc': { en: 'Grammar rule {id}: {focus}', de: 'Grammatikregel {id}: {focus}' },
	'rulePage.citation': { en: 'citation', de: 'Beleg' },
	'rulePage.citations': { en: 'citations', de: 'Belege' },
	'rulePage.citationsLabel': { en: 'Citations', de: 'Belege' },
	'rulePage.r43Title': { en: 'Multiple attestation (≥ 2 folios)', de: 'Mehrfachbeleg (≥ 2 Folios)' },
	'rulePage.validated': { en: 'Attested (≥ 2 attestations)', de: 'Belegt (≥ 2 Belege)' },
	'rulePage.candidate': { en: 'Candidate', de: 'Kandidat' },
	'rulePage.control.evidence': { en: 'Control: separates', de: 'Kontrolle: trennt' },
	'rulePage.control.against': { en: 'Control: against', de: 'Kontrolle: spricht dagegen' },
	'rulePage.control.description': { en: 'Control: description, not evidence', de: 'Kontrolle: Beschreibung, kein Beleg' },
	'rulePage.control.title': {
		en: 'Share {unit} with the pattern: manuscript {ms} %, Markov-2 control {ctrl} % (range {lo} to {hi} %, {n} runs). Only a gap of at least {pp} points beyond every control run counts as separating.',
		de: 'Anteil {unit} mit dem Muster: Manuskript {ms} %, Markov-2-Kontrolle {ctrl} % (Spanne {lo} bis {hi} %, {n} Läufe). Nur ein Abstand von mindestens {pp} Punkten außerhalb aller Kontrolläufe trennt.',
	},
	'rulePage.control.unit.folios': { en: 'of folios', de: 'der Folios' },
	'rulePage.control.unit.folios-A': { en: 'of language A folios', de: 'der Folios in Sprache A' },
	'rulePage.control.unit.folios-B': { en: 'of language B folios', de: 'der Folios in Sprache B' },
	'rulePage.control.unit.star-labels': { en: 'of star labels', de: 'der Sternlabels' },
	'rulePage.tokens': { en: 'Diagnostic tokens', de: 'Diagnostische Tokens' },
	'rulePage.membershipOnly': { en: 'occurrence only', de: 'nur Vorkommen' },
	'rulePage.citingLexicon': { en: 'Cited in the lexicon', de: 'Zitiert im Lexikon' },
	'rulePage.entries': { en: '{n} entries', de: '{n} Einträge' },
	'rulePage.citedBy': { en: 'Cited by', de: 'Zitiert von' },
	'rulePage.openInLexicon': { en: 'Open in lexicon →', de: 'Im Lexikon öffnen →' },
	'rulePage.related': { en: 'Related rules', de: 'Verwandte Regeln' },
	'rulePage.related.mentions': { en: 'mentioned here', de: 'hier erwähnt' },
	'rulePage.related.mentionedBy': { en: 'mentions this rule', de: 'erwähnt diese Regel' },
	'rulePage.related.tokens': { en: 'shared tokens: {tokens}', de: 'gemeinsame Tokens: {tokens}' },

	// ── Frequency section / panel ────────────────────────────────
	'freq.title': { en: 'Frequencies', de: 'Häufigkeiten' },
	'freq.intro': {
		en: 'Most frequent EVA words and letter combinations in the whole corpus (every occurrence counts, including repeats within a line). Bigrams and trigrams are letter combinations of length 2 or 3.',
		de: 'Häufigste EVA-Wörter und Buchstabenkombinationen im gesamten Korpus (jedes Vorkommen zählt, auch Wiederholungen innerhalb einer Zeile). Bigramme und Trigramme sind Buchstabenkombinationen ab Länge 2 bzw. 3.',
	},
	'freq.tab.words': { en: 'Words', de: 'Wörter' },
	'freq.tab.letters': { en: 'Letters', de: 'Buchstaben' },
	'freq.loading': { en: 'Loading data…', de: 'Lade Daten…' },
	'freq.minCount': { en: 'Min. count:', de: 'Min. Vorkommen:' },
	'freq.maxLength': { en: 'Max. length:', de: 'Max. Länge:' },
	'freq.length': { en: 'Length:', de: 'Länge:' },
	'freq.sort': { en: 'Sort:', de: 'Sortieren:' },
	'freq.toggleOrder': { en: 'Reverse order', de: 'Reihenfolge umkehren' },
	'freq.showEntry': { en: 'Open lexicon entry', de: 'Lexikon-Eintrag öffnen' },
	'freq.error': { en: 'Error loading', de: 'Fehler beim Laden' },
	'freq.col.count': { en: 'Occurrences', de: 'Vorkommen' },
	'freq.col.lineStart': { en: 'Line start', de: 'Zeilenstart' },
	'freq.col.lineEnd': { en: 'Line end', de: 'Zeilenende' },
	'freq.col.phraseStart': { en: 'Phrase start', de: 'Phrasenanfang' },
	'freq.col.phraseEnd': { en: 'Phrase end', de: 'Phrasenende' },
	'freq.col.paragraphEnd': { en: 'Paragraph end', de: 'Paragraphenende' },
	'freq.col.phraseEndPlant': { en: 'Phrase end/plant', de: 'Phrasenende/Pflanze' },
	'freq.col.lineEndPlant': { en: 'Line end/plant', de: 'Zeilenende/Pflanze' },
	'freq.col.paragraphEndPlant': { en: 'Paragraph end/plant', de: 'Paragraphenende/Pflanze' },
	'freq.col.folioCount': { en: 'Folios', de: 'Folios' },
	'freq.col.nonParagraphCount': { en: 'Outside paragraphs', de: 'Außerhalb von Absätzen' },
	'freq.col.item': { en: 'Alphabetical', de: 'Alphabet' },
	'freq.col.total': { en: 'Occurrences', de: 'Vorkommen' },
	'freq.col.prefix': { en: 'Prefix', de: 'Präfix' },
	'freq.col.suffix': { en: 'Suffix', de: 'Suffix' },
	'freq.col.word': { en: 'As word', de: 'Als Wort' },
	'freq.meta.folios': { en: '{n} folios', de: '{n} Folios' },
	'freq.meta.lineStart': { en: '{n} at line start', de: '{n} am Zeilenstart' },
	'freq.meta.lineEnd': { en: '{n} at line end', de: '{n} am Zeilenende' },
	'freq.meta.phraseStart': { en: '{n} at phrase start', de: '{n} am Phrasenanfang' },
	'freq.meta.phraseEnd': { en: '{n} at phrase end', de: '{n} am Phrasenende' },
	'freq.meta.paragraphEnd': { en: '{n} at paragraph end', de: '{n} am Paragraphenende' },
	'freq.meta.phraseEndPlant': { en: '{n} phrase end before {plant}', de: '{n} Phrasenende vor {plant}' },
	'freq.meta.lineEndPlant': { en: '{n} line end before {plant}', de: '{n} Zeilenende vor {plant}' },
	'freq.meta.paragraphEndPlant': { en: '{n} paragraph end before {plant}', de: '{n} Paragraphenende vor {plant}' },
	'freq.meta.nonParagraphCount': { en: '{n} outside paragraphs', de: '{n} außerhalb von Absätzen' },
	'freq.meta.asPrefix': { en: '{n} as prefix', de: '{n} als Präfix' },
	'freq.meta.asSuffix': { en: '{n} as suffix', de: '{n} als Suffix' },
	'freq.meta.asWord': { en: '{n} as word', de: '{n} als Wort' },

	// ── Position profile section ─────────────────────────────────
	'pos.unit': { en: 'Profile:', de: 'Profil:' },
	'pos.unit.glyphs': { en: 'Glyphs in words', de: 'Glyphen im Wort' },
	'pos.unit.words': { en: 'Words in lines', de: 'Wörter in der Zeile' },
	'pos.title.glyphs': { en: 'Where EVA glyphs occur within words', de: 'Wo EVA-Glyphen im Wort stehen' },
	'pos.title.words': { en: 'Where EVA words occur within lines', de: 'Wo EVA-Wörter in der Zeile stehen' },
	'pos.intro.glyphs': {
		en: 'Position profile of every glyph from the beginning to the end of the word. Each panel is scaled to its own peak: height shows relative position, colour the glyph\'s overall frequency.',
		de: 'Positionsprofil jeder Glyphe vom Wortanfang bis zum Wortende. Jedes Panel ist auf sein eigenes Maximum skaliert: Die Höhe zeigt die relative Position, die Farbe die Gesamthäufigkeit der Glyphe.',
	},
	'pos.intro.words': {
		en: 'Position profile of the most frequent words from the beginning to the end of a text line, ranked by frequency. Each panel is scaled to its own peak: height shows relative position, colour the word\'s overall frequency.',
		de: 'Positionsprofil der häufigsten Wörter vom Zeilenanfang bis zum Zeilenende, nach Häufigkeit geordnet. Jedes Panel ist auf sein eigenes Maximum skaliert: Die Höhe zeigt die relative Position, die Farbe die Gesamthäufigkeit des Wortes.',
	},
	'pos.length.glyphs': { en: 'Word length:', de: 'Wortlänge:' },
	'pos.length.words': { en: 'Line length:', de: 'Zeilenlänge:' },
	'pos.length.all': { en: 'All', de: 'Alle' },
	'pos.length.hint.glyphs': { en: '{n} words with {len} glyphs', de: '{n} Wörter mit {len} Glyphen' },
	'pos.length.hint.words': { en: '{n} lines with {len} words', de: '{n} Zeilen mit {len} Wörtern' },
	'pos.limit': { en: 'Words:', de: 'Wörter:' },
	'pos.lang': { en: 'Currier language:', de: 'Currier-Sprache:' },
	'pos.lang.all': { en: 'A + B', de: 'A + B' },
	'pos.uncertain': { en: 'Include uncertain readings', de: 'Unsichere Lesungen einbeziehen' },
	'pos.summary.glyphs': { en: '{seq} words · {units} glyphs', de: '{seq} Wörter · {units} Glyphen' },
	'pos.summary.words': { en: '{seq} lines · {units} words', de: '{seq} Zeilen · {units} Wörter' },
	'pos.occurrences': { en: '{n} occurrences', de: '{n} Vorkommen' },
	'pos.axis.start': { en: 'Beginning', de: 'Anfang' },
	'pos.axis.end': { en: 'End', de: 'Ende' },
	'pos.axis.slot.glyphs': { en: 'Glyph {i}', de: 'Glyphe {i}' },
	'pos.axis.slot.words': { en: 'Word {i}', de: 'Wort {i}' },
	'pos.bin': { en: '{item} · position {i}/{bins}: {n} ({pct} %)', de: '{item} · Position {i}/{bins}: {n} ({pct} %)' },
	'pos.chartLabel': {
		en: 'Position profile of {item}: {n} occurrences, {share} % of all counted items',
		de: 'Positionsprofil von {item}: {n} Vorkommen, {share} % aller gezählten Einheiten',
	},
	'pos.legend.glyphs': { en: 'Colour = overall glyph frequency', de: 'Farbe = Gesamthäufigkeit der Glyphe' },
	'pos.legend.words': { en: 'Colour = overall word frequency', de: 'Farbe = Gesamthäufigkeit des Wortes' },
	'pos.empty': { en: 'Nothing matches the current filter.', de: 'Nichts entspricht dem aktuellen Filter.' },
	'pos.note.position.glyphs': {
		en: 'Position = glyph index / (word length − 1), binned into {bins} equal intervals; first and last glyph map to the endpoints, single-glyph words to the middle. A single word length shows one bin per glyph slot. Every word occurrence counts; word types are not deduplicated.',
		de: 'Position = Glyphenindex / (Wortlänge − 1), aufgeteilt in {bins} gleiche Intervalle; erste und letzte Glyphe liegen an den Endpunkten, Ein-Glyphen-Wörter in der Mitte. Eine einzelne Wortlänge zeigt eine Spalte je Glyphenplatz. Jedes Wortvorkommen zählt; Wortformen werden nicht dedupliziert.',
	},
	'pos.note.position.words': {
		en: 'Position = word index / (line length − 1), binned into {bins} equal intervals; first and last word map to the endpoints, single-word lines to the middle. A single line length shows one bin per word slot. Only running-text lines count (paragraph loci); labels, radial and circular text are excluded. Excluded uncertain words keep their slot, so the positions of their neighbours do not shift.',
		de: 'Position = Wortindex / (Zeilenlänge − 1), aufgeteilt in {bins} gleiche Intervalle; erstes und letztes Wort liegen an den Endpunkten, Ein-Wort-Zeilen in der Mitte. Eine einzelne Zeilenlänge zeigt eine Spalte je Wortplatz. Gezählt werden nur Fließtextzeilen (Paragraphen-Loci); Labels, radialer und kreisförmiger Text sind ausgeschlossen. Ausgeschlossene unsichere Wörter behalten ihren Platz, die Positionen ihrer Nachbarn verschieben sich also nicht.',
	},
	'pos.note.groups': {
		en: 'Glyph groups cfh, ckh, cph, cth, ch and sh use longest match; all other letters count separately. This is a counting convention, not a decipherment. Source: consensus reading of all transcriptions in the folio data.',
		de: 'Die Glyphengruppen cfh, ckh, cph, cth, ch und sh werden per längster Übereinstimmung gezählt, alle anderen Buchstaben einzeln. Das ist eine Zählkonvention, keine Entzifferung. Quelle: Konsenslesung aller Transkriptionen der Folio-Daten.',
	},
	'font.credit': {
		en: 'Glyph font: EVA Hand 1, © Gabriel Landini 1998.',
		de: 'Glyphen-Schrift: EVA Hand 1, © Gabriel Landini 1998.',
	},

	// ── References section ───────────────────────────────────────
	'references.consensusTip': { en: 'Folio {folio}: open consensus transcription', de: 'Folio {folio}: Konsenstranskription öffnen' },

	// ── Page nav ─────────────────────────────────────────────────
	'pageNav.aria': { en: 'Page navigation', de: 'Seitennavigation' },

	// ── Word classes section ─────────────────────────────────────
	'wordClasses.exclList': { en: '…', de: '…' },

	// ── Decipherment document ────────────────────────────────────
	'doc.starsOrHigher': { en: '★★★ or higher', de: '★★★ oder höher' },

	// ── Error page ───────────────────────────────────────────────
	'error.notFound.title': { en: 'Page not found', de: 'Seite nicht gefunden' },
	'error.server.title': { en: 'Server error', de: 'Serverfehler' },
	'error.notFound.body': { en: "This page does not exist. Like a lacuna in the manuscript.", de: 'Diese Seite existiert nicht. Wie eine Lücke im Manuskript.' },
	'error.server.body': { en: 'Something went wrong on the server. Like a corrupted folio.', de: 'Auf dem Server ist etwas schiefgelaufen. Wie ein beschädigtes Folio.' },
	'error.unknown.body': { en: 'Something went wrong.', de: 'Etwas ist schiefgelaufen.' },
	'error.quote': { en: 'New quote', de: 'Neues Zitat' },
	'error.toFolio': { en: 'To the folio', de: 'Zum Folio' },
	'error.home': { en: 'Home', de: 'Startseite' },
	'error.search.hint': { en: 'or search with ⌘K', de: 'Oder mit ⌘K durchsuchen' },
	'error.search.hint.alt': { en: 'or search with Ctrl+K', de: 'Oder mit Strg+K durchsuchen' },

	// ── Language switcher ────────────────────────────────────────
	'lang.en': { en: 'English', de: 'English' },
	'lang.de': { en: 'Deutsch', de: 'Deutsch' },
	'lang.switchTo': { en: 'Switch to {lang}', de: 'Zu {lang} wechseln' },

	// ── Section page chrome ──────────────────────────────────────
	'page.archive.title': { en: 'Archive: Hebrew reading model', de: 'Archiv: Hebräisches Lesemodell' },
	'page.archive.desc': {
		en: 'The archived Hebrew reading model: translator, lexicon and grammar remain as documentation. The readings did not pass the control tests.',
		de: 'Das archivierte hebräische Lesemodell: Übersetzer, Lexikon und Grammatik bleiben als Dokumentation erhalten. Die Lesungen haben die Kontrolltests nicht bestanden.',
	},
	'page.archive.subtitle': { en: 'Documentation, not a decipherment', de: 'Dokumentation, keine Entzifferung' },
	'page.archive.footer': { en: 'Archived Hebrew reading model', de: 'Archiviertes hebräisches Lesemodell' },
	'page.archive-validation.title': { en: 'Archive: Validations', de: 'Archiv: Validierungen' },
	'page.archive-validation.desc': {
		en: 'Tests of the archived Hebrew reading model: backwards test, CUT test, gibberish test and affix table. The model did not pass the control tests.',
		de: 'Tests des archivierten hebräischen Lesemodells: Rückwärtstest, CUT-Test, Gibberish-Test und Affix-Tabelle. Das Modell hat die Kontrolltests nicht bestanden.',
	},
	'page.lexicon.title': { en: 'Lexicon', de: 'Lexikon' },
	'page.lexicon.desc': {
		en: 'Lexicon of the Hebrew reading model for the Voynich manuscript: Hebrew-Aramaic entries, EVA transcription, confidence levels and morphological analysis. The model is archived; the readings did not pass the control tests.',
		de: 'Lexikon des hebräischen Lesemodells für das Voynich-Manuskript: hebräisch-aramäische Einträge, EVA-Transkription, Konfidenzstufen und morphologische Analyse. Das Modell ist archiviert; die Lesungen haben die Kontrolltests nicht bestanden.',
	},
	'page.translator.title': { en: 'Translator', de: 'Übersetzer' },
	'page.translator.desc': {
		en: 'Interactive EVA → Hebrew-Aramaic translator of the Hebrew reading model: lexicon lookup, prefix analysis, grammar flags and word-by-word gloss for any folio. Archived, not validated against controls.',
		de: 'Interaktiver EVA → Hebräisch-Aramäisch-Übersetzer des hebräischen Lesemodells: Lexikonabgleich, Präfixanalyse, Grammatik-Flags und Wort-für-Wort-Glosse für jedes Folio. Archiviert, nicht gegen Kontrollen validiert.',
	},
	'page.translator.subtitle': {
		en: 'Archived Hebrew reading model · {lexicon} lexicon entries · not validated',
		de: 'Archiviertes hebräisches Lesemodell · {lexicon} Lexikoneinträge · nicht validiert',
	},
	'page.grammar.title': { en: 'Grammar', de: 'Grammatik' },
	'page.grammar.desc': {
		en: 'Grammar rules of the Hebrew reading model for the Voynich manuscript: prefix system, suffix system, verb paradigm and formal grammar rules.',
		de: 'Grammatikregeln des hebräischen Lesemodells für das Voynich-Manuskript: Präfix-System, Suffix-System, Verb-Paradigma und formale Grammatikregeln.',
	},
	'page.methodology.title': { en: 'Methodology & character mapping', de: 'Methodik & Zeichenmapping' },
	'page.methodology.desc': {
		en: 'Methodology and character mapping of the archived Hebrew reading model: EVA → Hebrew-Aramaic. Confidence scale, anchor folios, word classes, margin stars and the full EVA character mapping.',
		de: 'Methodik und Zeichenmapping des archivierten hebräischen Lesemodells: EVA → Hebräisch-Aramäisch. Konfidenzskala, Anker-Folios, Wortklassen, Randsterne und vollständiges EVA-Zeichenmapping.',
	},
	'page.validation.title': { en: 'Validation', de: 'Validierung' },
	'page.validation.desc': {
		en: 'Model comparison and falsification protocols for the Voynich manuscript: competing models measured like the manuscript, reading tests against controls, word length, slot grammar, entropy, Zipf, hapax and open problems.',
		de: 'Modellvergleich und Falsifikationsprotokolle zum Voynich-Manuskript: konkurrierende Modelle, gemessen wie das Manuskript, Lesetests gegen Kontrollen, Wortlänge, Slot-Grammatik, Entropie, Zipf, Hapax und offene Probleme.',
	},
	'page.validation.kicker': { en: 'Empirical validation', de: 'Empirische Validierung' },
	'page.validation.subtitle': {
		en: 'Model comparison · Word length · Slot grammar · Entropy · Zipf · Hapax · Open problems',
		de: 'Modellvergleich · Wortlänge · Slot-Grammatik · Entropie · Zipf · Hapax · Offene Probleme',
	},
	'page.folios.title': { en: 'Folio register', de: 'Folio-Register' },
	'page.folios.desc': {
		en: 'Analysis progress of the Voynich manuscript by quire and folio.',
		de: 'Analysefortschritt des Voynich-Manuskripts nach Lage und Folio.',
	},
	'page.folios.subtitle': { en: 'Analysis progress by quire and folio', de: 'Analysefortschritt nach Lage und Folio' },
	'page.folios.kicker': { en: 'Voynich manuscript · {n} analyzable folios', de: 'Voynich-Manuskript · {n} auswertbare Folios' },
	'page.folios.footer': {
		en: '{confirmed} first-analyzed folios · {partial} transcribed · {none} pending',
		de: '{confirmed} erstanalysierte Folios · {partial} transkribiert · {none} ausstehend',
	},
	'page.lexicon.subtitle': {
		en: 'Archived Hebrew reading model · {count} entries · not validated',
		de: 'Archiviertes hebräisches Lesemodell · {count} Einträge · nicht validiert',
	},
	'page.grammar.subtitle': {
		en: 'Archived Hebrew reading model · {rules} rules ({validated} internally checked)',
		de: 'Archiviertes hebräisches Lesemodell · {rules} Regeln ({validated} intern geprüft)',
	},
	'page.methodology.subtitle': {
		en: 'Archived Hebrew reading model: EVA → Hebrew-Aramaic, foundations & formal mapping',
		de: 'Archiviertes hebräisches Lesemodell: EVA → Hebräisch-Aramäisch, Grundlagen & formales Mapping',
	},
	'page.home.title': {
		en: 'The Voynich manuscript: competing models, tested against controls',
		de: 'Das Voynich-Manuskript: konkurrierende Modelle, gegen Kontrollen geprüft',
	},
	'page.home.desc': {
		en: 'Research platform for the Voynich manuscript: cipher, language and gibberish models measured with the same statistics as the manuscript, and pre-registered tests.',
		de: 'Forschungsplattform zum Voynich-Manuskript: Chiffre-, Sprach- und Zufallsmodelle, gemessen mit denselben Kennzahlen wie das Manuskript, und vorregistrierte Tests.',
	},

	// ── API page ─────────────────────────────────────────────────
	'api.page.title': { en: 'API', de: 'API' },
	'api.page.desc': {
		en: 'JSON API for the Voynich manuscript. Every endpoint is documented and testable in the browser.',
		de: 'JSON-API für das Voynich-Manuskript. Alle Endpunkte dokumentiert und im Browser testbar.',
	},
	'api.endpoints.sub': { en: 'JSON endpoints, documented and live-testable', de: 'JSON-Endpunkte, dokumentiert und live testbar' },
	'api.overview.intro': {
		en: 'The application provides JSON API endpoints. All return <code>Content-Type: application/json</code> and set <code>Access-Control-Allow-Origin: *</code>. Every endpoint runs directly in this documentation, no external tool needed.',
		de: 'Die Anwendung stellt JSON-API-Endpunkte bereit. Alle geben <code>Content-Type: application/json</code> zurück und setzen <code>Access-Control-Allow-Origin: *</code>. Jeder Endpunkt läuft direkt in dieser Dokumentation, ohne externes Tool.',
	},
	'api.general': { en: 'General notes', de: 'Allgemeine Hinweise' },
	'api.generalTable.errors.label': { en: 'Errors', de: 'Fehler' },
	'api.generalTable.cors': {
		en: 'All endpoints set <code>Access-Control-Allow-Origin: *</code>.',
		de: 'Alle Endpunkte setzen <code>Access-Control-Allow-Origin: *</code>.',
	},
	'api.generalTable.caching': {
		en: 'Seeded endpoints cache results per <code>(seed, parameter)</code> combination in an in-memory cache.',
		de: 'Endpunkte mit Seed cachen Ergebnisse pro <code>(seed, parameter)</code>-Kombination in einem In-Memory-Cache.',
	},
	'api.generalTable.contentType': {
		en: '<code>application/json; charset=utf-8</code>',
		de: '<code>application/json; charset=utf-8</code>',
	},
	'api.generalTable.errors': {
		en: '<code>400</code> on invalid parameters, <code>404</code> on unknown paths under <code>/api/</code>, <code>500</code> on internal errors. The error object contains an <code>error</code> field; a 404 also names the closest documented endpoint in <code>didYouMean</code> (if any) and links these docs in <code>docs</code>.',
		de: '<code>400</code> bei ungültigen Parametern, <code>404</code> bei unbekannten Pfaden unter <code>/api/</code>, <code>500</code> bei internen Fehlern. Das Fehlerobjekt enthält ein <code>error</code>-Feld; ein 404 nennt zusätzlich den nächstliegenden dokumentierten Endpunkt in <code>didYouMean</code> (falls vorhanden) und verweist in <code>docs</code> auf diese Dokumentation.',
	},
	'api.sidebar.search': { en: 'Search endpoints…', de: 'Endpunkte durchsuchen…' },
	'api.sidebar.overview': { en: 'Overview', de: 'Übersicht' },
	'api.sidebar.empty': { en: 'No endpoints found.', de: 'Keine Endpunkte gefunden.' },
	'api.noResults': { en: 'No endpoints found for “{q}”.', de: 'Keine Endpunkte gefunden für „{q}“.' },

	// ── Validation page ───────────────────────────────────────────
	'val.sidebar.search': { en: 'Search checks…', de: 'Prüfungen durchsuchen…' },
	'val.sidebar.overview': { en: 'Overview', de: 'Übersicht' },
	'val.sidebar.empty': { en: 'No checks found.', de: 'Keine Prüfungen gefunden.' },
	'val.status.pass': { en: 'Target met', de: 'Ziel erreicht' },
	'val.status.warn': { en: 'Warning zone', de: 'Warnzone' },
	'val.status.fail': { en: 'Critical', de: 'Kritisch' },
	'val.status.reference': { en: 'Reference', de: 'Referenz' },
	'val.status.pending': { en: '…', de: '…' },
	'val.method': { en: 'Method', de: 'Methode' },
	'val.overview.intro': {
		en: 'The model comparison measures competing explanations; the other checks describe the text itself. Protocols run in the browser and are reproducible with a fixed seed.',
		de: 'Der Modellvergleich misst konkurrierende Erklärungen; die übrigen Prüfungen beschreiben den Text selbst. Die Protokolle laufen im Browser und sind mit festem Seed reproduzierbar.',
	},
	'val.overview.intro.archive': {
		en: 'These checks test the archived Hebrew reading model against the manuscript, control corpora and its own grammar; the protocols run client-side and are reproducible with a fixed seed. “Target met” means internal consistency, not that a reading beats the controls. That question is answered by the model comparison.',
		de: 'Diese Prüfungen testen das archivierte hebräische Lesemodell gegen das Manuskript, Kontrollkorpora und die eigene Grammatik; die Protokolle laufen clientseitig und sind mit festem Seed reproduzierbar. „Ziel erreicht“ zeigt innere Stimmigkeit, nicht, dass eine Lesung die Kontrollen schlägt. Diese Frage beantwortet der Modellvergleich.',
	},
	'val.overview.toManuscript': { en: '→ Model-independent validation', de: '→ Modellunabhängige Validierung' },
	'val.overview.checksLabel': { en: 'checks', de: 'Prüfungen' },
	'val.overview.legendTitle': { en: 'Status legend', de: 'Status-Legende' },
	'val.overview.legend.pass': {
		en: 'Internal criterion met. Says nothing about whether a reading beats the controls.',
		de: 'Internes Kriterium erfüllt. Sagt nichts darüber, ob eine Lesung die Kontrollen schlägt.',
	},
	'val.overview.legend.warn': {
		en: 'Between target and critical threshold. Worth watching.',
		de: 'Zwischen Ziel und kritischer Schwelle. Zu beobachten.',
	},
	'val.overview.legend.fail': {
		en: 'Critical threshold reached. Finding needs review.',
		de: 'Kritische Schwelle erreicht. Befund muss geprüft werden.',
	},
	'val.overview.legend.neutral': {
		en: 'Reference data or a candidate count, no pass/fail criterion.',
		de: 'Referenzdaten oder Kandidatenzahl, kein Bestehen-Kriterium.',
	},
	'val.overview.subtitle': { en: '{count} checks', de: '{count} Prüfungen' },
	'val.overview.subtitle.archive': { en: '{count} tests of the archived model', de: '{count} Tests des archivierten Modells' },
	'val.archived.tag': { en: 'Test of the archived model', de: 'Test des archivierten Modells' },
	'val.archived.short': { en: 'archived model', de: 'archiviertes Modell' },
	'val.pager.position': { en: 'Check {n} of {total}', de: 'Prüfung {n} von {total}' },
	'val.board.label': { en: 'Validation checks', de: 'Validierungsprüfungen' },
	'val.group.models': { en: 'Model comparison', de: 'Modellvergleich' },
	'val.group.prediction': { en: 'Prediction', de: 'Vorhersage' },
	'val.group.ambiguity': { en: 'Ambiguity & robustness', de: 'Mehrdeutigkeit & Robustheit' },
	'val.group.morphology': { en: 'Morphology', de: 'Morphologie' },
	'val.group.fingerprint': { en: 'Statistical fingerprint', de: 'Statistischer Fingerabdruck' },
	'val.group.problems': { en: 'Open problems', de: 'Offene Probleme' },
	'val.metric.model-comparison': { en: 'Model variants measured like the manuscript', de: 'Modellvarianten, gemessen wie das Manuskript' },
	'val.metric.tests': { en: 'Controlled tests, each with its figures', de: 'Kontrollierte Tests, jeder mit seinen Grafiken' },
	'val.metric.backwards-test': { en: 'Type I predictions confirmed', de: 'Typ-I-Vorhersagen bestätigt' },
	'val.metric.cut': { en: 'TopGap median of the readings', de: 'TopGap-Median der Lesarten' },
	'val.metric.gibberish': { en: 'Highest mean false-positive rate (generator, Markov-2, Naibbe)', de: 'Höchste mittlere Falsch-Positiv-Rate (Generator, Markov-2, Naibbe)' },
	'val.metric.segmentation': { en: 'Salient BPE affix candidates', de: 'Statistisch auffällige BPE-Affixkandidaten' },
	'val.metric.segmentation-grammar': { en: 'BPE affixes confirmed by the grammar', de: 'Von der Grammatik bestätigte BPE-Affixe' },
	'val.metric.edge-check': { en: 'Forms that are edge variants of a stem', de: 'Formen, die Randvarianten eines Stamms sind' },
	'val.metric.zipf': { en: 'Zipf exponent α of the Voynich corpus', de: 'Zipf-Exponent α des Voynich-Korpus' },
	'val.metric.hapax': { en: 'Hapax share of types (34,000-token samples)', de: 'Hapax-Anteil der Typen (34.000-Token-Stichproben)' },
	'val.metric.alphabet-lab': { en: 'Prepared alternative readings of the signs', de: 'Vorbereitete Alternativlesungen der Zeichen' },
	'val.metric.open-problems': { en: 'Problems still open', de: 'Noch offene Probleme' },
	'val.source.live': { en: 'Live · this session', de: 'Live · diese Sitzung' },
	'val.source.data': { en: 'Current data', de: 'Aktueller Datenstand' },
	'val.source.seeded': { en: 'Seed {seed} · current data', de: 'Seed {seed} · aktueller Datenstand' },
	'val.source.reference': { en: 'Reference audit', de: 'Referenz-Audit' },
	'val.source.pending': { en: 'Not run yet', de: 'Noch nicht ausgeführt' },

	// ── Markdown / API doc chrome ────────────────────────────────
	'md.api.title': { en: 'Voynich manuscript: JSON API', de: 'Voynich-Manuskript: JSON-API' },
	'md.api.intro': {
		en: 'This page documents every JSON endpoint of the Voynich manuscript API in a format optimized for LLM-based retrieval systems.',
		de: 'Diese Seite beschreibt alle JSON-Endpunkte der Voynich-Manuskript-API in einem für LLM-basierte Retrieval-Systeme optimierten Format.',
	},
	'md.api.check': { en: 'Method and tables on the validation page', de: 'Methode und Tabellen auf der Validierungsseite' },
	'md.api.fields': { en: 'Response fields', de: 'Response-Felder' },
	'md.api.field': { en: 'Field', de: 'Feld' },
	'md.api.overview': { en: 'Overview', de: 'Übersicht' },
	'md.api.baseUrl': { en: 'Base URL', de: 'Basis-URL' },
	'md.api.general': { en: 'General notes', de: 'Allgemeine Hinweise' },
	'md.api.category': { en: 'Category', de: 'Kategorie' },
	'md.api.endpoints': { en: 'Endpoints', de: 'Endpunkte' },
	'md.api.description': { en: 'Description', de: 'Beschreibung' },
	'md.api.parameters': { en: 'Parameters', de: 'Parameter' },
	'md.api.name': { en: 'Name', de: 'Name' },
	'md.api.type': { en: 'Type', de: 'Typ' },
	'md.api.in': { en: 'In', de: 'In' },
	'md.api.required': { en: 'Required', de: 'Erforderlich' },
	'md.api.default': { en: 'Default', de: 'Standard' },
	'md.api.required.yes': { en: 'yes', de: 'ja' },
	'md.api.required.no': { en: 'no', de: 'nein' },
	'md.api.response.example': { en: 'Response (example)', de: 'Response (Beispiel)' },
	'md.api.examples': { en: 'Examples', de: 'Beispiele' },
	'md.api.generated': { en: 'Generated on {date} from Voynich Manuscript Research Framework v{version}.', de: 'Erzeugt am {date} aus Voynich Manuscript Research Framework v{version}.' },

	// ── Page title suffix / kicker / footer ──────────────────────
	'brand.system': { en: 'Voynich Manuscript Research Framework', de: 'Voynich Manuscript Research Framework' },
	'brand.manuscript': { en: 'Voynich manuscript', de: 'Voynich-Manuskript' },
	'brand.pageSuffix': { en: 'Voynich Manuscript Research Framework', de: 'Voynich Manuscript Research Framework' },
	'brand.kicker': { en: 'Voynich Manuscript Research Framework · Version {v}', de: 'Voynich Manuscript Research Framework · Version {v}' },
	'footer.titleLine': { en: 'Voynich Manuscript Research Framework', de: 'Voynich Manuscript Research Framework' },
	'footer.legal': { en: 'Legal notice & privacy', de: 'Impressum & Datenschutz' },

	// ── Cookie consent ───────────────────────────────────────────
	'cookie.title': { en: 'Cookies & privacy', de: 'Cookies & Datenschutz' },
	'cookie.text': {
		en: 'This site only sets technically necessary cookies, for example to remember your language preference (Voynich Lang). The optional categories below are reserved for future features and stay disabled by default.',
		de: 'Diese Seite setzt ausschließlich technisch notwendige Cookies, etwa um Ihre Sprachwahl zu merken (Voynich-Lang). Die optionalen Kategorien unten sind für künftige Funktionen reserviert und bleiben standardmäßig deaktiviert.',
	},
	'cookie.acceptAll': { en: 'Accept all', de: 'Alle akzeptieren' },
	'cookie.saveSelection': { en: 'Save selection', de: 'Auswahl speichern' },
	'cookie.rejectAll': { en: 'Reject all', de: 'Alle ablehnen' },
	'cookie.necessary': { en: 'Necessary', de: 'Notwendig' },
	'cookie.necessaryDesc': {
		en: 'Required for core functionality, such as your language preference.',
		de: 'Erforderlich für die Grundfunktionen, etwa Ihre Sprachwahl.',
	},
	'cookie.necessaryAlwaysOn': { en: 'always on', de: 'immer aktiv' },
	'cookie.analytics': { en: 'Analytics', de: 'Analyse' },
	'cookie.analyticsDesc': {
		en: 'Anonymous usage statistics. No such cookies are currently set.',
		de: 'Anonyme Nutzungsstatistiken. Derzeit werden keine solchen Cookies gesetzt.',
	},
	'cookie.comfort': { en: 'Comfort', de: 'Komfort' },
	'cookie.comfortDesc': {
		en: 'Additional interface preferences. No such cookies are currently set.',
		de: 'Weitere Oberflächenpräferenzen. Derzeit werden keine solchen Cookies gesetzt.',
	},
	'cookie.ariaIcon': { en: 'Cookie settings', de: 'Cookie-Einstellungen' },
};

/**
 * Translate a chrome message key.
 * @param {'en'|'de'} locale
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function t(locale, key, vars) {
	const entry = MESSAGES[key];
	if (!entry) return key;
	let out = entry[locale] ?? entry[DEFAULT_LOCALE] ?? key;
	if (vars) {
		for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
	}
	return out;
}

/**
 * Pick a localized value from an inline-bilingual string. Accepts a plain
 * string (language-neutral) or a { de, en } object.
 * @param {string | { de: string, en: string } | null | undefined} value
 * @param {'en'|'de'} locale
 * @returns {string}
 */
export function pick(value, locale) {
	if (value == null) return '';
	if (typeof value === 'string') return value;
	return value[locale] ?? value[DEFAULT_LOCALE] ?? '';
}

/**
 * Format a number with the locale's decimal separator.
 * @param {number} n
 * @param {'en'|'de'} locale
 * @param {number} [digits]
 * @returns {string}
 */
export function fmtNumber(n, locale, digits = 1) {
	const s = n.toFixed(digits);
	return locale === 'de' ? s.replace('.', ',') : s;
}

/**
 * Format a date as day, month name and year in the locale's convention.
 * @param {Date | number | string} date - Date, timestamp or ISO date string
 * @param {'en'|'de'} locale
 * @returns {string}
 */
export function fmtDate(date, locale) {
	return new Date(date).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

/** Build date (YYYY-MM-DD), set in vite.config.js; falls back to today outside a Vite build. */
// Plain member access: Vite's define only replaces the exact expression.
const BUILD_DATE = (import.meta.env && import.meta.env.VITE_BUILD_DATE) || new Date().toISOString().slice(0, 10);

/**
 * Localized month-year label of the build, for STATS.date.
 * @param {'en'|'de'} locale
 * @returns {string}
 */
export function dateLabel(locale) {
	return new Date(`${BUILD_DATE}T12:00:00Z`).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * Bilingual error-page quips (randomly picked).
 * @type {Array<{ en: string, de: string }>}
 */
export const ERROR_QUIPS = [
	{
		en: "This page does not exist. Like a lacuna in the manuscript.",
		de: 'Diese Seite existiert nicht. Wie eine Lücke im Manuskript.',
	},
	{
		en: 'The requested route could not be found. Maybe it is hidden in another quire?',
		de: 'Die angefragte Route konnte nicht gefunden werden. Vielleicht ist sie in einer anderen Lage verborgen?',
	},
	{
		en: 'This page cannot be deciphered. Like a folio in an unknown script.',
		de: 'Diese Seite ist nicht entzifferbar. Wie ein Folio in unbekannter Schrift.',
	},
	{
		en: 'There is a lacuna in the codex. This page has not survived.',
		de: 'Hier klafft eine Lücke im Codex. Diese Seite ist nicht überliefert.',
	},
	{
		en: 'Not found. Try the search or a neighboring folio.',
		de: 'Nicht gefunden. Die Suche oder ein benachbartes Folio hilft vielleicht weiter.',
	},
];

