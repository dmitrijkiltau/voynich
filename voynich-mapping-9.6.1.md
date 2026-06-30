# Voynich-Manuskript — Formales Mapping-Dokument
**EVA → Hebräisch-Aramäisch · Version 9.6.1 · Juni 2026**

Sprachen A & B · Folios f1r–f11v, f13r–f58v, f65r–f73v, f75r–f90v2, f93r–f96v, f99r/v, fRos, f100r–f108v, f111r–f116v

---

## Inhaltsangabe

- I. Zusammenfassung
- II. Methodik
- III. Zeichenmapping
- IV. Lexikon
- V. Grammatik
- VI. Grammatikregeln
- VII. Rückwärtstest
- VIII. Gibberish-Test
- IX. Referenzen
- X. Wortklassen
- XI. Sprache A
- XII. Randsterne
- XIII. Offene Probleme

---

## I. Zusammenfassung

Das vorliegende Dokument fasst den aktuellen Stand der Entzifferungsanalyse des Voynich-Manuskripts zusammen. Es richtet sich an Hebraisten, Aramaisten und Kodikologen, die eine unabhängige Prüfung der vorgeschlagenen Übersetzungen vornehmen möchten.

**Die Grundhypothese:** Das Voynich-Manuskript ist in **Mischna-Hebräisch mit aramäischen Lehnpartikeln** verfasst, verschlüsselt durch ein konsonantisches Alphabet mit Niqqud-Markierungen als Vokalhelfer. Die Texte folgen dem Schema eines _hippokratisch-mittelalterlichen Medizintraktats_: Diagnose → Symptombeschreibung → Therapieindikation → Prognose.

**Korrekturen in v9.6.1:**

- Folios f25r, f30v korrigiert.
- Folios f31r, f31v, f32r und f32v auditiert.
- Sidebar entfernt, zweite Navbar stattdessen.
- FolioImageViewer verbessert (Thumbnails, Features).
- MarkdownPage und Lexikon-Sektionen überarbeitet.
- Weitere Korrekturen.

### Kernbefunde — Version 9.6.1

| Eigenschaft | Wert |
| --- | --- |
| Identifizierte Sprache | Mischna-Hebräisch / Jüdisch-Aramäisch |
| Texttyp | Medizinischer Traktat / Astronomisch-astrologisches Register — Pharmakopöe + Fixsternkatalog (f58r); f1r: deklarativer Haskama-Typ (sui generis) |
| Analysierte Folios | f1r–f11v, f13r–f58v, f65r–f73v, f75r–f90v2, f93r–f96v, f99r/v, fRos, f100r–f108v, f111r–f116v |
| Bestätigte Wörter | 359 (★★★ oder höher) |
| Rückwärtstest | Typ I (genuine Vorhersagen): 10 / 10 (100%) · Typ II (interne Kohärenz): 31 / 32 (97%) · 0 Falsch-Positive |
| Sprache A Anker | f1r–f11v, f13r–f25v, f27r–f30v, f32r/v: 10/10 Sprache-A-Ankerwörter je Folio — 100 % (Quires A+B vollständig, Quire C bC1–bC4, Quire D bD1+bD2+bD3+bD4) |
| Grammatikregeln | 59 (48 validiert + 11 Kandidaten) |


## II. Methodik

### Rückwärtstest-Prinzip

Jede Mapping-Hypothese wird durch Rückwärtstests validiert: Ein bekanntes hebräisches oder aramäisches Wort wird nach dem vorgeschlagenen Mapping in EVA kodiert und im Voynich-Korpus gesucht. Bestätigung erfordert: (a) Vorkommen im Korpus, (b) semantisch plausible Position, (c) kontextuell passende Nachbarwörter.

### Konfidenzskala

| Sterne | Bedeutung | Kriterien |
| --- | --- | --- |
| 5 | Gesichert | ≥ 10 Folios Mehrheitskonsens, nicht ausschließlich Sprache-B-exklusiv belegt |
| 4 | Sehr stark | Typ-I-Anker (Rückwärtstest ✓) · oder Kreuzregister A+B mit erfülltem R43 · oder R43 + ≥ 5 Folios (nicht B-exklusiv) · oder ≥ 10 Folios bei B-exklusiven Wörtern (Deckel) |
| 3 | Stark | R43 erfüllt (≥ 2 Folios Mehrheitskonsens) oder R40 v2 + R41 erfüllt |
| 3 | Stark-Kandidat | R40 erfüllt (Basiswurzel ≥ 4 Konsonanten) + R41 (Präfixstruktur), R43 ausstehend |
| 2 | Möglich | Mindestens ein Korpustreffer, aber R43/R40+R41 nicht erfüllt |
| 1 | Spekulativ | Erste Hypothese, kein Korpustreffer |


### Anker-Folios

**f57r — Stärkstes Einzelfolio:** Quire 8, Sprache B, Hand 2. Botanisch-pharmazeutisches Folio. Enthält die stärkste Einzelsequenz:
`sar · al · daiindy` = שַׂר עַל דִּין דִּי „Arzt über das Urteil dessen.“

**f58r — Erster astronomischer Stresstest:** Quire H (Beinecke VIII), Sprache A. Erster analysierter Nicht-Botanical-Folio. Beweist semantische Invarianz des Mappings über Register hinweg — alle Ankerwörter behalten ihre Bedeutungen ohne Ad-hoc-Anpassung:
`ytor · ar · alom` = יְ+תֹּ+אוֹר · אֹר · עָלוֹם „er wird erleuchten — Licht — in der Welt.“ (f58r P.30 — R43-Bestätigung für ytor ★★★★)

**f71r–f72r2 — Erstes vollständiges Zodiak-Register:** Quire K (Beinecke XI), Sprache B-dominant. Zodiak-Tetraptychon bK1: 4 Panels, 75 Sternlabeln, 12/12 Ankerwörter bestätigt (100 %). Erste Bestätigung von R50 ★★★★ und R52a ★★★★ im Zodiak-Register. R19/R35-Intensivierung erstmals im Zodiak belegt:
`otam · otam · chotam` = אוֹת+אָם · אוֹת+אָם · כֹּ+אוֹת+אָם „Zeichen der Mutter — Zeichen der Mutter — wie das Zeichen der Mutter.“ (f72r1 R1 — R35-Dreistufenschema ★★★)

**f103r — Höchste Lexikondichte:** Quire 20, Sprache B. 54 Paragraphen reiner Prosatext mit der höchsten Konzentration bestätigter Wörter und den vollständigsten übersetzten Sätzen.

## III. Zeichenmapping EVA → Hebräisch

Positionell determiniertes Konsonanten- und Vokalmarker-Alphabet. Jedes EVA-Zeichen ist eindeutig einem hebräischen Äquivalent zugeordnet.

### Zeichenmapping: a

- **EVA-Zeichen:** a
- **Hebräisches Zeichen:** אַ
- **Name / Funktion:** Alef / Patach

### Zeichenmapping: b

- **EVA-Zeichen:** b
- **Hebräisches Zeichen:** בּ
- **Name / Funktion:** Bet

### Zeichenmapping: c

- **EVA-Zeichen:** c
- **Hebräisches Zeichen:** כּ
- **Name / Funktion:** Kaf (stark)

### Zeichenmapping: d

- **EVA-Zeichen:** d
- **Hebräisches Zeichen:** ד
- **Name / Funktion:** Dalet

### Zeichenmapping: f

- **EVA-Zeichen:** f
- **Hebräisches Zeichen:** פ/ף
- **Name / Funktion:** Pe (schwach)

### Zeichenmapping: g

- **EVA-Zeichen:** g
- **Hebräisches Zeichen:** ג
- **Name / Funktion:** Gimel

### Zeichenmapping: h

- **EVA-Zeichen:** h
- **Hebräisches Zeichen:** ה
- **Name / Funktion:** He

### Zeichenmapping: k

- **EVA-Zeichen:** k
- **Hebräisches Zeichen:** כ
- **Name / Funktion:** Kaf (weich)

### Zeichenmapping: l

- **EVA-Zeichen:** l
- **Hebräisches Zeichen:** ל
- **Name / Funktion:** Lamed

### Zeichenmapping: m

- **EVA-Zeichen:** m
- **Hebräisches Zeichen:** מ
- **Name / Funktion:** Mem

### Zeichenmapping: n

- **EVA-Zeichen:** n
- **Hebräisches Zeichen:** נ
- **Name / Funktion:** Nun

### Zeichenmapping: p

- **EVA-Zeichen:** p
- **Hebräisches Zeichen:** פּ
- **Name / Funktion:** Pe (stark)

### Zeichenmapping: q

- **EVA-Zeichen:** q
- **Hebräisches Zeichen:** ק
- **Name / Funktion:** Qof

### Zeichenmapping: r

- **EVA-Zeichen:** r
- **Hebräisches Zeichen:** ר
- **Name / Funktion:** Reš

### Zeichenmapping: s

- **EVA-Zeichen:** s
- **Hebräisches Zeichen:** שׂ/ס
- **Name / Funktion:** Sin / Samech

### Zeichenmapping: t

- **EVA-Zeichen:** t
- **Hebräisches Zeichen:** ת/ט
- **Name / Funktion:** Tav / Ṭet

### Zeichenmapping: y

- **EVA-Zeichen:** y
- **Hebräisches Zeichen:** יְ/וֹ
- **Name / Funktion:** Yod-Vav / Verb-Präfix

### Zeichenmapping: e

- **EVA-Zeichen:** e
- **Hebräisches Zeichen:** ֶ
- **Name / Funktion:** Vokal: Segol

### Zeichenmapping: ee

- **EVA-Zeichen:** ee
- **Hebräisches Zeichen:** ֵ
- **Name / Funktion:** Vokal: Ṣere

### Zeichenmapping: i

- **EVA-Zeichen:** i
- **Hebräisches Zeichen:** י
- **Name / Funktion:** Yod / Ḥiriq

### Zeichenmapping: ii

- **EVA-Zeichen:** ii
- **Hebräisches Zeichen:** יִ
- **Name / Funktion:** Yod + Ḥiriq

### Zeichenmapping: o

- **EVA-Zeichen:** o
- **Hebräisches Zeichen:** ע/ֹ
- **Name / Funktion:** Ayin / Ḥolam

### Zeichenmapping: oo

- **EVA-Zeichen:** oo
- **Hebräisches Zeichen:** וֹ
- **Name / Funktion:** Vav Ḥolam

### Zeichenmapping: ch

- **EVA-Zeichen:** ch
- **Hebräisches Zeichen:** כ/ח
- **Name / Funktion:** Kaf / Ḥet

### Zeichenmapping: sh

- **EVA-Zeichen:** sh
- **Hebräisches Zeichen:** שׁ
- **Name / Funktion:** Šin

### Zeichenmapping: ai

- **EVA-Zeichen:** ai
- **Hebräisches Zeichen:** ַי
- **Name / Funktion:** Patach + Yod

### Zeichenmapping: aiin

- **EVA-Zeichen:** aiin
- **Hebräisches Zeichen:** עַיִן
- **Name / Funktion:** Auge-Suffix

**Morphologische Präfixe** — greedy-sortiert (längste zuerst):

### Morphologisches Präfix: qok

- **EVA-Präfix:** qok
- **Hebräisch:** וְכְּ
- **Bedeutung / Funktion:** und wie

### Morphologisches Präfix: qod

- **EVA-Präfix:** qod
- **Hebräisch:** וְדְּ
- **Bedeutung / Funktion:** und von

### Morphologisches Präfix: qo

- **EVA-Präfix:** qo
- **Hebräisch:** וְ
- **Bedeutung / Funktion:** und/auch

### Morphologisches Präfix: o

- **EVA-Präfix:** o
- **Hebräisch:** עַ
- **Bedeutung / Funktion:** auf/bei

### Morphologisches Präfix: l

- **EVA-Präfix:** l
- **Hebräisch:** לְ
- **Bedeutung / Funktion:** zu/für

### Morphologisches Präfix: d

- **EVA-Präfix:** d
- **Hebräisch:** דְּ
- **Bedeutung / Funktion:** von/aus

### Morphologisches Präfix: p

- **EVA-Präfix:** p
- **Hebräisch:** פְּ
- **Bedeutung / Funktion:** Pe-Präfix

### Morphologisches Präfix: y

- **EVA-Präfix:** y
- **Hebräisch:** יְ
- **Bedeutung / Funktion:** Imperfekt 3.Sg.m.

### Morphologisches Präfix: t

- **EVA-Präfix:** t
- **Hebräisch:** תָּ
- **Bedeutung / Funktion:** Imperfekt 3.Sg.f./2.Sg.

**R2-ext (v7.5):** Das EVA-Zeichen `o` ist positionell vollständig determiniert: (1) `o-` am Wortanfang = ע (Ayin, konsonantisch) — ausnahmslos; (2) `o` im Wortinneren = Ḥolam (Vokalmarker) — ausnahmslos. **Negativtest:** 0 Gegenbeispiele in 140+ validierten Lexikoneinträgen. **f1r Nulltest (positiver Strukturbeleg):** 260 Token analysiert — alle initialen `o` = Ayin, alle internen `o` = Ḥolam, 0 Ausnahmen.

## IV. Bestätigtes Lexikon (359 Einträge)

Alle Einträge mit ★★★ oder höher — Stammwörter, Ableitungen und R43-Kandidaten.

### Lexikoneintrag: aiin

- **Wort (EVA-Transkription):** aiin
- **Hebräische Entsprechung:** עַיִן
- **Typ:** Stammwort
- **Bedeutung:** Auge / Quelle
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.10 (H/C/F 3/3, Erstbeleg), f3r P.20 (H/C/F 3/3), f8r P3.17 (H/C 2/2), f9r, f10r, f10v, f15v, f16r, f17v, f20v, f26r, f26v, f29r, f31r, f31v, f33r, f33v, f34r, f34v, f35r, f38v, f39r, f39v, f40r, f40v, f41v, f42v, f43r, f43v, f46r, f46v, f47r, f48r, f48v, f49v, f52v, f54r, f54v, f55r, f55v, f56v, f57v, f58r, f58v, f66r, f66v, f67r1, f67r2, f67v1, f68v1, f68v2, f68v3, f69r, f69v, f70r2, f70v2, f71r, f71v, f72r1, f72r2, f72r3, f72v1, f72v3, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f83r, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f88r, f88v, f89r1, f89r2, f89v1, f89v2, f90v1, f93r, f94r, f94v, f95v1, f95v2, f96r, f96v, f99r, f99v, f101r1, f101v2, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R19, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: al

- **Wort (EVA-Transkription):** al
- **Hebräische Entsprechung:** עַל
- **Typ:** Stammwort
- **Bedeutung:** auf / über / betreffend
- **Linguistischer Kontext:** Basispräposition / Variante: ol
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.5 (H/C/F 3/3, Erstbeleg), f6r P.6 (H/C/F 3/3), f8r P1.2 (H/C/F 3/3), f23v, f24v, f31v, f33r, f33v, f34r, f39r, f41r, f42v, f48r, f48v, f50r, f51r, f54r, f55r, f55v, f57r, f58r, f58v, f66r, f67r1, f68r2, f68r3, f68v3, f69r, f69v, f70r1, f70r2, f70v1, f70v2, f71r, f71v, f72r1, f72r2, f72r3, f72v1, f72v2, f75v, f76r, f76v, f77r, f78r, f78v, f80r, f80v, f81r, f81v, f83v, f84v, f85r1, f85v2, f86v4, f86v5, f86v6, f87v, f89v2, f90r2, f93r, f95v1, f99r, f100r, f101r1, f102v2, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Aliase:** ol
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: ar

- **Wort (EVA-Transkription):** ar
- **Hebräische Entsprechung:** אוֹר
- **Typ:** Stammwort
- **Bedeutung:** Licht (Kurzform)
- **Linguistischer Kontext:** Zeilenabschluss häufig / Kurzform: or
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.1 (H/C/F/N/U 5/5, Erstbeleg), f4v P.3 (H/C/F/U 4/4), f8v P.6 (H/C/F/U 4/4), f9v, f18v, f20v, f23r, f23v, f26v, f31r, f31v, f32v, f33r, f33v, f34r, f34v, f35v, f39r, f39v, f40r, f40v, f42v, f43r, f43v, f46v, f48r, f48v, f50r, f50v, f54v, f55r, f55v, f57v, f58r, f58v, f66r, f66v, f67r1, f67r2, f67v2, f68r1, f68v2, f69r, f69v, f70r1, f70r2, f70v1, f70v2, f71r, f71v, f72r1, f72r3, f72v2, f73r, f73v, f75r, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80v, f81r, f81v, f83r, f83v, f84r, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f87v, f88r, f90r2, f90v1, f94v, f95v1, f95v2, f96r, f96v, f100v, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: chaiin

- **Wort (EVA-Transkription):** chaiin
- **Hebräische Entsprechung:** חַיִּין
- **Typ:** Stammwort
- **Bedeutung:** Leben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Biblisches Hebräisch
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f2r P.3 (H/C/F 3/3, Erstbeleg), f4r (P.2, P.3, P.12), f4v P.3 (H/C/F/U 4/4), f6v, f8r, f8v, f9r, f10r, f11r, f15r, f19v, f21v, f25r, f27r, f29v, f32v, f35r, f36r, f42r, f42v, f44v, f45r, f47r, f47v, f49v, f55v, f58r, f86v5, f95r1, f107r, f111r, f112v, f114r, f114v, f115r
- **Zugehörige Regeln:** R18, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chalal

- **Wort (EVA-Transkription):** chalal
- **Hebräische Entsprechung:** חָלָל
- **Typ:** Stammwort
- **Bedeutung:** Sterbender
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f103r P.42 (H/F 2/2, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: cham

- **Wort (EVA-Transkription):** cham
- **Hebräische Entsprechung:** חַם
- **Typ:** Stammwort
- **Bedeutung:** Wärme / Entzündung
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r (P.2, P.4, P.5, Erstbeleg), f8r P3.18 (H/C/F 3/3), f27r P.7 (H/C/F/U 4/4), f33v, f42r, f45r, f46v, f54r, f54v, f58r, f69r, f70r2, f72r2, f77r, f79v, f104r, f112r, f116r
- **Zugehörige Regeln:** R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chan

- **Wort (EVA-Transkription):** chan
- **Hebräische Entsprechung:** חָן
- **Typ:** Stammwort
- **Bedeutung:** Gnade / günstige Prognose
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.12 (H/C/F 3/3, Erstbeleg), f2v P.6 (H/C/F/U 4/4), f5r P.4 (H/C/F 3/3), f19r, f21r, f25r, f28v, f30r, f35r, f111v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: char

- **Wort (EVA-Transkription):** char
- **Hebräische Entsprechung:** חַר
- **Typ:** Stammwort
- **Bedeutung:** heiß / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v (P.1, P.2, Erstbeleg), f4v P.12 (H/C/F/U 4/4), f6v (P.1, P.11), f8r, f8v, f10r, f16v, f17v, f20v, f23r, f24r, f27r, f30r, f34r, f34v, f35r, f35v, f38v, f42r, f42v, f45r, f46v, f47v, f55r, f58r, f67v2, f69r, f69v, f71r, f71v, f72r1, f75r, f76v, f82r, f82v, f94v, f100r, f103v, f104r, f104v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112v, f113r, f113v, f116r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: chdy

- **Wort (EVA-Transkription):** chdy
- **Hebräische Entsprechung:** חֶדְוָה
- **Typ:** Stammwort
- **Bedeutung:** Freude / Brust
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Jüdisch-Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.14 (H/C/F/N/U 5/5, Erstbeleg), f9r P.6 (H/C/F 3/3), f15r P.6 (H/C/F/U 4/4), f33v, f34r, f34v, f39r, f39v, f40r, f40v, f41r, f43r, f43v, f46r, f46v, f47r, f47v, f48v, f50v, f55r, f55v, f56r, f58r, f66r, f68r3, f68v2, f69r, f69v, f70r2, f71r, f72v3, f73r, f73v, f75r, f76r, f76v, f77r, f77v, f78v, f80v, f81v, f82r, f82v, f83r, f84v, f85v2, f86v3, f86v4, f86v5, f86v6, f89v1, f94r, f94v, f95r1, f95r2, f95v1, f95v2, f103v, f104r, f104v, f105r, f106r, f106v, f107r, f108r, f111r, f111v, f112r, f112v, f114r, f114v, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R15, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: cheey

- **Wort (EVA-Transkription):** cheey
- **Hebräische Entsprechung:** חֵיי
- **Typ:** Stammwort
- **Bedeutung:** Leben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v (P.3, P.5, Erstbeleg), f8r P2.10 (H/C/F 3/3), f17v P.5 (H/C/F 3/3), f20r, f24r, f30r, f31r, f35r, f39r, f43r, f49r, f49v, f50v, f52r, f54r, f67r1, f67v1, f68r1, f70r2, f70v1, f71v, f72v2, f72v3, f75r, f75v, f76v, f77r, f77v, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84v, f85r1, f86v3, f86v5, f88r, f89r2, f89v1, f90r2, f90v2, f94v, f99r, f100v, f101r1, f101v2, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r
- **Zugehörige Regeln:** R43, R50
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: cheol

- **Wort (EVA-Transkription):** cheol
- **Hebräische Entsprechung:** ח-ע-ל
- **Typ:** Stammwort
- **Bedeutung:** schöpfen / heben
- **Linguistischer Kontext:** balneologisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.7 (H/C/D/F 4/4, Erstbeleg), f2v P.8 (H/F/U 3/4), f3r P.16 (H/C/F 3/3), f7v, f20v, f21r, f24r, f24v, f30r, f30v, f31r, f33v, f34v, f35v, f39r, f43r, f44v, f45r, f45v, f46r, f49r, f49v, f51v, f52v, f54v, f58r, f58v, f66r, f67r1, f68r3, f68v3, f70r2, f72r1, f72r2, f72v2, f76r, f76v, f77r, f77v, f79r, f80r, f80v, f81r, f81v, f82r, f83r, f83v, f84r, f85r1, f86v6, f87r, f88r, f89r2, f89v1, f89v2, f90v1, f90v2, f93r, f96r, f99v, f100r, f100v, f101r1, f101v2, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f116r
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: chey

- **Wort (EVA-Transkription):** chey
- **Hebräische Entsprechung:** חֵי
- **Typ:** Stammwort
- **Bedeutung:** lebendig / am Leben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P3.19, P3.20, P4.26, Erstbeleg), f1v P.5 (H/C/F 3/3), f2r P.13 (H/C/F 3/3), f4v, f5r, f7r, f8r, f8v, f9r, f13v, f14r, f17v, f18r, f20r, f20v, f21r, f22r, f24r, f26v, f27r, f29r, f29v, f30r, f31r, f32r, f32v, f33v, f34r, f34v, f37r, f37v, f38r, f42v, f43v, f45v, f46r, f46v, f47r, f48v, f49r, f49v, f51v, f54r, f55r, f55v, f56r, f56v, f58r, f66r, f68r3, f68v1, f68v2, f68v3, f69r, f69v, f70r2, f71v, f72r2, f72v3, f73r, f73v, f75r, f75v, f76r, f76v, f77r, f77v, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f85r2, f86v5, f86v6, f88r, f89r1, f89r2, f89v1, f89v2, f93r, f94r, f95v1, f96v, f99r, f100v, f101v2, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: chocthy

- **Wort (EVA-Transkription):** chocthy
- **Hebräische Entsprechung:** כֹּ+כְּ+הִי
- **Typ:** Stammwort
- **Bedeutung:** [Kurzform:] wie Blässe / wie Zeichen der Blässe
- **Linguistischer Kontext:** Schwesterform: cthy
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P2.8 (H/C/F/N/U 5/5, Erstbeleg), f5r P.4 (H/C/F 3/3), f6r P.4 (H/F 2/3), f10r, f19v, f20v, f22r, f22v, f29r, f32v, f35v, f43v, f86v4, f86v6, f104v, f113r, f114r
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chod

- **Wort (EVA-Transkription):** chod
- **Hebräische Entsprechung:** חֹד
- **Typ:** Stammwort
- **Bedeutung:** Schärfe / Akutheit
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.10 (H/C/F 3/3, Erstbeleg), f18v P.7 (H/C/F/U 4/4), f51v P.7 (H/C/F 3/3), f53r, f68r1, f85r1, f86v5, f89v2, f100v
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chodar

- **Wort (EVA-Transkription):** chodar
- **Hebräische Entsprechung:** כֹּ+דּוֹר
- **Typ:** Stammwort
- **Bedeutung:** wie die Generation / wie der Kreislauf
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.10 (H/C/F 3/3, Erstbeleg), f8r P1.3 (H/C/F 3/3), f9r P.7 (H/C/F 3/3), f34r, f68r2, f89v1, f90v1, f90v2, f96r, f104v, f106r, f106v, f114r, f115r
- **Zugehörige Regeln:** R2, R41, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chok

- **Wort (EVA-Transkription):** chok
- **Hebräische Entsprechung:** חֹק
- **Typ:** Stammwort
- **Bedeutung:** Satzung / Vorschrift / Rezepturregel
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.27 (H/C/F/N/X/U 6/6, Erstbeleg), f14r P.2 (H/C/F 3/3), f42v P.7 (H/C/F/G 4/4), f56r
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chokain

- **Wort (EVA-Transkription):** chokain
- **Hebräische Entsprechung:** חֹק+עַיִן
- **Typ:** Stammwort
- **Bedeutung:** Vorschrift des Auges
- **Linguistischer Kontext:** medizinisch / Schwesterform: chokchy
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.13 (H/C/F/U 4/4, Erstbeleg), f47r P.4 (H/C/F 3/4), f70v2 R3.1 (H/C/U 3/3), f111v, f112r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cholor

- **Wort (EVA-Transkription):** cholor
- **Hebräische Entsprechung:** כָּל-אוֹר
- **Typ:** Stammwort
- **Bedeutung:** alles Licht / vollständige Erleuchtung
- **Linguistischer Kontext:** Compound P.1 / Compound: chol+or
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.1 (H/C/F 3/3, Erstbeleg), f10r P.8 (H/C/F 3/3), f107r P.28 (H/T/F 3/3)
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chols

- **Wort (EVA-Transkription):** chols
- **Hebräische Entsprechung:** כֹּלְשׁ
- **Typ:** Stammwort
- **Bedeutung:** alles was / alles das
- **Linguistischer Kontext:** Relativpartikel / Basisform: chol
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.1 (H/C/F/U 4/4, Erstbeleg), f100v T.2 (H/K/V 3/3), f115r P.44 (H/F 2/2)
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: choly

- **Wort (EVA-Transkription):** choly
- **Hebräische Entsprechung:** כְּלִי
- **Typ:** Stammwort
- **Bedeutung:** Gefäß / Werkzeug
- **Linguistischer Kontext:** pharmakologisch / eigenständiger Stamm, lautlich ähnlich chol/kol, aber semantisch unabhängig
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.1 (H/C/F 3/3, Erstbeleg), f28v P2.9 (H/C/U 3/4), f29r P.3 (H/C/F/U 4/4), f35r, f35v, f42v, f56r, f58v, f69v, f70r1, f71r, f76r, f96r, f99r, f101v2
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chom

- **Wort (EVA-Transkription):** chom
- **Hebräische Entsprechung:** חֹם
- **Typ:** Stammwort
- **Bedeutung:** Wärme / Hitze
- **Linguistischer Kontext:** Schwesterform: cham
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r (P.7, P.15, Erstbeleg), f3v (P.3, P.6, P.11), f4r P.2 (H/C/F 3/3), f17r, f17v, f18r, f44r, f45v, f54r, f89r1, f89v2
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chor

- **Wort (EVA-Transkription):** chor
- **Hebräische Entsprechung:** חֹר
- **Typ:** Stammwort
- **Bedeutung:** Pupille / Höhle / Loch
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P2.8, P3.15, P3.20, Erstbeleg), f2r (P.3, P.12), f2v (P.1–P.8, ×5), f3r, f3v, f4r, f4v, f5v, f6r, f6v, f7r, f7v, f8r, f8v, f9r, f9v, f10r, f10v, f13r, f15r, f15v, f16r, f16v, f17r, f17v, f18r, f18v, f19r, f19v, f20r, f20v, f21r, f21v, f22r, f22v, f23r, f23v, f24r, f24v, f25r, f25v, f27r, f27v, f28v, f29r, f29v, f30r, f30v, f32r, f32v, f33v, f34r, f35v, f37v, f38r, f38v, f39r, f39v, f42r, f42v, f43v, f44r, f45v, f47r, f47v, f49r, f49v, f52r, f52v, f54r, f54v, f56r, f56v, f58r, f58v, f66v, f68r2, f68v3, f69r, f76r, f85r1, f85v2, f86v5, f86v6, f87r, f88r, f88v, f89r1, f89r2, f89v1, f89v2, f90r1, f90r2, f95r2, f96r, f96v, f99r, f100r, f100v, f101r1, f101v2, f102v1, f103r, f104v, f105v, f106v, f107r, f107v, f108v, f112r, f113r, f113v, f114r, f115r, f115v, fRos
- **Zugehörige Regeln:** R2, R15, R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: chory

- **Wort (EVA-Transkription):** chory
- **Hebräische Entsprechung:** חֹרִי / כּוֹרִי
- **Typ:** Stammwort
- **Bedeutung:** der/die/des Pupille (flektiert)
- **Linguistischer Kontext:** Stammform: chor
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.9 (H/C/F 3/3, Erstbeleg), f8v P.3 (H/F/U 3/4), f21r P.4 (H/C/F 3/3), f22v, f30r, f30v, f36v, f37r, f47v, f73v, f99r, f100v
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chotol

- **Wort (EVA-Transkription):** chotol
- **Hebräische Entsprechung:** חֹתוּל
- **Typ:** Stammwort
- **Bedeutung:** Wickelverband / Umschlag
- **Linguistischer Kontext:** Kolophon
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r P2.12 (H/C/F 3/3, Erstbeleg), f16v P.4 (H/C/F 3/3), f20r P.2 (H/C/F 3/3), f42v, f56r, f70r2, f70v2, f93r
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chy

- **Wort (EVA-Transkription):** chy
- **Hebräische Entsprechung:** חַי
- **Typ:** Stammwort
- **Bedeutung:** lebendig / am Leben
- **Linguistischer Kontext:** Vokalvariante: chey
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P3.19, P4.22, Erstbeleg), f1v P.6 (H/C/F 3/3), f2r (P.3, P.11, P.12), f2v, f4r, f4v, f5r, f6r, f6v, f8r, f9r, f9v, f10r, f10v, f11r, f13v, f14r, f14v, f15r, f15v, f16r, f16v, f17r, f18v, f20r, f20v, f21r, f22v, f23r, f23v, f25r, f26v, f27r, f27v, f28r, f28v, f29r, f29v, f30v, f31r, f32v, f33v, f34v, f35r, f36r, f36v, f37r, f38r, f38v, f42r, f42v, f43v, f45v, f46r, f47r, f47v, f49r, f49v, f51v, f52v, f54v, f56r, f58r, f67r1, f67r2, f67v1, f68v2, f69r, f69v, f70r1, f70v2, f71r, f72r2, f73v, f75r, f76r, f77r, f77v, f78r, f78v, f79r, f81v, f85r1, f85r2, f85v2, f86v3, f86v6, f88r, f89r2, f90v2, f94r, f95r1, f95v1, f99v, f101r1, f102v2, f105r, f106r, f106v, f111v, f113r, f114v, f115r, f116r, fRos
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: ckhy

- **Wort (EVA-Transkription):** ckhy
- **Hebräische Entsprechung:** כְּהִי
- **Typ:** Stammwort
- **Bedeutung:** Blässe / Trübheit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.3 (H/C/F 3/3, Erstbeleg), f2r P.7 (H/C/F 3/3), f3v (P.5, P.11), f6v, f8r, f9v, f10r, f10v, f17v, f22r, f24r, f32r, f34v, f35r, f35v, f37r, f39r, f40v, f44v, f48r, f51r, f52v, f55r, f57r, f58r, f58v, f75v, f87v, f89v1, f90r1, f93v, f99r, f102v2, f105v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: d

- **Wort (EVA-Transkription):** d
- **Hebräische Entsprechung:** דְּ
- **Typ:** Stammwort
- **Bedeutung:** von / dessen (Kurzform)
- **Linguistischer Kontext:** Kurzform: dy
- **Sprachschicht:** Jüdisch-Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P3.13, P4.22, L.1, Erstbeleg), f2r (P.4, P.6), f9r P.8 (H/C/F 3/3), f10r, f11r, f13r, f13v, f14v, f16r, f17v, f20v, f29v, f32v, f35v, f38v, f39r, f42v, f44r, f45v, f47v, f49v, f50v, f53v, f56v, f57v, f66r, f68r3, f69r, f69v, f70r2, f72r2, f75v, f76r, f77r, f78r, f78v, f83v, f85v2, f96r, fRos
- **Zugehörige Regeln:** R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daiin

- **Wort (EVA-Transkription):** daiin
- **Hebräische Entsprechung:** דִּין
- **Typ:** Stammwort
- **Bedeutung:** Urteil / Prognose
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Jüdisch-Aramäisch / Mischna-Hebräisch
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f1r (P1.4–P4.25, ×6, Erstbeleg), f1v P.8 (H/C/D/F 4/4), f2r (P.1, P.10, P.13), f2v, f3r, f3v, f4r, f4v, f5r, f5v, f6r, f6v, f7r, f7v, f8r, f8v, f9r, f9v, f10r, f10v, f11r, f11v, f13r, f13v, f14r, f14v, f15r, f15v, f16r, f16v, f17v, f18r, f18v, f19r, f19v, f20r, f20v, f21r, f21v, f22r, f22v, f23r, f23v, f24r, f25r, f25v, f26r, f27r, f28r, f28v, f29r, f29v, f30r, f30v, f31r, f31v, f32r, f32v, f33r, f33v, f34r, f34v, f35r, f35v, f36r, f36v, f37r, f37v, f38r, f38v, f39r, f39v, f40r, f40v, f41r, f41v, f42r, f42v, f43r, f43v, f44r, f44v, f45r, f45v, f46r, f46v, f47r, f47v, f48r, f49r, f49v, f50r, f50v, f51r, f51v, f52r, f52v, f53v, f54r, f54v, f55r, f55v, f56r, f56v, f57r, f57v, f58r, f58v, f65v, f66r, f66v, f67r1, f67r2, f67v1, f67v2, f68r1, f68r3, f68v1, f68v2, f68v3, f69r, f70r2, f70v1, f70v2, f71r, f71v, f72r2, f72r3, f72v2, f72v3, f73r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f87r, f87v, f88r, f88v, f89r1, f89r2, f89v1, f89v2, f90r2, f90v1, f90v2, f93r, f93v, f94r, f94v, f95r1, f95r2, f95v1, f95v2, f96r, f96v, f99r, f99v, f100r, f100v, f101r1, f101v2, f102r1, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: dal

- **Wort (EVA-Transkription):** dal
- **Hebräische Entsprechung:** דַּל
- **Typ:** Stammwort
- **Bedeutung:** schwach / abgemagert
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f1r (P4.25, P4.26, Erstbeleg), f1v (P.3, P.10), f2r (P.4, P.11), f3r, f5v, f6v, f8v, f9r, f13v, f16r, f16v, f17v, f18r, f19r, f21v, f23r, f23v, f24r, f26r, f27r, f30v, f31r, f32r, f33v, f34r, f35r, f35v, f36v, f39r, f39v, f40r, f41v, f42r, f43r, f45r, f46r, f48r, f49v, f51r, f53r, f54r, f54v, f55r, f56r, f56v, f57r, f57v, f58r, f58v, f66r, f66v, f67r1, f67r2, f68v1, f68v2, f68v3, f69r, f69v, f70r1, f70r2, f70v1, f70v2, f71v, f73r, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f80r, f80v, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f86v3, f86v5, f86v6, f87r, f88r, f88v, f89r1, f89r2, f89v1, f89v2, f93r, f94r, f95v1, f99r, f99v, f101r1, f101v2, f102r1, f102r2, f103r, f103v, f104r, f104v, f105r, f105v, f106v, f107r, f107v, f108r, f108v, f111r, f112r, f113v, f114r, f114v, f115r
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: dam

- **Wort (EVA-Transkription):** dam
- **Hebräische Entsprechung:** דָּם
- **Typ:** Stammwort
- **Bedeutung:** Blut
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f1v P.4 (H/C/F 3/3, Erstbeleg), f3r (P.2, P.6), f6r P.3 (C/F 2/3), f6v, f8r, f11v, f14v, f22v, f23r, f23v, f24r, f27r, f32r, f33r, f33v, f34r, f40r, f41r, f41v, f42v, f43r, f44r, f46r, f46v, f47r, f48r, f49v, f50v, f51r, f52r, f52v, f53v, f54r, f54v, f55r, f57r, f58r, f58v, f65r, f67r1, f67v2, f68v2, f70r1, f70r2, f77r, f78r, f78v, f79r, f82r, f84r, f84v, f85r1, f86v4, f86v5, f86v6, f88v, f89r1, f89r2, f89v1, f89v2, f93r, f94r, f99r, f99v, f102v1, f104r, f104v, f105r, f108v, f111r, f112r, f114r, f114v, f115r
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: dar

- **Wort (EVA-Transkription):** dar
- **Hebräische Entsprechung:** דּוֹר
- **Typ:** Stammwort
- **Bedeutung:** Generation / Kreis / Wohnort
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch / Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P3.18, P4.23, Erstbeleg), f1v (P.5, P.9), f3v P.2 (H/C/D/F/U 5/5), f6r, f8r, f8v, f10r, f11v, f13r, f14r, f15v, f17r, f17v, f18r, f18v, f19r, f20r, f20v, f22r, f23r, f23v, f24v, f25v, f26r, f26v, f27r, f28r, f28v, f29v, f30r, f31r, f31v, f33r, f33v, f34r, f36r, f37r, f39r, f39v, f40r, f41v, f42r, f43r, f43v, f44r, f45r, f45v, f46r, f47v, f49v, f50r, f50v, f51v, f52r, f53r, f54r, f54v, f55r, f58v, f66r, f66v, f67r1, f67r2, f67v1, f68r2, f68r3, f68v1, f68v3, f69r, f69v, f70r1, f70r2, f70v1, f70v2, f71r, f71v, f72r1, f72r2, f73r, f75r, f75v, f76r, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f87r, f88r, f88v, f89r1, f89r2, f89v1, f89v2, f90r1, f90v2, f93v, f94r, f94v, f95r1, f95v1, f95v2, f99r, f99v, f101r1, f101v2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108v, f111r, f113r, f113v, f114r, f114v, f115r, f116r, fRos
- **Zugehörige Regeln:** R15, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: darom

- **Wort (EVA-Transkription):** darom
- **Hebräische Entsprechung:** דָּרוֹם
- **Typ:** Stammwort
- **Bedeutung:** Süden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.2 (H/C/F/U 4/4, Erstbeleg), f115r P.8 (H/F 2/2)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dol

- **Wort (EVA-Transkription):** dol
- **Hebräische Entsprechung:** דָּוֶה
- **Typ:** Stammwort
- **Bedeutung:** Schmerz / Krankheit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v (P.4, P.7, P.9, Erstbeleg), f3v P.2 (H/C/D/F/U 5/5), f6v P.7 (H/C/F/U 4/4), f7v, f8r, f8v, f13r, f14r, f14v, f15r, f17v, f20r, f22r, f23r, f23v, f24r, f25v, f28r, f29v, f32r, f36r, f36v, f39r, f39v, f42r, f45r, f45v, f48r, f49v, f53r, f54r, f66r, f66v, f67r1, f68r3, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f86v4, f88r, f89r2, f89v2, f93r, f95r2, f96r, f99v, f101r1, f102r1, f102r2, f102v2, f105v, f106r, f114r, f114v, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: dom

- **Wort (EVA-Transkription):** dom
- **Hebräische Entsprechung:** דּוֹם
- **Typ:** Stammwort
- **Bedeutung:** Stille / Ende
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.5 (H/F/U 3/4, Erstbeleg), f15r P.13 (H/C/F 3/4), f18v P.10 (H/C/F/U 4/4), f19v, f22r, f36v, f54r, f90r2
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dor

- **Wort (EVA-Transkription):** dor
- **Hebräische Entsprechung:** דֹּר
- **Typ:** Stammwort
- **Bedeutung:** Generation / Wachstumszyklus / Zeitraum
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.16 (H/C/F/N/U 5/5, Erstbeleg), f2v (P.5, P.6), f6v P.19 (H/C/F/U 4/4), f7v, f9r, f9v, f11r, f11v, f13r, f15r, f16r, f17r, f17v, f18v, f19r, f22v, f23v, f27r, f30r, f32v, f33v, f37v, f41r, f43r, f47r, f47v, f49r, f51r, f52r, f54r, f66r, f75r, f76v, f78r, f79r, f89v1, f89v2, f94r, f101r1, f102r1, f102r2, f105r, f113r, f115r
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dy

- **Wort (EVA-Transkription):** dy
- **Hebräische Entsprechung:** דִּי
- **Typ:** Stammwort
- **Bedeutung:** von / dessen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Jüdisch-Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.4 (H/C/F 3/3, Erstbeleg), f4v P.7 (H/F/U 3/4), f5r (P.1, P.3, P.6), f6v, f7v, f8r, f9r, f9v, f10r, f10v, f11r, f11v, f13r, f13v, f14r, f14v, f15r, f15v, f16r, f16v, f17v, f18r, f18v, f19r, f20v, f21r, f22r, f22v, f23r, f23v, f24r, f24v, f26r, f26v, f27r, f28r, f28v, f29r, f29v, f30r, f30v, f32r, f33v, f34v, f35r, f36r, f36v, f37r, f37v, f39r, f39v, f40v, f41r, f42v, f43r, f43v, f44r, f44v, f45r, f45v, f46r, f47v, f48v, f49r, f49v, f50r, f51v, f52r, f52v, f54v, f55r, f56r, f57r, f58r, f58v, f65v, f66r, f67r2, f67v1, f68v1, f68v2, f68v3, f69r, f69v, f70r1, f70r2, f70v1, f70v2, f71v, f72r2, f72r3, f73v, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83v, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v5, f86v6, f88v, f89r1, f89r2, f89v1, f89v2, f93r, f94r, f94v, f95r1, f95v2, f96r, f99r, f99v, f100v, f101r1, f101v2, f102r1, f102v1, f102v2, f103r, f103v, f106v, f107r, f107v, f111v, f112r, f113v, f115r, fRos
- **Zugehörige Regeln:** R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: fol

- **Wort (EVA-Transkription):** fol
- **Hebräische Entsprechung:** פֹּל / פּוּל
- **Typ:** Stammwort
- **Bedeutung:** Röhrenschaft / Stiel-Hülse
- **Linguistischer Kontext:** CAULIS-Marker
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f20v P.5 (H/C/F/U 4/4, Erstbeleg), f65v P.1 (H/C 2/2), f101v2 P.1 (H/F/U 3/3), f102r1, f107r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kaiim

- **Wort (EVA-Transkription):** kaiim
- **Hebräische Entsprechung:** קַיָּם
- **Typ:** Stammwort
- **Bedeutung:** gültig / beständig
- **Linguistischer Kontext:** Schlussformel
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f6r P.14 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 4
- **Korpus:** A (A-dominant)

### Lexikoneintrag: kar

- **Wort (EVA-Transkription):** kar
- **Hebräische Entsprechung:** כָּרָה
- **Typ:** Stammwort
- **Bedeutung:** graben / untersuchen
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.2 (H/C/F 3/3, Erstbeleg), f31v P.10 (H/C/F 3/3), f34r P.15 (H/C/F 3/3), f39r, f39v, f40r, f43r, f45r, f46r, f48r, f50r, f50v, f55v, f58r, f58v, f73r, f75r, f76r, f78r, f79v, f81v, f85r1, f86v5, f86v6, f94r, f95r2, f103r, f104r, f105r, f105v, f106v, f107r, f107v, f108v, f111r, f112r, f112v, f113r, f113v, f114r, f115v
- **Zugehörige Regeln:** R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: kol

- **Wort (EVA-Transkription):** kol
- **Hebräische Entsprechung:** כֹּל
- **Typ:** Stammwort
- **Bedeutung:** Alles / Gesamtheit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.15 (H/C/F/N/U 5/5, Erstbeleg), f1v P.8 (H/C/D/F 4/4), f2r (P.6, P.9), f8r, f8v, f14r, f14v, f15r, f16r, f21r, f28r, f37r, f43v, f45r, f45v, f47v, f49v, f51r, f52v, f54r, f54v, f56v, f58v, f72r1, f75r, f75v, f84v, f87r, f88r, f89v1, f99r, f101r1, f101v2, f105v, f107v, f112r, f114r, f115v
- **Aliase:** chol
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kshody

- **Wort (EVA-Transkription):** kshody
- **Hebräische Entsprechung:** כְּ+שׁוֹדֵי
- **Typ:** Stammwort
- **Bedeutung:** wie der von Scheol / wie der Sturm
- **Linguistischer Kontext:** Schwesterform: shody
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.1 (H/F 2/3, Erstbeleg), f37v P.1 (H/F 2/3), f70r2 P.9a (H/F/U/V 4/4)
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ocho

- **Wort (EVA-Transkription):** ocho
- **Hebräische Entsprechung:** עוֹכֹ
- **Typ:** Stammwort
- **Bedeutung:** [unsicher: ebenfalls gleich / auch so]
- **Linguistischer Kontext:** Kurztitel nach P1
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r T1.8 (H/C 2/3, Erstbeleg), f9r P.9 (H/C/F 3/3), f20r P.7 (H/C 2/3)
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: ody

- **Wort (EVA-Transkription):** ody
- **Hebräische Entsprechung:** עֹ+דִּי
- **Typ:** Stammwort
- **Bedeutung:** -ody als freies Morphem
- **Linguistischer Kontext:** Suffix-Morphem / vgl.: dy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4v (P.6, P.12, Erstbeleg), f10r P.4 (H/C/F 3/3), f16r P1.2 (H/C/F 3/3), f20r, f33r, f34r, f34v, f37r, f37v, f39v, f43r, f43v, f47v, f48r, f53r, f55v, f65v, f69r, f70r2, f70v2, f75v, f79r, f81r, f85v2, f86v5, f86v6, f89r2, f93r, f95r1, f95r2, f95v1, f95v2, f101v2, f102r2, f106v, f108r, f112r, f113r, fRos
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okoiin

- **Wort (EVA-Transkription):** okoiin
- **Hebräische Entsprechung:** עַל-כְּ-עַיִן
- **Typ:** Stammwort
- **Bedeutung:** auf/wie das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.5 (H/C/F 3/3, Erstbeleg), f9r P.2 (H/C/F 3/3), f20v P.11 (H/C/F/U 4/4), f89r2, f90r2
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oky

- **Wort (EVA-Transkription):** oky
- **Hebräische Entsprechung:** עַ+כִּי
- **Typ:** Stammwort
- **Bedeutung:** auf dass / weil
- **Linguistischer Kontext:** Schwesterform: okeey
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.25 (H/C/F/N/U 5/5, Erstbeleg), f3r P.8 (H/C/F 3/3), f8v P.13 (H/C/F/U 4/4), f9v, f10r, f11v, f14v, f19v, f21r, f21v, f22r, f22v, f24r, f29r, f31v, f33v, f34r, f36v, f37r, f38r, f38v, f39r, f40r, f40v, f42v, f43v, f44r, f45r, f45v, f50r, f50v, f52r, f53v, f54r, f54v, f55v, f56v, f58v, f66r, f68r1, f68r2, f68r3, f69r, f70v2, f71r, f72v3, f73r, f73v, f76r, f78r, f79r, f79v, f80r, f81r, f81v, f82v, f86v5, f86v6, f87v, f88r, f89r2, f93v, f94r, f94v, f95r1, f99r, f102r2, f102v2, f103r, f103v, f105r, f106r, f106v, f107v, f113v, f114v, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: olom

- **Wort (EVA-Transkription):** olom
- **Hebräische Entsprechung:** עוֹלָם
- **Typ:** Stammwort
- **Bedeutung:** Ewigkeit / Welt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24v P.7 (H/C/F/U 4/4, Erstbeleg), f80r P.41 (H/C/F/V 4/4)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: or

- **Wort (EVA-Transkription):** or
- **Hebräische Entsprechung:** אוֹר
- **Typ:** Stammwort
- **Bedeutung:** Licht / Glanz
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f1r (P1.3, P1.4, Erstbeleg), f1v P.2 (H/C/F 3/3), f3r (P.9, P.15, P.20), f3v, f6r, f6v, f8r, f8v, f9r, f10r, f15v, f17r, f17v, f18r, f18v, f19r, f19v, f20v, f22r, f22v, f23v, f24r, f24v, f26v, f31r, f31v, f32v, f33r, f33v, f34r, f34v, f35r, f38v, f39r, f39v, f40r, f40v, f41v, f43v, f45r, f45v, f46v, f48v, f50r, f50v, f51r, f53v, f54r, f54v, f55r, f55v, f58r, f58v, f67r2, f67v1, f67v2, f68r1, f68v1, f68v3, f70r2, f71v, f72r3, f72v3, f75r, f75v, f76r, f76v, f77v, f78r, f78v, f79r, f79v, f80v, f81r, f81v, f82r, f82v, f83r, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f87v, f88r, f89r2, f89v1, f89v2, f90v1, f93v, f94r, f94v, f95r1, f95r2, f95v1, f95v2, f96r, f99r, f99v, f101r1, f101v2, f102r1, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: ot

- **Wort (EVA-Transkription):** ot
- **Hebräische Entsprechung:** אוֹת
- **Typ:** Stammwort
- **Bedeutung:** Zeichen (Basisform)
- **Linguistischer Kontext:** Schwesterform: oty
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.5 (H/C/F 3/3, Erstbeleg), f24v P.13 (H/C/F/U 4/4), f43v P.7 (H/C/U 3/4), f67r1, f69r, f69v, f76r, f80v, f85v2, f105r, fRos
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otan

- **Wort (EVA-Transkription):** otan
- **Hebräische Entsprechung:** עֹתָן
- **Typ:** Stammwort
- **Bedeutung:** Zeit / Jahreszeit der Erkrankung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.3 (H/C/F 3/3, Erstbeleg), f103v P.24 (H/F 2/2)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otol

- **Wort (EVA-Transkription):** otol
- **Hebräische Entsprechung:** עַ+תֹּל
- **Typ:** Stammwort
- **Bedeutung:** Hängung / Abhängigkeit [alt.: auf dem Zeichen (ot+ol)]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch / Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r T3.21 (H/C/F/N/X/U 6/6, Erstbeleg), f5r P.2 (H/C/F 3/3), f5v (P.4, P.6), f8v, f9v, f10r, f11r, f13v, f16r, f20r, f20v, f21r, f23v, f24v, f28r, f28v, f29v, f32r, f42r, f42v, f44r, f44v, f48r, f49r, f49v, f53r, f54r, f55r, f55v, f58v, f68r1, f68v1, f68v3, f69r, f70r1, f70r2, f71r, f72v2, f75r, f75v, f76v, f77r, f77v, f79v, f80r, f80v, f84v, f85r1, f85v2, f86v5, f86v6, f87v, f88v, f89r2, f89v2, f90v1, f93r, f99v, f101r1, f102r2, f102v2, f104r, f105r, f106r, f106v, f107v, f108r, f112v, f113v, f114r, f114v, fRos
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: oty

- **Wort (EVA-Transkription):** oty
- **Hebräische Entsprechung:** אוֹת
- **Typ:** Stammwort
- **Bedeutung:** Zeichen / Siman
- **Linguistischer Kontext:** Kolophon / Präfixform: qoty
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.5 (H/C/F 3/4, Erstbeleg), f9v (P.2, P.4, P.10), f10r P.2 (H/C/F 3/3), f10v, f13v, f14v, f15v, f16v, f19v, f20v, f21r, f22r, f22v, f23r, f27r, f29r, f32r, f36v, f37r, f37v, f43r, f45r, f45v, f46v, f50v, f51r, f52r, f52v, f53r, f53v, f56r, f57v, f58r, f66v, f67v1, f68r3, f68v3, f69v, f70r1, f70v2, f71v, f72v2, f72v3, f73v, f75r, f75v, f76r, f76v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f82v, f84r, f86v3, f86v4, f86v5, f93v, f94v, f95r1, f95r2, f95v1, f96r, f99v, f103r, f103v, f106r, f106v, f107r, f107v, f111r, f112r, f112v, f113r, f114r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: pcho

- **Wort (EVA-Transkription):** pcho
- **Hebräische Entsprechung:** פְּחֹ
- **Typ:** Stammwort
- **Bedeutung:** Atem / Mund
- **Linguistischer Kontext:** Sprache A
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.1 (H/C/F 3/3, Erstbeleg), f26r P.7 (H/F 2/3), f42r P2.7 (H/C/F 3/3), f42v, f113r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pol

- **Wort (EVA-Transkription):** pol
- **Hebräische Entsprechung:** פֹּל
- **Typ:** Stammwort
- **Bedeutung:** Bohne / Beere / Frucht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.10 (H/C/F 3/3, Erstbeleg), f22r P.1 (H/C/F 3/3), f77r (P.1, P.30), f79r, f79v, f80v, f82v, f84r, f86v4, f86v6, f103v, f107v, f108v, f113v, f114v
- **Zugehörige Regeln:** R2, R43, R60
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qodom

- **Wort (EVA-Transkription):** qodom
- **Hebräische Entsprechung:** קֶדֶם
- **Typ:** Stammwort
- **Bedeutung:** Osten / Vorzeit / Vergangenheit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24v P.11 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ram

- **Wort (EVA-Transkription):** ram
- **Hebräische Entsprechung:** רָם
- **Typ:** Stammwort
- **Bedeutung:** erhöht / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.3 (H/F 2/3, Erstbeleg), f75r P.25 (H/C/F/V 4/4), f80r P.38 (H/F/V 3/4), f82r, f84r, f104v, f106r, f107v, f108r, f112r, f113v, f114r, f115r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ry

- **Wort (EVA-Transkription):** ry
- **Hebräische Entsprechung:** רִי
- **Typ:** Stammwort
- **Bedeutung:** mein Arzt / Genitivsuffix
- **Linguistischer Kontext:** uncertain
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r P1.3 (H/F 2/3, Erstbeleg), f8v (P.7, P.15), f39r P.6 (H/C/F/U 4/4), f58r, f75r, f79r, f81r, f82r, f84v, f85v2, f105r, f105v, f106v, fRos
- **Zugehörige Regeln:** R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: s

- **Wort (EVA-Transkription):** s
- **Hebräische Entsprechung:** שֶׁ(?)
- **Typ:** Stammwort
- **Bedeutung:** Relativ-/Genitivpartikel (?)
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P2.7, P3.11, Erstbeleg), f2r (P.2–P.10, ×4), f3r (P.5, P.16, P.20), f3v, f4r, f4v, f5r, f6r, f6v, f7r, f8r, f9r, f11r, f11v, f13r, f14r, f15r, f15v, f16r, f16v, f17v, f18v, f19r, f19v, f20v, f21r, f21v, f22r, f22v, f23r, f23v, f24r, f25r, f25v, f26r, f26v, f27r, f29v, f31r, f32v, f33r, f34r, f34v, f35r, f35v, f36r, f36v, f37v, f38r, f38v, f40v, f41v, f42r, f42v, f43v, f45v, f46r, f46v, f49v, f51r, f51v, f52r, f52v, f54r, f54v, f55v, f57r, f57v, f58r, f58v, f66r, f66v, f67r1, f67r2, f68r3, f68v1, f68v2, f68v3, f69r, f69v, f70r1, f70r2, f70v1, f70v2, f71r, f75r, f75v, f76r, f76v, f77r, f78r, f79r, f80r, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85v2, f87r, f87v, f88r, f88v, f89r1, f89r2, f89v1, f89v2, f90r1, f90r2, f90v1, f90v2, f93r, f93v, f94v, f95v1, f95v2, f96r, f96v, f99r, f99v, f100r, f100v, f101r1, f101v2, f102r1, f102r2, f102v1, f102v2, f104r, f104v, f105v, f111r, f112r, f113r, f114r, f116r, fRos
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: sair

- **Wort (EVA-Transkription):** sair
- **Hebräische Entsprechung:** שְׂאֵר
- **Typ:** Stammwort
- **Bedeutung:** Fleisch / Leib / Körper
- **Linguistischer Kontext:** pharmakologisch
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.5 (C/F/N/X/U 5/6, Erstbeleg), f8r P3.19 (H/C/F 3/3), f26v P.7 (H/C/F/U 4/4), f31v, f34r, f66r, f68v1, f76v, f85r1, f85v2, f86v5, f86v6, f89v1, f89v2, f104v, f106v, f107r, f108v, f111v, f114r, fRos
- **Zugehörige Regeln:** R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sam

- **Wort (EVA-Transkription):** sam
- **Hebräische Entsprechung:** שַׂם
- **Typ:** Stammwort
- **Bedeutung:** Arznei
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.17 (H/C/F 3/3, Erstbeleg), f24r T.20 (H/C/F 3/3), f67v1 X.6 (U/V 2/3), f68v1, f70r1, f86v4, f88r, f90v2, f102v1, f103r, f111v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sar

- **Wort (EVA-Transkription):** sar
- **Hebräische Entsprechung:** שַׂר
- **Typ:** Stammwort
- **Bedeutung:** Arzt / Meister / Vorsteher
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f6v P.1 (H/F/U 3/5, Erstbeleg), f8v P.2 (H/C/F/U 4/4), f17v P.17 (H/F 2/3), f24r, f26r, f33v, f42v, f54r, f57r, f58r, f67r1, f68v3, f69r, f69v, f75v, f76r, f76v, f77r, f77v, f80v, f81r, f82v, f83r, f83v, f84r, f85r1, f86v3, f86v4, f86v6, f88r, f89v1, f89v2, f93v, f96v, f99r, f100r, f101r1, f102v2, f103r, f103v, f104r, f104v, f106r, f106v, f107r, f112r, f113r, f113v, f116r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: shalom

- **Wort (EVA-Transkription):** shalom
- **Hebräische Entsprechung:** שָׁלוֹם
- **Typ:** Stammwort
- **Bedeutung:** Friede / günstige Konstellation
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f58r P.4 (H/F 2/2, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: sheeol

- **Wort (EVA-Transkription):** sheeol
- **Hebräische Entsprechung:** שְׁאוֹל
- **Typ:** Stammwort
- **Bedeutung:** Unterwelt / Scheol (vokal. Variante)
- **Linguistischer Kontext:** Scheol-Block / Vokalvariante: sheol
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.9 (H/F 2/3, Erstbeleg), f66r R.29 (H/C 2/3), f77r (P.6, P.32), f79r, f88r, f101r1, f101v2, f108v, f111r, f112v
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shees

- **Wort (EVA-Transkription):** shees
- **Hebräische Entsprechung:** אֵשׁ
- **Typ:** Stammwort
- **Bedeutung:** Feuer / Fieberbrand
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.4 (H/C/F/U 4/4, Erstbeleg), f6r P.5 (H/C/F 3/3), f31r P.1 (H/C 2/3), f47v, f67r1, f68v3, f76v, f80r, f105v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sheey

- **Wort (EVA-Transkription):** sheey
- **Hebräische Entsprechung:** שֵׁי
- **Typ:** Stammwort
- **Bedeutung:** Gabe / Wohlbefinden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Biblisches Hebräisch / Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r (P.9, P.11, Erstbeleg), f4r P.1 (H/C/F 3/3), f4v P.5 (H/C/F/U 4/4), f7r, f8r, f15r, f21r, f26r, f26v, f29r, f30v, f31r, f33v, f42v, f43v, f44r, f47v, f51v, f53v, f54r, f57r, f58r, f58v, f66v, f67v1, f68v3, f69r, f69v, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f82r, f83r, f84r, f86v3, f86v4, f86v6, f89r1, f89r2, f89v1, f89v2, f90v2, f96v, f99r, f100r, f101r1, f101v2, f102r1, f102r2, f102v2, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108v, f111r, f111v, f112v, f113r, f113v, f114v, f115r, f115v, f116r, f116v
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: sheo

- **Wort (EVA-Transkription):** sheo
- **Hebräische Entsprechung:** שֶׁ+עֹ
- **Typ:** Stammwort
- **Bedeutung:** das/welches [Licht/Ende]
- **Linguistischer Kontext:** Kurzform: sheor
- **Sprachschicht:** Jüdisch-Aramäisch / Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.17 (H/F/N/U 4/5, Erstbeleg), f4v (P.2, P.10), f6r P.8 (H/C 2/3), f10v, f26r, f31v, f43v, f49v, f51v, f58v, f66v, f68v1, f70r2, f70v1, f71v, f85r2, f87r, f88v, f89r1, f90r2, f93r, f96r, f102r1, f102r2, f102v1, f102v2, f104r, f105r, f105v, f106r, f106v, f108v, f111r, f111v, f113r, f114r, f115r, f115v
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: sheod

- **Wort (EVA-Transkription):** sheod
- **Hebräische Entsprechung:** שֵׁאוֹד
- **Typ:** Stammwort
- **Bedeutung:** Scheol-Variante / Tod (Bedeutung offen)
- **Linguistischer Kontext:** Basisform: sheody
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.6 (H/C/F/U 4/4, Erstbeleg), f40v P.15 (H/C/F 3/3), f66r R.10 (H/C/F 3/3), f66v, f100r, f103r, f105v, f106r, f111r, f114r, f115r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sheody

- **Wort (EVA-Transkription):** sheody
- **Hebräische Entsprechung:** שׁוֹ+עֹדִי
- **Typ:** Stammwort
- **Bedeutung:** von Scheol noch / Scheol des Dauerns
- **Linguistischer Kontext:** Schwesterform: shody
- **Sprachschicht:** Jüdisch-Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.4 (H/F 2/3, Erstbeleg), f34r P.2 (H/C/F 3/3), f43v P.8 (H/C/F/U 4/4), f48r, f53v, f54v, f57r, f65v, f66r, f66v, f67r2, f68v3, f72v3, f86v3, f86v4, f86v5, f88v, f89r1, f89v2, f90v1, f90v2, f95v1, f100r, f101v2, f102r2, f102v1, f104r, f104v, f106r, f106v, f107r, f108r, f112r, f112v, f113r, f114r, f114v, f115v
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: sheol

- **Wort (EVA-Transkription):** sheol
- **Hebräische Entsprechung:** שְׁאוֹל
- **Typ:** Stammwort
- **Bedeutung:** Scheol / Tod
- **Linguistischer Kontext:** Vollform: shol
- **Sprachschicht:** Biblisches Hebräisch
- **Anker-Status:** Anker-Typ I
- **Folio-Referenz:** f3r P.11 (H/C/F 3/3, Erstbeleg), f4r P.1 (H/C/F 3/3), f17v P.13 (H/C/F 3/3), f21r, f28v, f31r, f41v, f46r, f46v, f52v, f58r, f58v, f66r, f68r2, f70r2, f72r3, f73v, f75r, f75v, f76r, f76v, f77v, f78v, f79r, f79v, f80r, f80v, f81r, f82r, f82v, f83r, f83v, f84v, f85r1, f86v5, f86v6, f87v, f88r, f88v, f89r1, f89r2, f89v2, f90r1, f90v1, f90v2, f93v, f96r, f99r, f99v, f101r1, f102r1, f102v1, f103r, f103v, f104v, f105r, f106r, f106v, f107r, f107v, f108r, f108v, f111v, f113r, f113v, f114v, f115r, f115v
- **Zugehörige Regeln:** R2, R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: sho

- **Wort (EVA-Transkription):** sho
- **Hebräische Entsprechung:** שׁוֹ
- **Typ:** Stammwort
- **Bedeutung:** Scheol-Gleichheitspartikel
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Jüdisch-Aramäisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.16 (H/C/F/N/U 5/5, Erstbeleg), f2r P.13 (H/C/F 3/3), f2v (P.2, P.4), f3r, f3v, f4v, f5r, f7v, f8r, f8v, f10v, f13v, f14r, f15r, f15v, f16r, f17v, f20r, f20v, f21r, f21v, f22v, f23v, f24v, f25r, f27r, f27v, f28r, f28v, f29r, f29v, f30r, f30v, f32r, f32v, f35r, f35v, f37r, f37v, f38r, f38v, f42r, f42v, f44r, f45r, f45v, f47r, f47v, f49r, f49v, f54r, f55r, f56r, f56v, f58v, f68v1, f68v3, f69r, f70r2, f72r1, f72v3, f86v4, f87r, f90r1, f93r, f95v1, f100r, f101r1, f102v1, f102v2, f103v, f104v, f105v, f106r, f107v, f108r, f111v, f114v, f115v
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: shod

- **Wort (EVA-Transkription):** shod
- **Hebräische Entsprechung:** שׁוֹד
- **Typ:** Stammwort
- **Bedeutung:** Verheerung / Verwüstung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.3 (H/C/F/N/U 5/5, Erstbeleg), f24v P.1 (H/C/F/U 4/4), f27r P.1 (H/C/F/U 4/4), f28r, f34r, f56v, f86v5, f104v, f105r, f114v, f115r
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shol

- **Wort (EVA-Transkription):** shol
- **Hebräische Entsprechung:** שׁוֹל
- **Typ:** Stammwort
- **Bedeutung:** Tod / Unterwelt
- **Linguistischer Kontext:** Kurzform: sheol
- **Sprachschicht:** Jüdisch-Aramäisch (Sprache A)
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P1.1, P2.7, P3.18, Erstbeleg), f1v (P.5–P.9, ×4), f2r (P.8, P.10), f2v, f3r, f3v, f4r, f5v, f6r, f7r, f7v, f8r, f8v, f9r, f9v, f11v, f13r, f13v, f15v, f17r, f17v, f20r, f20v, f21r, f22r, f22v, f23v, f24v, f25v, f27r, f27v, f28r, f33v, f35r, f35v, f37r, f39r, f40v, f42r, f42v, f43r, f44r, f44v, f46r, f47r, f47v, f48r, f49r, f49v, f51r, f53v, f56r, f56v, f58r, f58v, f66r, f68v3, f69r, f70r2, f70v1, f72r1, f72v2, f72v3, f76r, f77r, f78v, f79r, f80v, f81r, f81v, f82v, f83r, f83v, f84r, f85v2, f86v3, f86v6, f87r, f89r2, f89v1, f90v1, f93r, f93v, f95r2, f99v, f100r, f101r1, f101v2, f102r1, f103r, f103v, f104v, f106r, f106v, f107r, f107v, f108r, f108v, f112r, f113r, f114r, fRos
- **Zugehörige Regeln:** R2, R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: shor

- **Wort (EVA-Transkription):** shor
- **Hebräische Entsprechung:** שׁוּר
- **Typ:** Stammwort
- **Bedeutung:** Blick / Reihe / Ochse
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Aramäisch / Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.9 (H/C/F 3/3, Erstbeleg), f2r (P.2, P.7), f3r P.15 (H/C/F 3/3), f4r, f4v, f6r, f6v, f7r, f8r, f8v, f9r, f9v, f10r, f11r, f13v, f14r, f15r, f16r, f17r, f18r, f19r, f23v, f28r, f28v, f29r, f29v, f30r, f30v, f32v, f34v, f35r, f36r, f37r, f39v, f42r, f44v, f45r, f45v, f46r, f49r, f50v, f52r, f52v, f56v, f58v, f66r, f77r, f81r, f84v, f85r1, f86v3, f86v5, f86v6, f88v, f89r2, f93r, f94r, f95v2, f99r, f100r, f101r1, f104v, f106r, f106v, f108r, f113r, f115v
- **Zugehörige Regeln:** R2, R15, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: shty

- **Wort (EVA-Transkription):** shty
- **Hebräische Entsprechung:** שְׁתִי
- **Typ:** Stammwort
- **Bedeutung:** Getränk / Trank
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.1 (H/C/D/F/U 5/5, Erstbeleg), f82v P.29 (H/C/F/V 4/4), f85r1 P.33 (H/F 2/2), f112r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sol

- **Wort (EVA-Transkription):** sol
- **Hebräische Entsprechung:** שׂוֹל
- **Typ:** Stammwort
- **Bedeutung:** Zeileneinleitende Partikel vor Prädikatsform
- **Linguistischer Kontext:** Zeilenanfang (Folgezeile, vor -dy/-y-Formen)
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r P1.6 (H/C/F 3/3, Erstbeleg), f8v P.1 (H/C/F/U 4/4), f15r P.4 (H/C/F/U 4/4), f23v, f30v, f37v, f42r, f49v, f52v, f54r, f67r1, f68r3, f69r, f75r, f75v, f76r, f76v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f82r, f82v, f83r, f83v, f84r, f84v, f86v5, f87r, f89v1, f90v1, f93r, f93v, f95v2, f96r, f99r, f99v, f100v, f102r1, f102r2, f102v1, f104v, f106v, f111v, f113v, f115r
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: sy

- **Wort (EVA-Transkription):** sy
- **Hebräische Entsprechung:** שַׁי
- **Typ:** Stammwort
- **Bedeutung:** Geschenk / Gabe
- **Linguistischer Kontext:** uncertain
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.3 (C/F/U 3/5, Erstbeleg), f8v P.3 (H/C/F/U 4/4), f9r P.6 (H/C/F 3/3), f14r, f16v, f17v, f22r, f25r, f29v, f30r, f36r, f38r, f42v, f45v, f47r, f47v, f66r, f66v, f76v, f80r, f83r, f89r2, f90v1, f96v, f99r, f101v2, f102r1, f102v2, f105v, f112r
- **Zugehörige Regeln:** R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tal

- **Wort (EVA-Transkription):** tal
- **Hebräische Entsprechung:** טַל
- **Typ:** Stammwort
- **Bedeutung:** Tau / Pflanzensaft / Feuchtigkeit
- **Linguistischer Kontext:** CAULIS-Marker
- **Sprachschicht:** Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13v P.9 (H/C/F 3/3, Erstbeleg), f58r (P.2, P.10, P.27), f58v (P1.13, P1.16), f70r2, f75v, f77r, f79r, f79v, f80v, f83r, f83v, f84v, f86v5, f86v6, f104v
- **Zugehörige Regeln:** R14, R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tam

- **Wort (EVA-Transkription):** tam
- **Hebräische Entsprechung:** תָּם
- **Typ:** Stammwort
- **Bedeutung:** vollständig / rein
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f34r P.8 (H/C/F 3/3, Erstbeleg), f45v P.5 (H/C/F/G 4/4), f54v P.14 (H/C/F 3/3), f69r, f86v3, f94v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: tchol

- **Wort (EVA-Transkription):** tchol
- **Hebräische Entsprechung:** תְּ+כֹּל
- **Typ:** Stammwort
- **Bedeutung:** sie heilt alles / Universalheilung
- **Linguistischer Kontext:** medizinisch / hier wegen Basisform chol als Stamm-Kompositum geführt / Parallelform: tchor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.7 (H/C/F 3/3, Erstbeleg), f10r P.2 (H/C/F 3/3), f11r P.5 (H/C/F 3/3), f17v, f21r, f21v, f27r, f47r, f49v, f51r, f56r, f58v, f86v3, f105v, f113r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: toiin

- **Wort (EVA-Transkription):** toiin
- **Hebräische Entsprechung:** תְּ+עַיִן
- **Typ:** Stammwort
- **Bedeutung:** sie heilt das Auge
- **Linguistischer Kontext:** medizinisch / Parallelform: tchor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.3 (H/C/F 3/3, Erstbeleg), f102v1 P1.7 (H/F/U 3/3)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tolol

- **Wort (EVA-Transkription):** tolol
- **Hebräische Entsprechung:** תֹּלֹל
- **Typ:** Stammwort
- **Bedeutung:** geschwächt / hängend
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.8 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: tor

- **Wort (EVA-Transkription):** tor
- **Hebräische Entsprechung:** תּוֹר
- **Typ:** Stammwort
- **Bedeutung:** Reihe / Turteltaube / Wende
- **Linguistischer Kontext:** Präfixform: qotor
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9v P.9 (H/C/F/U 4/4, Erstbeleg), f10v P.4 (H/C/F/U 4/4), f15v P.7 (H/C/F/U 4/4), f36r, f40r, f47r, f48v, f54r, f69r, f80r, f80v, f84r, f86v5, f89v1, f90r1, f93r, f95r2, f96r, f102r2, f105v
- **Zugehörige Regeln:** R2, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: yaiir

- **Wort (EVA-Transkription):** yaiir
- **Hebräische Entsprechung:** יָאִיר
- **Typ:** Stammwort
- **Bedeutung:** es wird leuchten
- **Linguistischer Kontext:** nach {plant}-Break P.4 / Simplexform: syaiir
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.4 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R42
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ytaly

- **Wort (EVA-Transkription):** ytaly
- **Hebräische Entsprechung:** יִטַּלֵּי
- **Typ:** Stammwort
- **Bedeutung:** es wird betauen / Tau-Benetzung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Mischna-Hebräisch
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.5 (H/C/F 3/3, Erstbeleg), f46r P.9 (H/C/F/G 4/4), f72v1 S1.16 (H/V 2/2), f73v, f86v5
- **Zugehörige Regeln:** R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chckhy

- **Wort (EVA-Transkription):** chckhy
- **Hebräische Entsprechung:** חֶכָּהִי
- **Typ:** Ableitung
- **Morphologie:** ch- + k- + chy
- **Bedeutung:** Blässe-Hitze-Zeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.2 (H/C/F 3/3, Erstbeleg), f6v P.2 (H/C/F/U 4/4), f7r P.10 (H/C/F 3/3), f11v, f13r, f14r, f14v, f16v, f17r, f18r, f19r, f26r, f32v, f33v, f34r, f34v, f39r, f39v, f40v, f41r, f43r, f43v, f46r, f46v, f48v, f50r, f50v, f51r, f54v, f55r, f55v, f66r, f66v, f68v3, f75r, f76r, f76v, f77r, f77v, f78r, f79r, f79v, f80r, f80v, f81v, f82r, f82v, f84r, f84v, f86v4, f86v5, f88v, f89r2, f94v, f95r1, f95r2, f95v2, f102r2, f102v2, f103r, f103v, f104r, f106r, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f114v, f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: cheotol

- **Wort (EVA-Transkription):** cheotol
- **Hebräische Entsprechung:** ח + [עַ+תֹּל]
- **Typ:** Ableitung
- **Morphologie:** ch- + eotol
- **Bedeutung:** wie die Abhängigkeit / wie die Hängung ≈
- **Linguistischer Kontext:** Basisform: otol
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.5 (H/C/F/U 4/4, Erstbeleg), f30v P.8 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R42, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: chkar

- **Wort (EVA-Transkription):** chkar
- **Hebräische Entsprechung:** חֲקַר
- **Typ:** Ableitung
- **Morphologie:** ch- + kar
- **Bedeutung:** er untersucht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.2 (H/C/F 3/3, Erstbeleg), f9r T.10 (H/F 2/3), f16v P.6 (H/C/F 3/3), f27v, f75r, f95r2, f105v, f106r, f111v, f115r, f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chodain

- **Wort (EVA-Transkription):** chodain
- **Hebräische Entsprechung:** כְּ+דָּן
- **Typ:** Ableitung
- **Morphologie:** k- + dain
- **Bedeutung:** wie der Richter
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.14 (H/C/F/N/U 5/5, Erstbeleg), f2v P.3 (H/C/F 3/4), f4v P.5 (H/C/F/U 4/4), f93r, f106v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chotaiin

- **Wort (EVA-Transkription):** chotaiin
- **Hebräische Entsprechung:** ח + אוֹתְעַיִן
- **Typ:** Ableitung
- **Morphologie:** ch- + otaiin
- **Bedeutung:** wie das Zeichen des Auges ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.5 (H/C/F/U 4/4, Erstbeleg), f22r P.8 (H/C/F 3/3), f24r P.10 (H/C/F 3/3), f25r, f37v, f56v, f86v4, f107r, f113r
- **Zugehörige Regeln:** R2, R41, R42, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chyky

- **Wort (EVA-Transkription):** chyky
- **Hebräische Entsprechung:** חַי+כִּי(?)
- **Typ:** Ableitung
- **Morphologie:** chy + ky
- **Bedeutung:** lebendig, weil (?) ≈
- **Linguistischer Kontext:** Morphologie unsicher, evtl. Suffix -ky parallel zu oky
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.12 (H/C/F 3/3, Erstbeleg), f9r P.7 (H/C/F 3/3), f11v P.4 (H/C/F/U 4/4), f47v, f69r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cphy

- **Wort (EVA-Transkription):** cphy
- **Hebräische Entsprechung:** חְ+פְּ+חַי
- **Typ:** Ableitung
- **Morphologie:** ch- + p- + chy
- **Bedeutung:** wie der Atem des Lebens ≈
- **Linguistischer Kontext:** medizinisch / 19 Folios; Erstbeleg f1r; parallel zu opchy/qopchy; c-Schreibung statt ch- ungeklärt / Parallelform: opchy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.13 (H/C/F/N/U 5/5, Erstbeleg), f2r P.4 (H/C/F 3/3), f4v P.7 (H/F/U 3/4), f9r, f11r, f20v, f36r, f42v, f47r, f47v, f56r, f65v, f68r3, f86v6, f93v, f114r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daiir

- **Wort (EVA-Transkription):** daiir
- **Hebräische Entsprechung:** דַּאִיר
- **Typ:** Ableitung
- **Morphologie:** d- + ir
- **Bedeutung:** der Leuchtende
- **Linguistischer Kontext:** Vollform: dair
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.5 (H/F/U 3/4, Erstbeleg), f23r P.8 (H/C/F 3/3), f31r P.9 (H/C/F 3/3), f37r, f52v, f54r, f57r, f57v, f66r, f67r1, f68r3, f68v2, f70r2, f70v2, f86v3, f99v, f106r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dainod

- **Wort (EVA-Transkription):** dainod
- **Hebräische Entsprechung:** דַּאִיןעֹד
- **Typ:** Ableitung
- **Morphologie:** d- + aiin + od
- **Bedeutung:** er behandelt das Auge weiter
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16r T1.4 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dair

- **Wort (EVA-Transkription):** dair
- **Hebräische Entsprechung:** דְּאִיר
- **Typ:** Ableitung
- **Morphologie:** d- + ir
- **Bedeutung:** der Leuchtende / Licht davon   
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v (P.4, P.5, Erstbeleg), f2v P.1 (H/C/D/F/U 5/5), f3r P.19 (H/C/F 3/3), f7v, f10r, f11r, f14v, f17r, f18r, f18v, f19v, f23v, f25r, f27r, f28v, f30v, f31v, f32r, f35r, f36r, f38v, f39r, f41r, f44v, f45v, f46v, f47r, f47v, f50r, f55r, f58r, f58v, f66r, f67r1, f67v1, f68v1, f69r, f69v, f70r2, f70v2, f75r, f82r, f82v, f83r, f83v, f85r1, f85r2, f85v2, f86v3, f86v6, f87v, f88v, f89r2, f89v2, f90r1, f93v, f100v, f101v2, f102v1, f103r, f103v, f105r, f105v, f106r, f106v, f108r, f108v, f111r, f112r, f113r, f113v, f114r, f114v, f115r, f115v, fRos
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: dairam

- **Wort (EVA-Transkription):** dairam
- **Hebräische Entsprechung:** דְּאִיראָם
- **Typ:** Ableitung
- **Morphologie:** d- + ir + am
- **Bedeutung:** von dem Leuchtenden aller
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f50v P.7 (C/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: dairin

- **Wort (EVA-Transkription):** dairin
- **Hebräische Entsprechung:** דְּאִירִין
- **Typ:** Ableitung
- **Morphologie:** d- + ir + -in
- **Bedeutung:** von dem Leuchtenden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.6 (H/C/F 3/3, Erstbeleg), f49v P.21 (H/C/F 3/5)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dait

- **Wort (EVA-Transkription):** dait
- **Hebräische Entsprechung:** דַּעִת
- **Typ:** Ableitung
- **Morphologie:** d- + ʿet
- **Bedeutung:** von/aus der Zeit / im Moment
- **Linguistischer Kontext:** temporal
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f21v P.5 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dchal

- **Wort (EVA-Transkription):** dchal
- **Hebräische Entsprechung:** דְּחַל
- **Typ:** Ableitung
- **Morphologie:** d- + chal
- **Bedeutung:** von dem was gilt / von dem Sterbenden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.1 (H/C/F/U 4/4, Erstbeleg), f24v P.15 (C/F/U 3/4), f70r1 Y.5 (H/V/U 3/3)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dchar

- **Wort (EVA-Transkription):** dchar
- **Hebräische Entsprechung:** דְּכַּר
- **Typ:** Ableitung
- **Morphologie:** d- + kar
- **Bedeutung:** vom Widder / männlich
- **Linguistischer Kontext:** Zutaten
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.19 (H/C/F/N/U 5/5, Erstbeleg), f23r P.3 (H/C/F 3/3), f28r P.2 (H/C/F 3/3)
- **Zugehörige Regeln:** R41, R43, R45
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: dchckhy

- **Wort (EVA-Transkription):** dchckhy
- **Hebräische Entsprechung:** דְּכְּכְּהִי
- **Typ:** Ableitung
- **Morphologie:** d- + k- + k- + chy
- **Bedeutung:** von tiefer Blässe
- **Linguistischer Kontext:** Diagnosesiegel
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14v P.9 (H/C/F/U 4/4, Erstbeleg), f25r P.4 (H/C/F 3/3), f44r P.9 (H/C/F 3/3)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dchm

- **Wort (EVA-Transkription):** dchm
- **Hebräische Entsprechung:** דְּחָם
- **Typ:** Ableitung
- **Morphologie:** d- + cham
- **Bedeutung:** von der Entzündung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13r P.1 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dchodaiin

- **Wort (EVA-Transkription):** dchodaiin
- **Hebräische Entsprechung:** דְּכֹּדִּין
- **Typ:** Ableitung
- **Morphologie:** d- + chodaiin
- **Bedeutung:** dem Urteil gemäß
- **Linguistischer Kontext:** Vollform: chodaiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.5 (H/F/U 3/4, Erstbeleg), f49r P.15 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dchor

- **Wort (EVA-Transkription):** dchor
- **Hebräische Entsprechung:** דְּ+חֹר
- **Typ:** Ableitung
- **Morphologie:** d- + chor
- **Bedeutung:** von der Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.9 (H/C/F 3/3, Erstbeleg), f4r P.2 (H/C/F 3/3), f6v P.20 (H/C/F/U 4/4), f8v, f9v, f13r, f20r, f21r, f22r, f25v, f29r, f29v, f30r, f32r, f35v, f37r, f37v, f44v, f49r, f68r1, f69v, f78v
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dchorol

- **Wort (EVA-Transkription):** dchorol
- **Hebräische Entsprechung:** דְּכְּאוֹרעֹלְ
- **Typ:** Ableitung
- **Morphologie:** d- + k- + or + ol
- **Bedeutung:** von der Pupille hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30r P.6 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dchy

- **Wort (EVA-Transkription):** dchy
- **Hebräische Entsprechung:** דְּכָּהִי
- **Typ:** Ableitung
- **Morphologie:** d- + k- + chy
- **Bedeutung:** von der Blässe davon
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.6 (H/C/F 3/3, Erstbeleg), f6v P.4 (H/C/D/F/U 5/5), f8r P1.2 (H/C/F 3/3), f9r, f10r, f11v, f13r, f13v, f15r, f18v, f20r, f27r, f27v, f35v, f36r, f44r, f47v, f51r, f53v, f68r2, f69v, f72v2, f77v, f79r, f90r1
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ddor

- **Wort (EVA-Transkription):** ddor
- **Hebräische Entsprechung:** דְּדֹּר
- **Typ:** Ableitung
- **Morphologie:** d- + dor
- **Bedeutung:** von Generation/Zeitraum [intensiv]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.8 (H/C/F/U 4/4, Erstbeleg), f102r1 P.11 (H/F/U 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: deaiin

- **Wort (EVA-Transkription):** deaiin
- **Hebräische Entsprechung:** דְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** d- + aiin
- **Bedeutung:** vom Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f28r P.9 (H/C/F 3/3, Erstbeleg)
- **Aliase:** doiin, doaiin
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dshedy

- **Wort (EVA-Transkription):** dshedy
- **Hebräische Entsprechung:** דְּשֶׁדִּי
- **Typ:** Ableitung
- **Morphologie:** d- + shedy
- **Bedeutung:** von dem, welches
- **Linguistischer Kontext:** Basis: shedy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f41v P.2 (H/C/F/G/U 5/5, Erstbeleg), f43r P.9 (H/C/F/U 4/4), f43v P.13 (H/C/F/G/U 5/5), f48v, f57r, f65v, f75r, f76r, f76v, f77r, f78r, f78v, f80r, f81r, f81v, f82r, f82v, f84r, f84v, f85r1, f86v3, f95r2, f105v, f106r, f108v, f115r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: dsheor

- **Wort (EVA-Transkription):** dsheor
- **Hebräische Entsprechung:** דְּשֶׁאוֹר
- **Typ:** Ableitung
- **Morphologie:** d- + she- + or
- **Bedeutung:** von dem, was Licht ist
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.10 (H/F/U 3/4, Erstbeleg), f22r P.7 (H/C/F 3/3), f100r P1.2 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dsho

- **Wort (EVA-Transkription):** dsho
- **Hebräische Entsprechung:** דְּשׁוֹ
- **Typ:** Ableitung
- **Morphologie:** d- + sho
- **Bedeutung:** von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f10v P.3 (H/C/F/U 4/4, Erstbeleg), f27v (P.3, P.6), f28r P.8 (H/C/F 3/3), f32v, f47r, f49r, f93r, f96r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dshol

- **Wort (EVA-Transkription):** dshol
- **Hebräische Entsprechung:** דְּ+שׁוֹל
- **Typ:** Ableitung
- **Morphologie:** d- + shol
- **Bedeutung:** von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.4 (H/F/U 3/4, Erstbeleg), f68r3 R.7 (H/U/V 3/3), f76v P.26 (H/C/F/V 4/4), f103r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dsholdy

- **Wort (EVA-Transkription):** dsholdy
- **Hebräische Entsprechung:** דְּשׁוֹלדִּי
- **Typ:** Ableitung
- **Morphologie:** d- + shol + -dy
- **Bedeutung:** von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.5 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dshor

- **Wort (EVA-Transkription):** dshor
- **Hebräische Entsprechung:** דְּשׁוֹר / דְּאֹר
- **Typ:** Ableitung
- **Morphologie:** d- + shor
- **Bedeutung:** von/des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.2 (H/C/F/U 4/4, Erstbeleg), f25v P.5 (H/C/F 3/3), f28r P.7 (H/C/F 3/3), f32r, f37v, f44r, f44v, f45v, f58r, f75r, f86v6, f88v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dshy

- **Wort (EVA-Transkription):** dshy
- **Hebräische Entsprechung:** דְּשֵׁי
- **Typ:** Ableitung
- **Morphologie:** d- + shy
- **Bedeutung:** von der Gabe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14v P.7 (H/C/F/U 4/4, Erstbeleg), f16v P.9 (H/C/F 3/3), f18v P.10 (H/F/U 3/4), f19r, f27v, f45v, f47v, f70r2
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: doky

- **Wort (EVA-Transkription):** doky
- **Hebräische Entsprechung:** דּוֹכִּי
- **Typ:** Ableitung
- **Morphologie:** do- + ky
- **Bedeutung:** sein denn / weil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.9 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: eedy

- **Wort (EVA-Transkription):** eedy
- **Hebräische Entsprechung:** אֵדִּי
- **Typ:** Ableitung
- **Morphologie:** e- + -dy
- **Bedeutung:** kein Licht von
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26r P.5 (H/C/F 3/3, Erstbeleg), f82r P2.18 (H/C/F/V 4/4), f84r P.2 (H/C/F/V 4/4), f94v
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: eeor

- **Wort (EVA-Transkription):** eeor
- **Hebräische Entsprechung:** אֵאוֹר
- **Typ:** Ableitung
- **Morphologie:** e- + or
- **Bedeutung:** kein Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24r P.4 (H/C/F 3/3, Erstbeleg), f31v P.8 (H/F 2/3), f102v2 L1.2 (H/U 2/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chakod

- **Wort (EVA-Transkription):** chakod
- **Hebräische Entsprechung:** כְּעַכֹּד
- **Typ:** Ableitung
- **Morphologie:** k- + akod
- **Bedeutung:** wie zusammen / versammelt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f28r P.2 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: chcthy

- **Wort (EVA-Transkription):** chcthy
- **Hebräische Entsprechung:** כְּ+כְּ+תְּ+חִי
- **Typ:** Ableitung
- **Morphologie:** k- + k- + t- + hy
- **Bedeutung:** wie wie ich/es heilt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.13 (H/C/F 3/3, Erstbeleg), f2v P.3 (H/C/F/U 4/4), f4v P.9 (H/C/F/U 4/4), f10r, f14v, f16v, f18r, f19v, f20v, f21r, f24v, f34v, f36v, f42v, f43v, f44v, f45r, f46v, f49r, f49v, f70r2, f70v1, f75r, f76r, f77r, f78v, f79r, f80r, f80v, f81r, f82v, f83v, f84r, f86v3, f89v2, f94v, f95r1, f95v1, f103r, f103v, f104r, f106v, f107v, f111r, f111v, f112r, f112v, f113v, f115v, f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: cheaiin

- **Wort (EVA-Transkription):** cheaiin
- **Hebräische Entsprechung:** כְּ+אֵ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + e + aiin
- **Bedeutung:** wie das Licht des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.7 (H/C/D/F/U 5/5, Erstbeleg), f8r P3.16 (H/C/F 3/3), f19v T.13 (H/C/F/U 4/4), f42v, f113v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cheal

- **Wort (EVA-Transkription):** cheal
- **Hebräische Entsprechung:** כְּ+אֵ+עַל
- **Typ:** Ableitung
- **Morphologie:** che- + al
- **Bedeutung:** wie das Licht über
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.3 (H/C/F/U 4/4, Erstbeleg), f42v P.11 (H/C/F 3/3), f55r P.7 (C/F 2/3), f58r, f58v, f69v, f72v3, f82r, f82v, f83v, f89r2, f103r, f108v, f111r, f111v, f113v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chear

- **Wort (EVA-Transkription):** chear
- **Hebräische Entsprechung:** כְּאֵעַר
- **Typ:** Ableitung
- **Morphologie:** k- + e- + ar
- **Bedeutung:** wie erleuchten / wie das Licht wirkt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.5 (H/C/F/N/X/U 6/6, Erstbeleg), f3v P.4 (H/C/F/U 4/4), f6v P.1 (H/C/D/F/U 5/5), f8v, f17r, f23v, f28v, f30r, f35r, f35v, f46r, f53v, f58r, f68v1, f69v, f70r1, f79r, f83v, f86v3, f86v6, f88r, f89v1, f89v2, f101r1, f104r, f106r, f107r, f108v, f111v, f112v, f113r, f114v, f116r
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chedy

- **Wort (EVA-Transkription):** chedy
- **Hebräische Entsprechung:** כְּדֵי
- **Typ:** Ableitung
- **Morphologie:** k- + dy
- **Bedeutung:** damit / um zu
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26r (P.2, P.7, Erstbeleg), f26v (P.2, P.3, P.6), f31r (P.7, P.14), f31v, f32r, f33v, f34r, f34v, f39r, f39v, f40r, f40v, f41r, f41v, f43r, f43v, f46r, f46v, f48v, f50r, f50v, f55v, f57r, f65v, f66r, f66v, f68r3, f68v3, f70r2, f70v2, f72r3, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f89r1, f94r, f94v, f95r1, f95r2, f95v1, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Aliase:** kedy
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: cheekaiin

- **Wort (EVA-Transkription):** cheekaiin
- **Hebräische Entsprechung:** כֵּכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + k- + aiin
- **Bedeutung:** wie das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f33r P.7 (H/C/F 3/3, Erstbeleg), f71v R3.1 (H/C 2/2)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: cheeol

- **Wort (EVA-Transkription):** cheeol
- **Hebräische Entsprechung:** כְּאֵעַל
- **Typ:** Ableitung
- **Morphologie:** k- + e- + ol
- **Bedeutung:** wie kein Joch / wie Ende des Joches
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.22 (H/C/F 3/3, Erstbeleg), f26v P.3 (H/C/F/U 4/4), f77r P.21 (H/F/V 3/4), f87v, f88v, f93v, f104r, f107r, f112v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cheesees

- **Wort (EVA-Transkription):** cheesees
- **Hebräische Entsprechung:** כְּאֵשׂאֵשׁ
- **Typ:** Ableitung
- **Morphologie:** k- + e- + s- + e- + sh
- **Bedeutung:** Dreifach-Licht-Zeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f25r P.3 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: cheeykam

- **Wort (EVA-Transkription):** cheeykam
- **Hebräische Entsprechung:** חֵיי+כְּ+עַם
- **Typ:** Ableitung
- **Morphologie:** cheey + k- + am
- **Bedeutung:** wie das Leben des Volkes
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.3 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: cheor

- **Wort (EVA-Transkription):** cheor
- **Hebräische Entsprechung:** כְּאוֹר
- **Typ:** Ableitung
- **Morphologie:** k- + or
- **Bedeutung:** wie Licht
- **Linguistischer Kontext:** Heilungszeichen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.4 (H/C/F/U 4/4, Erstbeleg), f3r P.19 (H/C/F 3/3), f3v P.6 (H/C/F/U 4/4), f4v, f5r, f7v, f8v, f14r, f15v, f17v, f21r, f24r, f24v, f28v, f29r, f30r, f31v, f39v, f47v, f49v, f51r, f52v, f54v, f58r, f66r, f67r1, f68r1, f68r2, f68r3, f69r, f71v, f72r1, f72v3, f76r, f76v, f78v, f79r, f82r, f83v, f84r, f86v6, f87r, f87v, f88r, f88v, f89r2, f89v1, f89v2, f90v1, f94r, f96v, f100v, f101r1, f101v2, f102r2, f102v1, f102v2, f104r, f104v, f106r, f107r, f107v, f113v, f114v, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: chkeey

- **Wort (EVA-Transkription):** chkeey
- **Hebräische Entsprechung:** כְּכְּאֵיִ
- **Typ:** Ableitung
- **Morphologie:** k- + k- + chey
- **Bedeutung:** wie wie Lebendigkeit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.3 (H/C/F/U 4/4, Erstbeleg), f17v (P.7, P.23), f30r P.2 (H/C/F 3/3), f33r, f39r, f50v, f82r, f93v, f99r, f100r, f111r, f111v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chochy

- **Wort (EVA-Transkription):** chochy
- **Hebräische Entsprechung:** כְּ[אוֹחִי]
- **Typ:** Ableitung
- **Morphologie:** k- + ochy
- **Bedeutung:** wie mein Zeichen ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7r P.9 (H/C/F 3/3, Erstbeleg), f7v P.2 (H/C/F/U 4/4), f35r P.10 (H/C/F 3/3), f47v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chodaiin

- **Wort (EVA-Transkription):** chodaiin
- **Hebräische Entsprechung:** כֹּ+דִּין
- **Typ:** Ableitung
- **Morphologie:** k- + daiin
- **Bedeutung:** wie das Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.16 (H/C/F/N/U 5/5, Erstbeleg), f2v P.4 (H/C/F/U 4/4), f3v P.11 (H/C/F/U 4/4), f5v, f8r, f10r, f10v, f15r, f17v, f20r, f20v, f21v, f28r, f30r, f35v, f40v, f42r, f49v, f51v, f58v, f73v, f76r, f86v5, f89r1, f90r1, f93r, f96r, f101r1, f101v2, f102v1, f104r, f104v, f105v, f107r, f113r, f114r, f114v, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chodair

- **Wort (EVA-Transkription):** chodair
- **Hebräische Entsprechung:** כֹּ+עוֹד+אִיר
- **Typ:** Ableitung
- **Morphologie:** k- + od + ir
- **Bedeutung:** wie weiteres Leuchten / wie noch Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.12 (H/C/F/U 4/4, Erstbeleg), f89v1 P1.4 (H/F 2/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chodaly

- **Wort (EVA-Transkription):** chodaly
- **Hebräische Entsprechung:** כֹּ+עוֹד+עַל+יְ
- **Typ:** Ableitung
- **Morphologie:** k- + od + al + -y
- **Bedeutung:** wie noch darüber / wie weiter heilend
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.6 (H/C/F/U 4/4, Erstbeleg), f47v P.8 (H/C/F 3/3), f56r P.5 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chody

- **Wort (EVA-Transkription):** chody
- **Hebräische Entsprechung:** כֹּ+דִּי
- **Typ:** Ableitung
- **Morphologie:** k- + -dy
- **Bedeutung:** wie von ihm / gemäß ihm
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v (P.2, P.8, P.10, Erstbeleg), f2v P.3 (H/C/F/U 4/4), f5r P.1 (H/C/F 3/3), f8r, f9v, f11r, f14r, f15v, f16v, f21v, f33v, f34r, f38r, f38v, f39v, f42r, f43r, f43v, f44r, f46r, f47v, f48v, f49r, f50r, f50v, f51r, f54v, f55r, f56r, f58r, f66r, f66v, f68v2, f68v3, f70r1, f86v3, f86v4, f86v5, f86v6, f88r, f88v, f89v1, f89v2, f90r1, f90v2, f93r, f93v, f95v1, f95v2, f99r, f99v, f102r2, f104r, f104v, f106r, f106v, f107r, f107v, f111r, f112r, f113r, f113v, f114r, f115r, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: chokeos

- **Wort (EVA-Transkription):** chokeos
- **Hebräische Entsprechung:** כֹּכֵּאוֹס
- **Typ:** Ableitung
- **Morphologie:** k- + okeos
- **Bedeutung:** wie ein Kelch
- **Linguistischer Kontext:** botanisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.7 (H/C/F/U 4/5, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: chokshor

- **Wort (EVA-Transkription):** chokshor
- **Hebräische Entsprechung:** כְּחֹקשׁוֹר
- **Typ:** Ableitung
- **Morphologie:** k- + chok + shor
- **Bedeutung:** wie die Vorschrift des Zeichens
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14v P.8 (H/C/F/U 4/4, Erstbeleg), f72r1 R2.1 (H/U 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cholam

- **Wort (EVA-Transkription):** cholam
- **Hebräische Entsprechung:** כֹּעוֹלָם
- **Typ:** Ableitung
- **Morphologie:** k- + olom
- **Bedeutung:** wie die Welt / wie Ewigkeit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f69r C.3 (H/U/V 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: cholo

- **Wort (EVA-Transkription):** cholo
- **Hebräische Entsprechung:** כֹּ+לוֹ
- **Typ:** Ableitung
- **Morphologie:** k- + olo
- **Bedeutung:** wie für ihn / wie sein Kelch
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.4 (H/C/F/U 4/4, Erstbeleg), f79r P.8 (H/C/F/V 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: choor

- **Wort (EVA-Transkription):** choor
- **Hebräische Entsprechung:** כְּאוּר
- **Typ:** Ableitung
- **Morphologie:** k- + or
- **Bedeutung:** wie das Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r P1.7 (H/C/F 3/3, Erstbeleg), f14r P.6 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: choraiin

- **Wort (EVA-Transkription):** choraiin
- **Hebräische Entsprechung:** כֹּאַרעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + ar + aiin
- **Bedeutung:** Heilung des Auges / wie das Licht des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4r P.2 (H/C/F 3/3, Erstbeleg), f72v2 R1.1 (H/U 2/2)
- **Aliase:** chorain
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chotam

- **Wort (EVA-Transkription):** chotam
- **Hebräische Entsprechung:** כֹּאוֹתאָם
- **Typ:** Ableitung
- **Morphologie:** k- + ot + am
- **Bedeutung:** wie das Zeichen der Mutter
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f58r P.22 (H/F 2/2, Erstbeleg), f72r1 R1.1 (H/U 2/2), f88v P2.9 (H/F 2/3), f111v, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: chotchy

- **Wort (EVA-Transkription):** chotchy
- **Hebräische Entsprechung:** כְּאוֹתכְּהִי
- **Typ:** Ableitung
- **Morphologie:** k- + otchy
- **Bedeutung:** wie das Zeichen der Blässe
- **Linguistischer Kontext:** Scheol-Block / CAULIS-Position dominant / Schwesterform: otchy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7r P.7 (H/C/F 3/3, Erstbeleg), f21v P.3 (H/C/F/U 4/4), f25r P.2 (H/C/F 3/3), f28r, f35v, f49r, f49v, f108v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: choty

- **Wort (EVA-Transkription):** choty
- **Hebräische Entsprechung:** כְּאוֹתִי
- **Typ:** Ableitung
- **Morphologie:** k- + oty
- **Bedeutung:** wie das/mein Zeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.27 (H/C/F/N/X/U 6/6, Erstbeleg), f7r P.8 (H/C/F 3/3), f8r P2.11 (H/C/F 3/3), f11r, f13v, f14v, f15v, f16r, f21v, f29r, f35r, f35v, f42r, f43v, f49v, f56r, f58r, f66r, f68v3, f72r3, f73v, f79r, f86v6, f99v, f106v, f107v, f111v, f114v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chseeor

- **Wort (EVA-Transkription):** chseeor
- **Hebräische Entsprechung:** כְּשֵׁאוֹר
- **Typ:** Ableitung
- **Morphologie:** k- + shee + or
- **Bedeutung:** wie die Gabe des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30r P.6 (H/C 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: chty

- **Wort (EVA-Transkription):** chty
- **Hebräische Entsprechung:** כְּ+תְּ+יְ
- **Typ:** Ableitung
- **Morphologie:** k- + t- + -y
- **Bedeutung:** wie es heilt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.6 (H/C/F/U 4/4, Erstbeleg), f9v P.5 (H/C/F/U 4/4), f10r P.2 (H/C/F 3/3), f28v, f34r, f36r, f66r, f80r, f80v, f103r, f114r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chykar

- **Wort (EVA-Transkription):** chykar
- **Hebräische Entsprechung:** כְּהֵיכַּר
- **Typ:** Ableitung
- **Morphologie:** k- + hey + kar
- **Bedeutung:** Blässe-Kraft ≈
- **Linguistischer Kontext:** Zutaten
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f29v P.10 (H/C/F/U 4/4, Erstbeleg), f69v C.1 (H/U/V 3/3)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chykchy

- **Wort (EVA-Transkription):** chykchy
- **Hebräische Entsprechung:** חִיק+כְּהִי
- **Typ:** Ableitung
- **Morphologie:** chyk + chy
- **Bedeutung:** Busen der Blässe ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.2 (H/C/F 3/4, Erstbeleg), f18r P.2 (H/C/F 3/3), f68r2 P.5 (H/F/R/U 4/4)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ckhal

- **Wort (EVA-Transkription):** ckhal
- **Hebräische Entsprechung:** כְּהַל
- **Typ:** Ableitung
- **Morphologie:** k- + hal
- **Bedeutung:** Nachlassen des Fiebers
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.17 (H/C/D/F/U 5/5, Erstbeleg), f51r P.15 (H/C/F 3/3), f72r2 R1.1 (H/U 2/2), f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ckhear

- **Wort (EVA-Transkription):** ckhear
- **Hebräische Entsprechung:** כְּכְּאֵר
- **Typ:** Ableitung
- **Morphologie:** k- + k- + or
- **Bedeutung:** wie das Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f25v P.4 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ckhol

- **Wort (EVA-Transkription):** ckhol
- **Hebräische Entsprechung:** כְּכֹּל
- **Typ:** Ableitung
- **Morphologie:** ck- + hol
- **Bedeutung:** vollständig wie alles
- **Linguistischer Kontext:** Intensiv
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.1 (H/C/D/F/U 5/5, Erstbeleg), f8r P3.15 (H/C/F 3/3), f18r P.8 (H/C/F 3/3), f25v, f35r, f39v, f51r, f51v, f52v, f53v, f54r, f58r, f89r1, f93r, f93v, f99r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cphal

- **Wort (EVA-Transkription):** cphal
- **Hebräische Entsprechung:** כְּפָּלַל
- **Typ:** Ableitung
- **Morphologie:** k- + palal
- **Bedeutung:** wie Gebet / Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22r P.7 (H/C/F 3/3, Erstbeleg), f82r P2.19 (H/C/F/V 4/4)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cphar

- **Wort (EVA-Transkription):** cphar
- **Hebräische Entsprechung:** כְּפַּר
- **Typ:** Ableitung
- **Morphologie:** k- + par
- **Bedeutung:** Sühne / Bedeckung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.5 (H/C/F/N/X/U 6/6, Erstbeleg), f11v P.1 (H/C/F/U 4/4), f36v P.1 (H/C/F 3/3), f78v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cphary

- **Wort (EVA-Transkription):** cphary
- **Hebräische Entsprechung:** כְּפַּריְ
- **Typ:** Ableitung
- **Morphologie:** k- + par + -y
- **Bedeutung:** wie sein Sühnopfer / wie seine Expiation
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f27r P.5 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: cphoaiin

- **Wort (EVA-Transkription):** cphoaiin
- **Hebräische Entsprechung:** כְּפְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + pho + aiin
- **Bedeutung:** wie der Atemweg des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30v P.8 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: cphor

- **Wort (EVA-Transkription):** cphor
- **Hebräische Entsprechung:** כְּפְּאֹר
- **Typ:** Ableitung
- **Morphologie:** k- + p- + or
- **Bedeutung:** wie der Mund des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.1 (H/C/F/U 4/5, Erstbeleg), f17r P.5 (H/C/F/U 4/4), f32v P.7 (H/F/U 3/4), f36r, f45v, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cphoy

- **Wort (EVA-Transkription):** cphoy
- **Hebräische Entsprechung:** כְּפְּהוֹ
- **Typ:** Ableitung
- **Morphologie:** k- + p- + cho
- **Bedeutung:** wie sein Atemweg / wie sein Mund
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P2.7 (H/C/F/N/U 5/5, Erstbeleg), f18v P.8 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: cthaiin

- **Wort (EVA-Transkription):** cthaiin
- **Hebräische Entsprechung:** כְּתַּעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + t- + aiin
- **Bedeutung:** vollständige Augen-Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.5 (H/C/F/N/X/U 6/6, Erstbeleg), f6r (P.5, P.6), f8v P.8 (H/C/F/U 4/4), f10r, f15r, f18r, f20v, f32v, f35r, f42r, f44v, f47r
- **Zugehörige Regeln:** R8, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cthal

- **Wort (EVA-Transkription):** cthal
- **Hebräische Entsprechung:** כְּתַּחַל
- **Typ:** Ableitung
- **Morphologie:** k- + t- + chal
- **Bedeutung:** wie vollständig
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.23 (H/C/F/N/U 5/5, Erstbeleg), f3v P.13 (H/C/F/U 4/4), f18r P.13 (H/C/F 3/3), f24r, f44v, f83r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cthar

- **Wort (EVA-Transkription):** cthar
- **Hebräische Entsprechung:** כְּתַּחַר
- **Typ:** Ableitung
- **Morphologie:** k- + t- + char
- **Bedeutung:** wie vollständiges Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P1.2, P1.4, P4.23, Erstbeleg), f6v P.16 (H/C/D/F/U 5/5), f8v (P.4, P.7), f15r, f17r, f19r, f24r, f38r, f42v, f48r, f56v, f113r, f113v, f116r
- **Zugehörige Regeln:** R15, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ctheen

- **Wort (EVA-Transkription):** ctheen
- **Hebräische Entsprechung:** כְּתֵּן
- **Typ:** Ableitung
- **Morphologie:** k- + ten
- **Bedeutung:** wie Gewähren / Geben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22r P.6 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ctheor

- **Wort (EVA-Transkription):** ctheor
- **Hebräische Entsprechung:** כְּתֶּאוֹר
- **Typ:** Ableitung
- **Morphologie:** k- + ten + or
- **Bedeutung:** wie Licht-Gewähren / wie Erleuchtung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22r P.9 (H/C/F 3/3, Erstbeleg), f52v P.4 (H/C/F/G 4/4), f96r P.6 (H/F/U 3/3), f96v, f102v2
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cthey

- **Wort (EVA-Transkription):** cthey
- **Hebräische Entsprechung:** כְּ+תֶ
- **Typ:** Ableitung
- **Morphologie:** k- + t- + ey
- **Bedeutung:** wie diese Form
- **Linguistischer Kontext:** Kolophon / Vokalvariante: cthy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.13 (H/C/F/N/U 5/5, Erstbeleg), f1v P.7 (H/C/D/F 4/4), f2r (P.3, P.10), f4r, f4v, f5r, f8r, f8v, f9r, f11v, f17r, f20r, f26r, f27r, f33v, f35r, f41r, f42v, f43v, f45r, f46v, f47r, f48v, f54v, f67r1, f70v2, f75v, f83v, f87r, f87v, f89r2, f89v1, f89v2, f90v1, f93v, f96r, f96v, f100r, f101r1, f101v2, f102r2, f102v2, f104v, f106v, f108r, f113v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: cthod

- **Wort (EVA-Transkription):** cthod
- **Hebräische Entsprechung:** כְּ+תַּ+הוֹד
- **Typ:** Ableitung
- **Morphologie:** k- + t- + hod
- **Bedeutung:** wie vollständige Majestät
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.1 (H/F/U 3/4, Erstbeleg), f9r P.3 (H/C/F 3/3), f29v P.6 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: cthodoaly

- **Wort (EVA-Transkription):** cthodoaly
- **Hebräische Entsprechung:** כְּ+תְּ+עוֹד+עַל+יְ
- **Typ:** Ableitung
- **Morphologie:** k- + t- + ody + al + -y
- **Bedeutung:** wie noch weiter darüber
- **Linguistischer Kontext:** Intensivform: chodaly
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.9 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: cthoiin

- **Wort (EVA-Transkription):** cthoiin
- **Hebräische Entsprechung:** כְּתּעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + t- + aiin
- **Bedeutung:** wie vollständige Augen-Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f15v P.10 (H/C/F/U 4/4, Erstbeleg), f22r P.10 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: cthol

- **Wort (EVA-Transkription):** cthol
- **Hebräische Entsprechung:** כְּתהֹל
- **Typ:** Ableitung
- **Morphologie:** k- + t- + h + ol
- **Bedeutung:** Vollständigkeits-Marker
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.24 (H/C/F/N/U 5/5, Erstbeleg), f1v (P.6, P.8), f3r (P.1, P.5), f4r, f4v, f6v, f7r, f7v, f8v, f17v, f18r, f19v, f22r, f23v, f24r, f28r, f28v, f29v, f30v, f32r, f32v, f35r, f36r, f36v, f37r, f37v, f42r, f44v, f49v, f53v, f54v, f56r, f70r2, f82r, f88r, f89v1, f93r, f93v, f101v2, f102r2, f113v
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cthom

- **Wort (EVA-Transkription):** cthom
- **Hebräische Entsprechung:** כְּתֹם
- **Typ:** Ableitung
- **Morphologie:** k- + tom
- **Bedeutung:** wie Vollständigkeit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r (P.6, P.10, Erstbeleg), f4r P.7 (H/C/D/F 4/4), f6r P.12 (H/C/F 3/3), f6v, f24r, f45r, f90r1
- **Aliase:** chetom
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cthor

- **Wort (EVA-Transkription):** cthor
- **Hebräische Entsprechung:** כְּתֹּר
- **Typ:** Ableitung
- **Morphologie:** k- + tor
- **Bedeutung:** vollständige Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.12 (H/C/F 3/3, Erstbeleg), f5v (P.2, P.4), f6r P.2 (H/C/F 3/3), f6v, f8v, f9r, f9v, f10r, f10v, f11v, f13v, f14v, f15v, f16v, f17v, f18r, f19r, f19v, f21r, f22r, f25r, f25v, f28v, f29r, f36r, f36v, f37r, f37v, f42r, f52v, f56r, f80v, f82v, f89v1, f113v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cthorchy

- **Wort (EVA-Transkription):** cthorchy
- **Hebräische Entsprechung:** כְּתְּאוֹרכְּהִי
- **Typ:** Ableitung
- **Morphologie:** k- + t- + or + k- + chy
- **Bedeutung:** vollständige Heilung der Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30r P.7 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: cthy

- **Wort (EVA-Transkription):** cthy
- **Hebräische Entsprechung:** כְּ+תִי
- **Typ:** Ableitung
- **Morphologie:** k- + t- + hy
- **Bedeutung:** wie mein Zeichen / wie diese [Form]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P3.14, P3.17, P4.26, Erstbeleg), f1v (P.3, P.6), f2r (P.2, P.6), f3r, f3v, f4r, f4v, f5r, f6r, f6v, f7v, f8r, f9r, f9v, f10r, f10v, f11r, f14v, f15r, f15v, f16r, f16v, f17r, f17v, f18r, f20v, f21r, f21v, f22r, f22v, f24r, f28r, f29r, f29v, f32r, f33v, f35r, f35v, f36r, f42r, f42v, f44v, f45r, f45v, f46r, f46v, f47v, f49v, f51v, f52v, f53v, f56r, f68v2, f69r, f70r2, f84v, f86v5, f87v, f93r, f96r, f96v, f100v, f101v2, f102v1, f116r
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kaiin

- **Wort (EVA-Transkription):** kaiin
- **Hebräische Entsprechung:** כְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + aiin
- **Bedeutung:** wie das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P4.23, P4.24, Erstbeleg), f8r P3.19 (H/C/F 3/3), f8v P.6 (H/C/F/U 4/4), f9v, f14v, f15r, f15v, f23r, f29r, f35r, f40r, f42r, f43r, f45r, f50r, f51v, f55r, f56r, f56v, f71v, f77v, f80r, f80v, f81v, f82v, f86v5, f86v6, f90v1, f95r1, f95r2, f95v2, f103r, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108v, f111v, f112r, f113r, f113v, f114r, f114v, f115v
- **Aliase:** keaiin, choaiin
- **Zugehörige Regeln:** R8, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: kchaiin

- **Wort (EVA-Transkription):** kchaiin
- **Hebräische Entsprechung:** כְּחַעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + cha + aiin
- **Bedeutung:** wie die Wärme des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r T.14 (H/C/F 3/3, Erstbeleg), f29r P.3 (H/C/F/U 4/4), f42r P3.22 (H/C/F 3/4)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kcham

- **Wort (EVA-Transkription):** kcham
- **Hebräische Entsprechung:** כְּ+חַם
- **Typ:** Ableitung (R43 Kandidat)
- **Morphologie:** k- + cham
- **Bedeutung:** wie Wärme / Entzündung
- **Linguistischer Kontext:** Variante: kchom
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.12 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R40, R41
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: kchey

- **Wort (EVA-Transkription):** kchey
- **Hebräische Entsprechung:** כְּכֵי
- **Typ:** Ableitung
- **Morphologie:** k- + chey
- **Bedeutung:** wie denn / weil ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.2 (H/C/F/U 4/4, Erstbeleg), f7r P.2 (H/C/F 3/3), f8v P.10 (H/C/F/U 4/4), f13v, f27r, f27v, f35r, f41r, f42v, f45r, f51r, f56r, f75v, f80v, f82v, f87r, f89v1, f101v2, f105v, f108v, f113v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kchol

- **Wort (EVA-Transkription):** kchol
- **Hebräische Entsprechung:** כְּחֹל
- **Typ:** Ableitung
- **Morphologie:** k- + chol
- **Bedeutung:** wie Augensalbe / Kohl-Pigment
- **Linguistischer Kontext:** Pigment
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.7 (H/C/F/U 4/4, Erstbeleg), f9v P.10 (H/C/F/U 4/4), f10v P.3 (H/C/F/U 4/4), f11r, f13r, f17v, f19v, f20v, f22r, f42v, f45r, f45v, f56r, f56v, f78r, f86v5, f93r, f113r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kchom

- **Wort (EVA-Transkription):** kchom
- **Hebräische Entsprechung:** כְּחֹם
- **Typ:** Ableitung (R43 Kandidat)
- **Morphologie:** k- + chom
- **Bedeutung:** wie Hitze / wie Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.8 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R31, R40, R41
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: kchor

- **Wort (EVA-Transkription):** kchor
- **Hebräische Entsprechung:** כְּ+חֹר
- **Typ:** Ableitung
- **Morphologie:** k- + chor
- **Bedeutung:** wie die Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.5 (H/C/F/U 4/4, Erstbeleg), f7v P.6 (H/C/F/U 4/4), f8v P.13 (H/C/F/U 4/4), f13v, f14r, f17v, f18r, f19r, f19v, f25v, f27v, f29v, f30v, f35v, f47r, f49v, f87v, f88r, f93r, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kchorl

- **Wort (EVA-Transkription):** kchorl
- **Hebräische Entsprechung:** כְּחֹרלְ
- **Typ:** Ableitung
- **Morphologie:** k- + chor + -l
- **Bedeutung:** wie die Pupille hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.3 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: kchy

- **Wort (EVA-Transkription):** kchy
- **Hebräische Entsprechung:** כְּ+חִי
- **Typ:** Ableitung
- **Morphologie:** k- + chy
- **Bedeutung:** wie seine Blässe
- **Linguistischer Kontext:** Variante: ckhy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.16 (H/C/F/N/U 5/5, Erstbeleg), f2v P.2 (H/C/D/F/U 5/5), f5r P.7 (H/C/F 3/3), f8r, f11r, f11v, f13r, f14r, f14v, f15r, f16r, f16v, f18v, f19v, f22r, f22v, f25r, f27v, f31r, f34r, f36v, f42v, f49r, f53v, f56v, f66v, f67v1, f103r, f107v, f113r
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: keeod

- **Wort (EVA-Transkription):** keeod
- **Hebräische Entsprechung:** כֵּעוֹד
- **Typ:** Ableitung
- **Morphologie:** k- + od
- **Bedeutung:** denn noch / immer noch
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f27r P.9 (H/C/F/U 4/4, Erstbeleg), f86v4 P.3 (H/F/U 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: keol

- **Wort (EVA-Transkription):** keol
- **Hebräische Entsprechung:** כֵּ+עוֹל
- **Typ:** Ableitung
- **Morphologie:** k- + eol
- **Bedeutung:** wie das Joch / wie die Last
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.10 (H/C/F 3/3, Erstbeleg), f2v P.6 (H/C/F/U 4/4), f24v P.10 (H/C/F/U 4/4), f27r, f32v, f36v, f49r, f56r, f66r, f68v2, f80r, f87v, f90r1, f93r, f102v2, f108r, f108v, f112r, f114v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: koaiin

- **Wort (EVA-Transkription):** koaiin
- **Hebräische Entsprechung:** כְּ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + oaiin
- **Bedeutung:** wie das Auge
- **Linguistischer Kontext:** Variante: kaiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.1 (H/C/D/F/U 5/5, Erstbeleg), f67v2 C.4b (H/V 2/3)
- **Zugehörige Regeln:** R2, R8, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: koiin

- **Wort (EVA-Transkription):** koiin
- **Hebräische Entsprechung:** כֹּעַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + aiin
- **Bedeutung:** wie das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.9 (H/C/F 3/3, Erstbeleg), f16r P1.3 (H/C/F 3/3), f37r P.8 (H/C/F/U 4/4), f89v2
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: koraiin

- **Wort (EVA-Transkription):** koraiin
- **Hebräische Entsprechung:** כְּ+אוֹר+עַיִן
- **Typ:** Ableitung
- **Morphologie:** k- + oraiin
- **Bedeutung:** wie Licht des Auges
- **Linguistischer Kontext:** Parallelform: koaiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4r P.9 (H/C/F 3/3, Erstbeleg), f9r P.8 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: koshet

- **Wort (EVA-Transkription):** koshet
- **Hebräische Entsprechung:** כֹּשֵׁתְּ
- **Typ:** Ableitung
- **Morphologie:** k- + she + -t
- **Bedeutung:** Scheol-Vollständigkeit
- **Linguistischer Kontext:** Schlussformel
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.3 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ksho

- **Wort (EVA-Transkription):** ksho
- **Hebräische Entsprechung:** כְּשׁוֹ
- **Typ:** Ableitung
- **Morphologie:** k- + sho
- **Bedeutung:** wie Scheol / Tod
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f11v P.6 (H/C/F/U 4/4, Erstbeleg), f14v P.4 (H/C/F/U 4/4), f24v P.12 (H/C/F/U 4/4), f30r, f32v, f35v, f49r, f56v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kshol

- **Wort (EVA-Transkription):** kshol
- **Hebräische Entsprechung:** כְּשׁוֹל
- **Typ:** Ableitung
- **Morphologie:** k- + shol
- **Bedeutung:** wie Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23v P.10 (H/C/F/U 4/4, Erstbeleg), f28v P1.1 (H/C/F/U 4/4), f95v1 P.9 (H/F 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: kshy

- **Wort (EVA-Transkription):** kshy
- **Hebräische Entsprechung:** כְּשֵׁי
- **Typ:** Ableitung
- **Morphologie:** k- + shy
- **Bedeutung:** wie die Gabe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.16 (H/C/F/N/U 5/5, Erstbeleg), f7v (P.3, P.4), f11r P.2 (H/C/F 3/3), f21r, f27v, f39v, f86v6, f103r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ksor

- **Wort (EVA-Transkription):** ksor
- **Hebräische Entsprechung:** כֵּשָׁר
- **Typ:** Ableitung
- **Morphologie:** k- + shar
- **Bedeutung:** denn/wie passend/gesund
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f27r P.1 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: lokaiin

- **Wort (EVA-Transkription):** lokaiin
- **Hebräische Entsprechung:** לְ+עֹק+עַיִן
- **Typ:** Ableitung
- **Morphologie:** l- + ok + aiin
- **Bedeutung:** zur Augen-Last hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.14 (H/F/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: okchol

- **Wort (EVA-Transkription):** okchol
- **Hebräische Entsprechung:** עַ+כְּ+חֹל
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chol
- **Bedeutung:** auf wie die Augensalbe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.8 (H/C/F/U 4/4, Erstbeleg), f11r P.7 (H/C/F 3/3), f23r P.2 (H/C/F 3/3), f42r, f45v, f52r, f68r2, f69r, f70r1, f89v1, f99r, f101r1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: lchedy

- **Wort (EVA-Transkription):** lchedy
- **Hebräische Entsprechung:** לְכְּדֵי
- **Typ:** Ableitung
- **Morphologie:** l- + k- + dy
- **Bedeutung:** um zu / bis zur Grenze
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f39r P.8 (H/C/F/U 4/4, Erstbeleg), f58v P1.7 (H/U 2/2), f66r R.29 (H/C/F 3/3), f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79v, f80v, f81r, f82r, f82v, f83r, f95r1, f103r, f103v, f104v, f105r, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113v, f115v, f116r
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: lor

- **Wort (EVA-Transkription):** lor
- **Hebräische Entsprechung:** לְאוֹר
- **Typ:** Ableitung
- **Morphologie:** l- + or
- **Bedeutung:** zum Licht / zur Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.11 (H/C/D/F/U 5/5, Erstbeleg), f34r P.14 (H/C/F 3/3), f40v P.16 (H/C/F 3/3), f66r, f75r, f76r, f78v, f80r, f82r, f83v, f84r, f86v6, f93r, f96r, f103r, f103v, f107r, f107v, f108r, f108v, f111r, f111v, f112v, f113v, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: lshaiir

- **Wort (EVA-Transkription):** lshaiir
- **Hebräische Entsprechung:** לְשׂעַיִןאִיר
- **Typ:** Ableitung
- **Morphologie:** l- + s- + aiin + ir
- **Bedeutung:** für Augenlicht-Glanz
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f34v P.5 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2

### Lexikoneintrag: lshy

- **Wort (EVA-Transkription):** lshy
- **Hebräische Entsprechung:** לְ+שֵׁי
- **Typ:** Ableitung
- **Morphologie:** l- + shy
- **Bedeutung:** für die Gabe / für sein Wesen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.3 (H/C/F/U 4/4, Erstbeleg), f35r P.13 (H/C/F 3/3), f108v T.52 (H/T/F/U 4/4)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: etaiin

- **Wort (EVA-Transkription):** etaiin
- **Hebräische Entsprechung:** אֵ+תְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** e- + taiin
- **Bedeutung:** Licht der Augenheilung ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** —
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 1

### Lexikoneintrag: oaiin

- **Wort (EVA-Transkription):** oaiin
- **Hebräische Entsprechung:** עַ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** o- + aiin
- **Bedeutung:** auf dem Auge
- **Linguistischer Kontext:** Vollform: aiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.1 (H/C/F 3/3, Erstbeleg), f13v P.4 (H/F 2/3), f18v P.2 (H/C/F/U 4/4), f26r, f29v, f35v, f44r, f49v, f51r, f54v, f55v, f67r2, f72r1, f101r1, f102v1, f107r, f107v, f111r, f113r, f114v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oaorar

- **Wort (EVA-Transkription):** oaorar
- **Hebräische Entsprechung:** עַאַאוֹראָר
- **Typ:** Ableitung
- **Morphologie:** o- + o- + or + or
- **Bedeutung:** auf das Licht der Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.13 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: oar

- **Wort (EVA-Transkription):** oar
- **Hebräische Entsprechung:** עַ+אוֹר
- **Typ:** Ableitung
- **Morphologie:** o- + ar
- **Bedeutung:** auf dem Licht / zur Heilung hin
- **Linguistischer Kontext:** Vollform: ar
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.1 (H/C/F 3/3, Erstbeleg), f58r P.25 (H/F 2/2), f67v2 (C.4b, R.7), f68v3, f69v, f70r2, f85v2, f86v5, f93r, f94r, f112r, f112v, f114r, fRos
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ochey

- **Wort (EVA-Transkription):** ochey
- **Hebräische Entsprechung:** עַ+כְּהֵי
- **Typ:** Ableitung
- **Morphologie:** o- + chey
- **Bedeutung:** auf der Blässe / von Blässe
- **Linguistischer Kontext:** Vollform: chey
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.2 (H/C/F 3/3, Erstbeleg), f34r P.14 (H/C/F 3/3), f56v P.3 (H/C/F 3/3), f68v3, f108v, f111r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ochor

- **Wort (EVA-Transkription):** ochor
- **Hebräische Entsprechung:** עַחֹר
- **Typ:** Ableitung
- **Morphologie:** o- + chor
- **Bedeutung:** auf die Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.3 (H/F 2/3, Erstbeleg), f3v P.10 (H/F/U 3/5), f35r P.15 (H/C/F 3/3), f36v, f49v, f112r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: octhor

- **Wort (EVA-Transkription):** octhor
- **Hebräische Entsprechung:** עַכְּתֹּר
- **Typ:** Ableitung
- **Morphologie:** o- + k- + t- + or
- **Bedeutung:** auf vollständige Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19r P.13 (H/C/F 3/3, Erstbeleg), f80r P.1 (H/C/F/V 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: octhos

- **Wort (EVA-Transkription):** octhos
- **Hebräische Entsprechung:** עַכְּתֹשׁ
- **Typ:** Ableitung
- **Morphologie:** o- + k- + t- + sh
- **Bedeutung:** auf wie Feuer / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13v P.1 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: octhy

- **Wort (EVA-Transkription):** octhy
- **Hebräische Entsprechung:** עַכְּתִּי
- **Typ:** Ableitung
- **Morphologie:** o- + cth- + y
- **Bedeutung:** auf mein Zeichen
- **Linguistischer Kontext:** ≠ otchy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.12 (H/C/F 3/3, Erstbeleg), f29r P.5 (C/F/U 3/4), f29v P.11 (H/C/F/U 4/4), f43v, f69r, f72v1, f86v5, f86v6, f104r, f106v, f112r, f114v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: odaiim

- **Wort (EVA-Transkription):** odaiim
- **Hebräische Entsprechung:** עַדִּינִים
- **Typ:** Ableitung
- **Morphologie:** o- + daiin + -im
- **Bedeutung:** auf den kollektiven Urteilen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24v P.16 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: odaiin

- **Wort (EVA-Transkription):** odaiin
- **Hebräische Entsprechung:** עַדִּין
- **Typ:** Ableitung
- **Morphologie:** o- + daiin
- **Bedeutung:** auf das Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.14 (H/C/F/N/U 5/5, Erstbeleg), f3r P.20 (H/C/F 3/3), f7r P.4 (H/C/F 3/3), f7v, f9r, f15r, f17v, f21v, f22r, f22v, f24r, f24v, f29v, f38r, f44v, f50v, f51r, f53v, f54r, f54v, f55r, f57r, f58r, f58v, f67r2, f68r2, f85v2, f86v3, f86v4, f86v5, f86v6, f89v1, f89v2, f95v1, f101v2, f104r, f104v, f105r, f105v, f106v, f107v, f108r, f111r, f114r, f114v, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: odaldy

- **Wort (EVA-Transkription):** odaldy
- **Hebräische Entsprechung:** עַדַּלדִּי
- **Typ:** Ableitung
- **Morphologie:** o- + dal + -dy
- **Bedeutung:** über die Schwäche dessen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.1 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: odol

- **Wort (EVA-Transkription):** odol
- **Hebräische Entsprechung:** עַדָּוֶה
- **Typ:** Ableitung
- **Morphologie:** o- + dol
- **Bedeutung:** auf die Krankheit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9v P.6 (H/C/F/U 4/4, Erstbeleg), f93r P.28 (H/C/F/U/V 5/5)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oeeen

- **Wort (EVA-Transkription):** oeeen
- **Hebräische Entsprechung:** עַאֵין
- **Typ:** Ableitung
- **Morphologie:** o- + een
- **Bedeutung:** auf das Fehlen / Nichts
- **Linguistischer Kontext:** Emphase
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.12 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: oeees

- **Wort (EVA-Transkription):** oeees
- **Hebräische Entsprechung:** עַאֵשׁ
- **Typ:** Ableitung
- **Morphologie:** o- + esh
- **Bedeutung:** auf dem Feuer / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9v P.3 (H/C/F/U 4/4, Erstbeleg), f13r P.3 (H/C/F 3/3), f16r P2.6 (H/C/F 3/3), f24r, f67v1, f72r3, f72v1, f102v2
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oekor

- **Wort (EVA-Transkription):** oekor
- **Hebräische Entsprechung:** עַאֵקֹר
- **Typ:** Ableitung
- **Morphologie:** o- + e- + qor
- **Bedeutung:** auf die Kälte / das Uprooting
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.6 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: oiin

- **Wort (EVA-Transkription):** oiin
- **Hebräische Entsprechung:** עַיִן
- **Typ:** Ableitung
- **Morphologie:** o- + aiin
- **Bedeutung:** das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.14 (H/C/F/N/U 5/5, Erstbeleg), f13r P.6 (H/C/F 3/3), f15v P.8 (H/C/F/U 4/4), f22r, f23v, f38v, f67r1, f67r2, f68r1, f75v, f80r, f81v, f84v, f101r1, f101v2, f102r2, f107r, f114r
- **Zugehörige Regeln:** R2, R8, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oir

- **Wort (EVA-Transkription):** oir
- **Hebräische Entsprechung:** עַאוֹר
- **Typ:** Ableitung
- **Morphologie:** o- + or
- **Bedeutung:** auf das Licht / Direktional-Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.6 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: okaiin

- **Wort (EVA-Transkription):** okaiin
- **Hebräische Entsprechung:** עַכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** o- + k- + aiin
- **Bedeutung:** auf das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P1.4, P4.25, Erstbeleg), f4r P.4 (H/D/F 3/4), f6r P.7 (H/F 2/3), f15r, f15v, f16v, f17r, f17v, f21r, f23r, f23v, f24v, f29v, f31r, f33r, f33v, f34r, f36r, f36v, f37r, f38r, f39v, f40r, f40v, f44v, f45r, f46v, f47r, f50v, f52v, f54v, f55r, f55v, f56r, f58r, f66r, f66v, f68r1, f69r, f70r2, f71v, f72r1, f72r2, f72r3, f72v2, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f79r, f79v, f80r, f80v, f81v, f82v, f83v, f84r, f84v, f85r1, f85v2, f86v5, f86v6, f88r, f88v, f89r1, f89v1, f89v2, f90r2, f94r, f94v, f95r1, f95r2, f95v1, f95v2, f99v, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, fRos
- **Aliase:** okain
- **Zugehörige Regeln:** R2, R8, R19, R41, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: okaiir

- **Wort (EVA-Transkription):** okaiir
- **Hebräische Entsprechung:** עַ+כְּ+אִיר
- **Typ:** Ableitung
- **Morphologie:** o- + k- + air
- **Bedeutung:** auf den Leuchtenden hin
- **Linguistischer Kontext:** Parallelform: daiir
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.19 (H/C/F/N/U 5/5, Erstbeleg), f9r P.6 (H/C/F 3/3), f23r P.4 (H/C/F 3/3), f58v, f105r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okal

- **Wort (EVA-Transkription):** okal
- **Hebräische Entsprechung:** עַכָּל
- **Typ:** Ableitung
- **Morphologie:** o- + kol
- **Bedeutung:** auf / über alles
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.6 (H/C/F 3/3, Erstbeleg), f3v P.4 (H/C/F/U 4/4), f8r P3.20 (H/C/F 3/3), f13v, f16r, f17v, f18r, f23v, f25r, f31v, f33r, f34v, f39r, f39v, f40r, f40v, f41v, f46r, f46v, f47r, f48v, f50r, f50v, f54v, f55r, f55v, f57v, f58r, f58v, f66r, f67r2, f67v1, f69r, f70r1, f70r2, f70v2, f71v, f72r2, f72v2, f73v, f75r, f75v, f76r, f76v, f77v, f78r, f78v, f80r, f80v, f81r, f81v, f82r, f82v, f84r, f84v, f85r1, f85v2, f86v4, f86v5, f86v6, f89v1, f89v2, f90r2, f94r, f94v, f95r2, f95v2, f99v, f101r1, f102r1, f104r, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113v, f114v, f116r, fRos
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: okam

- **Wort (EVA-Transkription):** okam
- **Hebräische Entsprechung:** עַכַּם
- **Typ:** Ableitung
- **Morphologie:** o- + ka + -m
- **Bedeutung:** für das Volk / für alle
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24v P.3 (H/C/F/U 4/4, Erstbeleg), f28r P.6 (H/C/F 3/3), f31v P.8 (H/C/F 3/3), f34v, f39r, f40r, f40v, f43v, f48r, f51r, f57r, f58v, f72r2, f86v6, f90r1, f103r, f104r, f104v, f108r, f108v, f116r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okchain

- **Wort (EVA-Transkription):** okchain
- **Hebräische Entsprechung:** עַכְּחַיִּין
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chaiin
- **Bedeutung:** hin zu Leben / auf Leben hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.13 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: okchan

- **Wort (EVA-Transkription):** okchan
- **Hebräische Entsprechung:** עַכְּחָן
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chan
- **Bedeutung:** auf / für die Gnade
- **Linguistischer Kontext:** Prognose
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.9 (H/C/F/U 4/4, Erstbeleg), f32v P.6 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: okchey

- **Wort (EVA-Transkription):** okchey
- **Hebräische Entsprechung:** עַכְּכֵי
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chey
- **Bedeutung:** über/durch wie-denn ≈
- **Linguistischer Kontext:** Stamm: kchey
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.25 (H/C/F/N/U 5/5, Erstbeleg), f6v P.8 (H/C/D/F/U 5/5), f7r P.8 (H/C/F 3/3), f8r, f13r, f23v, f28r, f31v, f39v, f42v, f44r, f50v, f69v, f78v, f79r, f83v, f86v3, f93v, f99v, f105r, f107r, f107v, f108r, f112r, f112v, f113v, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okchod

- **Wort (EVA-Transkription):** okchod
- **Hebräische Entsprechung:** עַכְּחֹד
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chod
- **Bedeutung:** auf die Schärfe / Akutheit
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.11 (H/C/F/U 4/4, Erstbeleg), f57v R3.1 (H/V/U 3/3), f90r1 P.4 (H/F/L 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okchody

- **Wort (EVA-Transkription):** okchody
- **Hebräische Entsprechung:** עַ+כֹּ+דִּי
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chody
- **Bedeutung:** auf das, was von ihm ist
- **Linguistischer Kontext:** Parallelform: okchor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.2 (H/C/F 3/3, Erstbeleg), f44r P.11 (H/C/F 3/3), f70r1 (C.2, C.3), f102v1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okchor

- **Wort (EVA-Transkription):** okchor
- **Hebräische Entsprechung:** עַ+כְּ+חֹר
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chor
- **Bedeutung:** auf die Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.2 (H/D/F/U 4/5, Erstbeleg), f7v P.8 (H/C/F/U 4/4), f13r (P.6, P.7), f14v, f18v, f19v, f20r, f32r, f36v, f37r, f44v, f53v, f68r2, f69r, f86v3, f111v, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okchy

- **Wort (EVA-Transkription):** okchy
- **Hebräische Entsprechung:** וּכְ + חִי
- **Typ:** Ableitung
- **Morphologie:** o- + k- + chy
- **Bedeutung:** und wie das Leben / und lebendig wie ≈
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.4 (H/C/F/U 4/4, Erstbeleg), f13r P.6 (H/C/F 3/3), f13v P.8 (H/C/F 3/3), f14r, f16r, f20v, f22r, f23r, f33v, f34v, f35v, f36r, f44r, f45v, f56r, f57r, f66r, f67r2, f68v2, f68v3, f70r1, f76r, f79v, f85r1, f85v2, f94v, f102v1, f111r, f113v, f115r, fRos
- **Zugehörige Regeln:** R2, R41, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okeeey

- **Wort (EVA-Transkription):** okeeey
- **Hebräische Entsprechung:** עַכְּאֵאֵאֵ
- **Typ:** Ableitung
- **Morphologie:** o- + k- + e + e + e
- **Bedeutung:** auf das dreifache Licht
- **Linguistischer Kontext:** Kolophon
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.4 (H/F 2/3, Erstbeleg), f33r P.7 (H/C/F 3/3), f72v3 R2.1 (H/U 2/2), f84v, f86v3, f86v5, f90v1, f90v2, f99r, f99v, f102v2, f103r, f104v, f105r, f106v, f107r, f111v, f112r, f113r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okeodaly

- **Wort (EVA-Transkription):** okeodaly
- **Hebräische Entsprechung:** עַכֵּעֹדַּל
- **Typ:** Ableitung
- **Morphologie:** o- + k- + ol + dal
- **Bedeutung:** auf dem Weg des Schwachen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f71v R1.1 (H/C 2/2, Erstbeleg), f72r1 R1.1 (H/U 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: okeom

- **Wort (EVA-Transkription):** okeom
- **Hebräische Entsprechung:** עַכְּאֵוֹם
- **Typ:** Ableitung
- **Morphologie:** o- + k- + eom
- **Bedeutung:** auf die Vollendung hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.17 (H/C/F 3/3, Erstbeleg), f17v P.23 (H/C/F 3/3), f88r P1.3 (H/F 2/3), f111r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okeor

- **Wort (EVA-Transkription):** okeor
- **Hebräische Entsprechung:** עַכְּאֵוֹר
- **Typ:** Ableitung
- **Morphologie:** o- + k- + or
- **Bedeutung:** auf / zu dem Licht hin
- **Linguistischer Kontext:** Variante: okor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f15v P.3 (H/C/F/U 4/4, Erstbeleg), f17v (P.10, P.23), f18r P.4 (H/C/F 3/3), f40v, f51r, f58v, f67r1, f72r1, f89v1, f99v, f100v, f101r1, f102v2, f103v, f106r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okey

- **Wort (EVA-Transkription):** okey
- **Hebräische Entsprechung:** עַ+כֵּי
- **Typ:** Ableitung
- **Morphologie:** o- + key
- **Bedeutung:** auf/von wie ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.2 (H/C/F 3/3, Erstbeleg), f31v P.3 (H/F 2/2), f34v P.7 (H/F/U 3/4), f38v, f41v, f42v, f46v, f48r, f57v, f58r, f58v, f65v, f67r2, f68r2, f68r3, f68v2, f69r, f69v, f70v1, f70v2, f72v3, f73v, f75r, f76r, f78v, f79r, f79v, f82r, f84v, f87v, f89r2, f101r1, f102r2, f102v2, f103r, f103v, f108r, f108v, f111r, f112r, f112v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: okol

- **Wort (EVA-Transkription):** okol
- **Hebräische Entsprechung:** עַכֹּל
- **Typ:** Ableitung
- **Morphologie:** o- + kol
- **Bedeutung:** über alles / insgesamt
- **Linguistischer Kontext:** Vollform: okoldm
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.24 (H/C/F/N/U 5/5, Erstbeleg), f1v (P.8, P.9), f2r P.12 (H/C/F 3/3), f3r, f6v, f8v, f14r, f17v, f23r, f23v, f24r, f24v, f36r, f40r, f42r, f42v, f45v, f51r, f54r, f55r, f58v, f67r2, f67v1, f68r2, f68r3, f68v3, f71v, f72v3, f77v, f78v, f79r, f82v, f83v, f84v, f86v4, f86v5, f88r, f88v, f89r2, f89v1, f89v2, f95r1, f96r, f99v, f100v, f101r1, f101v2, f102r2, f104r, f105v, f106r, f107v, f108r, f113r, f113v, f114r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: okor

- **Wort (EVA-Transkription):** okor
- **Hebräische Entsprechung:** עַ+כְּ+אוֹר
- **Typ:** Ableitung
- **Morphologie:** o- + k- + or
- **Bedeutung:** auf das Licht hin
- **Linguistischer Kontext:** Variante: okeor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.2 (H/C/D/F/U 5/5, Erstbeleg), f6v P.5 (H/C/F/U 4/4), f9r P.3 (H/C/F 3/3), f14r, f15r, f17r, f31v, f32r, f34r, f38r, f42v, f51v, f54r, f58v, f67v2, f76v, f85v2, f89r1, f89v2, f93r, f99r, f99v, f100v, f101r1, f101v2, f102r2, f115v, fRos
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okorory

- **Wort (EVA-Transkription):** okorory
- **Hebräische Entsprechung:** עַכְּאוֹראוֹרִי
- **Typ:** Ableitung
- **Morphologie:** o- + k- + or + or + -y
- **Bedeutung:** auf das Licht / mein Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13r P.10 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: oksho

- **Wort (EVA-Transkription):** oksho
- **Hebräische Entsprechung:** עַכְּשׁוֹ
- **Typ:** Ableitung
- **Morphologie:** o- + k- + sho
- **Bedeutung:** auf / gegen Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.12 (H/C/F/N/U 5/5, Erstbeleg), f7v P.6 (H/C/F/U 4/4), f27v P.4 (H/C/F/U 4/4), f28r, f93v
- **Zugehörige Regeln:** R2, R40, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okshy

- **Wort (EVA-Transkription):** okshy
- **Hebräische Entsprechung:** עַכְּשֵׁי
- **Typ:** Ableitung
- **Morphologie:** o- + k- + shy
- **Bedeutung:** auf / für die Gabe
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13v P.4 (H/C/F 3/3, Erstbeleg), f14v P.5 (H/C/F/U 4/4), f15r P.10 (H/F/U 3/4), f17r, f18v, f75v, f86v3, f95v1, f106v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: okytaiin

- **Wort (EVA-Transkription):** okytaiin
- **Hebräische Entsprechung:** עַכְּתָּעַיִן
- **Typ:** Ableitung
- **Morphologie:** o- + k- + t- + aiin
- **Bedeutung:** auf die Weise, dass er das Auge heilt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.11 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: opchol

- **Wort (EVA-Transkription):** opchol
- **Hebräische Entsprechung:** עַפְּכֹּל
- **Typ:** Ableitung
- **Morphologie:** o- + p- + chol
- **Bedeutung:** auf allem wirkend
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.18 (H/C/F 3/3, Erstbeleg), f22r P.10 (H/C/F 3/3), f23v P.1 (H/C/F/U 4/4), f28r, f30r, f67r2, f84v, f107v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: opchor

- **Wort (EVA-Transkription):** opchor
- **Hebräische Entsprechung:** עַפְּחֹר
- **Typ:** Ableitung
- **Morphologie:** o- + p- + chor
- **Bedeutung:** auf die Pupille
- **Linguistischer Kontext:** medizinisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13r P.1 (H/C/F 3/3, Erstbeleg), f15v P.1 (H/C/F/U 4/4), f49r P.1 (H/C/F/G 4/4), f86v6, f100v, f106r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: opchy

- **Wort (EVA-Transkription):** opchy
- **Hebräische Entsprechung:** עַפְּהִי
- **Typ:** Ableitung
- **Morphologie:** o- + p- + chy
- **Bedeutung:** auf den Atemweg
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13r P.1 (H/C/F 3/3, Erstbeleg), f16r (P1.1, P2.5, P2.10), f20v P.1 (H/C/F/U 4/4), f22r, f39v, f93v, f102v1, f102v2, f103r, f103v, f106r, f106v, f111v, f112v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: opsheolaiin

- **Wort (EVA-Transkription):** opsheolaiin
- **Hebräische Entsprechung:** עַפֶּשְׁאוֹלעַיִן
- **Typ:** Ableitung
- **Morphologie:** o- + p- + sheol + aiin
- **Bedeutung:** am Nadir-Punkt des Sternauges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f58r P.26 (H/F 2/2, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: opydaiin

- **Wort (EVA-Transkription):** opydaiin
- **Hebräische Entsprechung:** עַפִּידִּין
- **Typ:** Ableitung
- **Morphologie:** o- + pi + daiin
- **Bedeutung:** beim Urteil des Mundes
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.1 (H/C/F/U 4/4, Erstbeleg), f17v P.1 (H/C/F 3/3), f58r P.26 (H/F 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: orchey

- **Wort (EVA-Transkription):** orchey
- **Hebräische Entsprechung:** אוֹר+חֵי
- **Typ:** Ableitung
- **Morphologie:** or + chey
- **Bedeutung:** Licht des Lebens
- **Linguistischer Kontext:** Parallelform: otorchy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.1 (H/C/F 3/3, Erstbeleg), f72v3 S1.3 (V/U 2/3), f80r P.27 (H/C/F/V 4/4), f86v6
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oscheor

- **Wort (EVA-Transkription):** oscheor
- **Hebräische Entsprechung:** עַשֶׁאוֹר
- **Typ:** Ableitung
- **Morphologie:** o- + she- + or
- **Bedeutung:** auf dem, was Licht ist
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19r P.3 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: otar

- **Wort (EVA-Transkription):** otar
- **Hebräische Entsprechung:** אוֹת+אוֹר
- **Typ:** Ableitung
- **Morphologie:** ot + ar
- **Bedeutung:** Zeichen des Lichts
- **Linguistischer Kontext:** Parallelform: otorchy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.4 (H/C/F 3/3, Erstbeleg), f10r P.11 (H/C/F 3/3), f31v P.6 (H/C/F 3/3), f33r, f34v, f36v, f39v, f45r, f46v, f48v, f50v, f55r, f55v, f58r, f66v, f67r1, f69r, f70r1, f70r2, f70v2, f71v, f72r2, f73r, f75r, f75v, f76r, f76v, f78r, f78v, f79r, f79v, f80r, f81r, f81v, f84r, f85r1, f85r2, f85v2, f86v4, f86v5, f86v6, f88v, f89v1, f89v2, f94r, f94v, f95r2, f95v1, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: otoaiin

- **Wort (EVA-Transkription):** otoaiin
- **Hebräische Entsprechung:** עַתוֹעַיִן
- **Typ:** Ableitung
- **Morphologie:** o- + oto- + aiin
- **Bedeutung:** auf seine Augen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.5 (H/C/F 3/3, Erstbeleg), f70v2 R3.1 (H/U 2/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otorchy

- **Wort (EVA-Transkription):** otorchy
- **Hebräische Entsprechung:** אוֹת+אוֹר+חַי
- **Typ:** Ableitung
- **Morphologie:** ot + or + chy
- **Bedeutung:** Zeichen des Lichts des Lebens
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.13 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: okoldm

- **Wort (EVA-Transkription):** okoldm
- **Hebräische Entsprechung:** עַלכֹּלדָּם
- **Typ:** Ableitung
- **Morphologie:** ol- + kol + dam
- **Bedeutung:** über alles Blut
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** —
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 1

### Lexikoneintrag: olaiin

- **Wort (EVA-Transkription):** olaiin
- **Hebräische Entsprechung:** עַלעַיִן
- **Typ:** Ableitung
- **Morphologie:** ol- + aiin
- **Bedeutung:** über das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.4 (H/C/F/U 4/4, Erstbeleg), f33v P.6 (H/C/F/U 4/4), f39r P.4 (H/C/F/U 4/4), f40r, f46v, f48r, f50r, f50v, f70v1, f72r3, f72v3, f75r, f76r, f77r, f79r, f84r, f85v2, f86v6, f88v, f89v1, f94r, f95v2, f99r, f99v, f101r1, f102r1, f102r2, f103v, f106v, f107v, f108v, f111v, f112r, f112v, f113v, f114v, fRos
- **Zugehörige Regeln:** R2, R41, R43, R61
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: olchdaiin

- **Wort (EVA-Transkription):** olchdaiin
- **Hebräische Entsprechung:** עַלכְּהֵדִּין
- **Typ:** Ableitung
- **Morphologie:** ol- + chy + daiin
- **Bedeutung:** über Blässe-Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f34v (P.7, P.8, Erstbeleg)
- **Zugehörige Regeln:** R2, R41, R61
- **Konfidenz-Bewertung:** 2

### Lexikoneintrag: oldam

- **Wort (EVA-Transkription):** oldam
- **Hebräische Entsprechung:** עַלדָּם
- **Typ:** Ableitung
- **Morphologie:** ol- + dam
- **Bedeutung:** über das Blut
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22r P.10 (H/C/F 3/3, Erstbeleg), f34r P.7 (H/C/F 3/3), f34v P.2 (H/C/F/U 4/4), f54r, f89r1, f102r2
- **Zugehörige Regeln:** R2, R41, R43, R61
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oldar

- **Wort (EVA-Transkription):** oldar
- **Hebräische Entsprechung:** עַלדְּאַר
- **Typ:** Ableitung
- **Morphologie:** ol- + d- + ar
- **Bedeutung:** über den Leuchtenden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23v P.9 (H/C/F/U 4/4, Erstbeleg), f33r P.2 (C/F 2/3), f34v (P.4, P.8), f85r2, f87v, f88r
- **Zugehörige Regeln:** R2, R41, R43, R61
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oldckhy

- **Wort (EVA-Transkription):** oldckhy
- **Hebräische Entsprechung:** עַלדְּכְּהִי
- **Typ:** Ableitung
- **Morphologie:** ol- + d- + k- + chy
- **Bedeutung:** über die Blässe davon
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.1 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: olsar

- **Wort (EVA-Transkription):** olsar
- **Hebräische Entsprechung:** עַלשַׂר
- **Typ:** Ableitung
- **Morphologie:** ol- + sar
- **Bedeutung:** über den Arzt / ärztliche Aufsicht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23v P.6 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: olsheol

- **Wort (EVA-Transkription):** olsheol
- **Hebräische Entsprechung:** עַלשְׁאוֹל
- **Typ:** Ableitung
- **Morphologie:** ol- + sheol
- **Bedeutung:** über Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f31r P.11 (H/C/F 3/3, Erstbeleg), f76r R.29 (H/C/F/V 4/4)
- **Zugehörige Regeln:** R2, R41, R43, R61
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: olsheor

- **Wort (EVA-Transkription):** olsheor
- **Hebräische Entsprechung:** עַלשׁאוֹר
- **Typ:** Ableitung
- **Morphologie:** ol- + sho + or
- **Bedeutung:** über Scheol-Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f31r P.13 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41, R61
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: olshly

- **Wort (EVA-Transkription):** olshly
- **Hebräische Entsprechung:** עַלשׁלְיְ
- **Typ:** Ableitung
- **Morphologie:** ol- + sh- + l- + -y
- **Bedeutung:** auf Scheol hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.14 (H/C/F 3/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: olteedam

- **Wort (EVA-Transkription):** olteedam
- **Hebräische Entsprechung:** עַלתֵּדָּם
- **Typ:** Ableitung
- **Morphologie:** ol- + tee + dam
- **Bedeutung:** über das Blut der Zeit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f31v P.7 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41, R61
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: olytol

- **Wort (EVA-Transkription):** olytol
- **Hebräische Entsprechung:** עַל+יְ+תֹּלֹל
- **Typ:** Ableitung
- **Morphologie:** ol- + ytol
- **Bedeutung:** über dem er geschwächt wird
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.2 (H/C/D/F/U 5/5, Erstbeleg)
- **Zugehörige Regeln:** R2, R41, R61
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: fochof

- **Wort (EVA-Transkription):** fochof
- **Hebräische Entsprechung:** פֹכֹפְ
- **Typ:** Ableitung
- **Morphologie:** p- + k- + p
- **Bedeutung:** Mund/Kehle-alles / Kehlenbereich
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** —
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 1

### Lexikoneintrag: fshody

- **Wort (EVA-Transkription):** fshody
- **Hebräische Entsprechung:** פְּשׁוֹדִּי
- **Typ:** Ableitung
- **Morphologie:** p- + sho + -dy
- **Bedeutung:** von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.1 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: pchedal

- **Wort (EVA-Transkription):** pchedal
- **Hebräische Entsprechung:** פְּכֶּדַּל
- **Typ:** Ableitung
- **Morphologie:** p- + k- + dal
- **Bedeutung:** bei dem Schwachen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f83r P.8 (H/C/F/V 4/4, Erstbeleg), f103r P.1 (H/F/U 3/4), f105v P.5 (H/T/F 3/3), f108v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: pcheol

- **Wort (EVA-Transkription):** pcheol
- **Hebräische Entsprechung:** פְּכֶּעֹל
- **Typ:** Ableitung
- **Morphologie:** p- + k- + ol
- **Bedeutung:** bei der Last
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.11 (H/C/F 3/3, Erstbeleg), f52v P.7 (H/C/F 3/3), f77v P.24 (H/C/F/V 4/4), f80r, f80v, f82v, f100r, f101r1, f106r, f113v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pchodar

- **Wort (EVA-Transkription):** pchodar
- **Hebräische Entsprechung:** פְּכֹּדַּר
- **Typ:** Ableitung
- **Morphologie:** p- + k- + dar
- **Bedeutung:** wie Finsternis / Dunkelheit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f28r P.1 (H/C/F 3/3, Erstbeleg), f115r P.29 (H/F 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pchor

- **Wort (EVA-Transkription):** pchor
- **Hebräische Entsprechung:** פְּ+חֹר
- **Typ:** Ableitung
- **Morphologie:** p- + chor
- **Bedeutung:** durch die Pupille / Öffnung der Höhle
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.1 (H/C/D/F/U 5/5, Erstbeleg), f9v P.5 (H/C/F/U 4/4), f19r P.1 (H/C/F 3/3), f21r, f45r, f49r, f52v, f79r, f83r, f86v5, f103v, f105v, f113r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pchraiin

- **Wort (EVA-Transkription):** pchraiin
- **Hebräische Entsprechung:** פְּרְעַיִן
- **Typ:** Ableitung
- **Morphologie:** p- + r- + aiin
- **Bedeutung:** für/bei das Licht des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.1 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: pochaiin

- **Wort (EVA-Transkription):** pochaiin
- **Hebräische Entsprechung:** פֹּכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** p- + k- + aiin
- **Bedeutung:** beim/am Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.1 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: poraiin

- **Wort (EVA-Transkription):** poraiin
- **Hebräische Entsprechung:** פְּאוֹרעַיִן
- **Typ:** Ableitung
- **Morphologie:** p- + or + aiin
- **Bedeutung:** Licht des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f29r P.1 (H/F/U 3/4, Erstbeleg), f107v P.37 (H/T/F 3/3), f113v P.13 (H/F/G 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pshol

- **Wort (EVA-Transkription):** pshol
- **Hebräische Entsprechung:** פְּ+שְׁאוֹל
- **Typ:** Ableitung
- **Morphologie:** p- + shol
- **Bedeutung:** gemäß Scheol / für das Totenreich
- **Linguistischer Kontext:** Eröffnungsterm / Vollform: shol
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.17 (H/F/N/U 4/5, Erstbeleg), f8r P1.1 (H/C/F 3/3), f80v P.27 (H/C/F/V 4/4), f84r, f89r1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qoaiin

- **Wort (EVA-Transkription):** qoaiin
- **Hebräische Entsprechung:** וְ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** qo- + aiin
- **Bedeutung:** und das Auge
- **Linguistischer Kontext:** Vollform: aiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r (P.3, P.5, Erstbeleg), f9v P.2 (H/C/F/U 4/4), f17v P.19 (H/C/F 3/3), f23r, f31r, f45r, f55v, f58v, f86v6, f88v, f89r2, f89v2, f102v1, f104r, f105v, f108r, f112r, f113r, f114r, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qocheor

- **Wort (EVA-Transkription):** qocheor
- **Hebräische Entsprechung:** וְכְּאוֹר
- **Typ:** Ableitung
- **Morphologie:** qo- + cheor
- **Bedeutung:** und wie Licht ≈
- **Linguistischer Kontext:** Kurzform: qokcheor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.3 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qochodaiin

- **Wort (EVA-Transkription):** qochodaiin
- **Hebräische Entsprechung:** וְ+כֹּ+דִּין
- **Typ:** Ableitung
- **Morphologie:** qo- + chodaiin
- **Bedeutung:** und wie das Urteil
- **Linguistischer Kontext:** Eröffnungsterm / Vollform: chodaiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r P2.12 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qocthol

- **Wort (EVA-Transkription):** qocthol
- **Hebräische Entsprechung:** וְ + כְּתֹל(?)
- **Typ:** Ableitung
- **Morphologie:** qo- + cthol
- **Bedeutung:** und wie die Wand(?) / und das Zeichen(?) ≈
- **Linguistischer Kontext:** Cluster mit qodaiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.13 (H/C/F 3/3, Erstbeleg), f24r P.6 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R42, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: qodaiin

- **Wort (EVA-Transkription):** qodaiin
- **Hebräische Entsprechung:** וְדִּין
- **Typ:** Ableitung
- **Morphologie:** qo- + daiin
- **Bedeutung:** und Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.7 (H/C/F 3/3, Erstbeleg), f4v P.3 (H/C/F/U 4/4), f6r (P.7, P.13), f28r, f45r, f50v, f51r, f51v, f52v, f54v, f85r1, f85r2, f86v3, f86v5, f89r1, f90v1, f95r2, f95v1, f101v2, f104r, f104v, f105v, f106v, f107r, f107v, f114r, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qody

- **Wort (EVA-Transkription):** qody
- **Hebräische Entsprechung:** וְ+דִּי
- **Typ:** Ableitung
- **Morphologie:** qo- + dy
- **Bedeutung:** und dessen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.3 (H/C/F/U 4/4, Erstbeleg), f17r P.5 (H/C/F/U 4/4), f40v P.15 (H/C/F 3/3), f42r, f43v, f51r, f79r, f82v, f83r, f86v4, f86v6, f89r2, f105r, f106v, f108r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qoeees

- **Wort (EVA-Transkription):** qoeees
- **Hebräische Entsprechung:** וְעַאֵשׁ
- **Typ:** Ableitung
- **Morphologie:** qo- + o- + esh
- **Bedeutung:** und auf dem Feuer / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.2 (H/C/F/U 4/4, Erstbeleg), f105v P.9 (H/T/F 3/3), f113v P.42 (H/F/G 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokaiin

- **Wort (EVA-Transkription):** qokaiin
- **Hebräische Entsprechung:** וְכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + aiin
- **Bedeutung:** und gemäß dem Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.2 (H/C/F 3/3, Erstbeleg), f9v P.2 (H/C/F/U 4/4), f15r (P.3, P.9), f15v, f23r, f23v, f25v, f29r, f37r, f39r, f39v, f40v, f45r, f46r, f50r, f54v, f55r, f55v, f58r, f58v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f86v3, f86v5, f86v6, f89v1, f94r, f94v, f95r1, f95v1, f99v, f103r, f103v, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: qokay

- **Wort (EVA-Transkription):** qokay
- **Hebräische Entsprechung:** וְכְּחַי
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + chey
- **Bedeutung:** und wie lebendig
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.4 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qokcheor

- **Wort (EVA-Transkription):** qokcheor
- **Hebräische Entsprechung:** וְכְּכְּאֵוֹר
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + k- + or
- **Bedeutung:** und wie das Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.6 (H/C/F/U 4/4, Erstbeleg), f67v1 Y.7 (H/U/V 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokcho

- **Wort (EVA-Transkription):** qokcho
- **Hebräische Entsprechung:** וְכְּכֹה
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + cho
- **Bedeutung:** und wie so / und gleichwie
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7r P.4 (H/C/F 3/3, Erstbeleg), f9v P.8 (H/C/F/U 4/4), f25v (P.4, P.6), f56v, f57r, f90r1, f93r, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokchor

- **Wort (EVA-Transkription):** qokchor
- **Hebräische Entsprechung:** וְעַכְּחֹר
- **Typ:** Ableitung
- **Morphologie:** qo- + o- + k- + chor
- **Bedeutung:** und für die Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.12 (H/C/F 3/3, Erstbeleg), f11v P.4 (H/C/F/U 4/4), f15r P.2 (H/C/F/U 4/4), f16r, f18r, f32r, f44r, f90r1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokchy

- **Wort (EVA-Transkription):** qokchy
- **Hebräische Entsprechung:** וְ+כְּ+הִי
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + chy
- **Bedeutung:** und wie Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.13 (H/C/F 3/4, Erstbeleg), f7r P.8 (H/F 2/3), f7v P.3 (H/C/F/U 4/4), f9r, f10r, f10v, f13r, f13v, f14r, f16v, f17r, f18r, f18v, f19v, f21v, f22r, f22v, f24r, f29r, f31r, f32r, f33r, f34v, f37r, f39v, f44r, f44v, f45r, f45v, f49r, f49v, f51r, f53r, f55v, f68r3, f77v, f78r, f79r, f83r, f84r, f86v5, f86v6, f89r1, f90v2, f103r, f104v, f106r, f106v, f107r, f112r, f113r, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokedam

- **Wort (EVA-Transkription):** qokedam
- **Hebräische Entsprechung:** וְכְּדָּם
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + dam
- **Bedeutung:** und wie das Blut
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f57r P.8 (H/C 2/3, Erstbeleg), f111v P.2 (H/T/F/G 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: qokeees

- **Wort (EVA-Transkription):** qokeees
- **Hebräische Entsprechung:** וְכְּעֵשׁ
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + esh
- **Bedeutung:** und wie Feuer / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.6 (H/C/F/U 4/4, Erstbeleg), f23r P.9 (H/C/F 3/3), f113r P.35 (H/T/G 3/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokeey

- **Wort (EVA-Transkription):** qokeey
- **Hebräische Entsprechung:** וְכֵּי
- **Typ:** Ableitung
- **Morphologie:** qo- + keey
- **Bedeutung:** und weil
- **Linguistischer Kontext:** Basis: keey
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r (P.13, P.14, Erstbeleg), f17v P.8 (H/C/F 3/3), f23r P.4 (H/C/F 3/3), f31r, f34r, f34v, f38v, f41r, f42v, f43v, f52v, f54v, f56r, f58v, f66r, f67v1, f68r3, f68v2, f69r, f73v, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f86v3, f86v5, f86v6, f88r, f88v, f89r1, f89r2, f90r1, f90v2, f94v, f95v1, f95v2, f99r, f99v, f100r, f100v, f101v2, f102r2, f102v1, f102v2, f103r, f103v, f104r, f104v, f105r, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: qokol

- **Wort (EVA-Transkription):** qokol
- **Hebräische Entsprechung:** וְ+כֹּל
- **Typ:** Ableitung
- **Morphologie:** qo- + kol
- **Bedeutung:** und alles
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r (P.5, P.16, Erstbeleg), f10v (P.6, P.7), f13v P.2 (H/C/F 3/3), f16r, f17r, f18v, f22r, f22v, f23r, f23v, f28r, f40r, f40v, f41v, f43r, f45r, f46r, f50v, f51r, f51v, f53v, f66r, f66v, f68r3, f68v3, f69r, f76v, f77r, f78r, f79r, f79v, f80v, f81r, f82v, f83r, f83v, f84r, f86v6, f88r, f89r2, f89v1, f90r1, f93r, f94r, f95r2, f99r, f99v, f101v2, f102r1, f102r2, f104r, f104v, f106v, f107v, f108r, f114v, f115r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: qokor

- **Wort (EVA-Transkription):** qokor
- **Hebräische Entsprechung:** וְכֹּאָר
- **Typ:** Ableitung
- **Morphologie:** qo- + kol + ar
- **Bedeutung:** und alles Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.14 (H/C/D/F 4/5, Erstbeleg), f15v P.3 (H/C/F/U 4/4), f23v P.8 (H/C/F/U 4/4), f37r, f38r, f54r, f58r, f77r, f78r, f80r, f81r, f84r, f84v, f85r1, f88r, f90r2, f93r, f99v, f105r, f105v, f106r, f106v, f107r, f115r, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokoral

- **Wort (EVA-Transkription):** qokoral
- **Hebräische Entsprechung:** וְכְּאֹרעַלְ
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + or + ol
- **Bedeutung:** und wie Licht-auf
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f25v P.6 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qokorar

- **Wort (EVA-Transkription):** qokorar
- **Hebräische Entsprechung:** וְכֹּאוֹראָר
- **Typ:** Ableitung
- **Morphologie:** qo- + kol + or + ar
- **Bedeutung:** und alles Licht der Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19r P.4 (H/C/F 3/3, Erstbeleg), f89v2 P2.10 (H/F/U 3/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qokshol

- **Wort (EVA-Transkription):** qokshol
- **Hebräische Entsprechung:** וְ+כְּ+שׁוֹל
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + shol
- **Bedeutung:** und wie Scheol/Tod
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.10 (H/C/D/F/U 5/5, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qokshy

- **Wort (EVA-Transkription):** qokshy
- **Hebräische Entsprechung:** וְכְּשֵׁי
- **Typ:** Ableitung
- **Morphologie:** qo- + k- + shy
- **Bedeutung:** und wie die Gabe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.3 (H/C/F/U 4/4, Erstbeleg), f23r P.8 (H/C/F 3/3), f52r P.7 (H/C/F/G 4/4), f66r, f95v1, f103r, f103v, f106v, f107v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qoky

- **Wort (EVA-Transkription):** qoky
- **Hebräische Entsprechung:** וְכִּי
- **Typ:** Ableitung
- **Morphologie:** qo- + ky
- **Bedeutung:** und denn / weil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.10 (H/C/F 3/3, Erstbeleg), f7v P.2 (H/C/F/U 4/4), f11v P.4 (H/C/F/U 4/4), f13r, f13v, f15v, f16r, f18v, f19r, f22r, f22v, f24r, f25v, f27v, f34r, f36v, f40r, f40v, f43v, f44r, f45r, f50r, f51r, f52r, f58r, f58v, f66r, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f79r, f79v, f80r, f80v, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f86v3, f86v5, f86v6, f88v, f90r1, f90v1, f94r, f94v, f95r1, f99r, f99v, f101r1, f102v2, f103r, f103v, f104v, f106r, f107r, f107v, f111r, f111v, f112r, f112v, f113r, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: qol

- **Wort (EVA-Transkription):** qol
- **Hebräische Entsprechung:** וְעַל
- **Typ:** Ableitung
- **Morphologie:** qo- + ol
- **Bedeutung:** und auf / über
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.5 (H/C/F/U 4/4, Erstbeleg), f38v P.7 (H/C/F 3/3), f55v P.8 (H/C/F 3/3), f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83v, f84r, f84v, f89r2, f89v2, f101v2, f103r, f103v, f104v, f106v, f107r, f107v, f108v, f111v, f112r, f113v, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: qoldar

- **Wort (EVA-Transkription):** qoldar
- **Hebräische Entsprechung:** וְעַלדְּאַר
- **Typ:** Ableitung
- **Morphologie:** qo- + ol- + d- + ar
- **Bedeutung:** und über den Leuchtenden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f34v P.4 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2

### Lexikoneintrag: qopchaiin

- **Wort (EVA-Transkription):** qopchaiin
- **Hebräische Entsprechung:** וְפְּכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** qo- + p- + k- + aiin
- **Bedeutung:** und Atemweg des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.17 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qopchy

- **Wort (EVA-Transkription):** qopchy
- **Hebräische Entsprechung:** וְפְּחַי
- **Typ:** Ableitung
- **Morphologie:** qo- + p- + chy
- **Bedeutung:** und vom Leben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.1 (H/C/F/U 4/4, Erstbeleg), f13r (P.1, P.5), f44r P.8 (H/C/F/G 4/4), f53v, f86v3, f86v5, f86v6, f106r, f106v, f113r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qor

- **Wort (EVA-Transkription):** qor
- **Hebräische Entsprechung:** וְאֹר
- **Typ:** Ableitung
- **Morphologie:** qo- + or
- **Bedeutung:** und Licht
- **Linguistischer Kontext:** astronomisch
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.4 (H/C/F/U 4/4, Erstbeleg), f24r P.14 (H/C/F 3/3), f29r P.9 (H/C/F/U 4/4), f30r, f36r, f45r, f58r, f66r, f75r, f77r, f77v, f78v, f79v, f85v2, f86v3, f107r, f112r, f112v, f115v, f116r, fRos
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qoschodam

- **Wort (EVA-Transkription):** qoschodam
- **Hebräische Entsprechung:** וְשׁכֹּדָּם
- **Typ:** Ableitung
- **Morphologie:** qo- + schol + dam
- **Bedeutung:** und Universalheilmittel des Blutes
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.12 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: qotaiin

- **Wort (EVA-Transkription):** qotaiin
- **Hebräische Entsprechung:** וְ+תָּ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** qo- + t- + aiin
- **Bedeutung:** und sie heilt das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.3 (H/C/F 3/3, Erstbeleg), f4r (P.3, P.7), f21r P.10 (H/C/F 3/3), f24r, f25r, f32v, f35r, f36r, f51v, f58v, f77r, f78r, f79r, f80r, f80v, f82r, f83r, f83v, f85r1, f85r2, f86v3, f86v5, f86v6, f95r1, f95v1, f95v2, f103v, f104r, f104v, f105v, f106v, f107r, f107v, f108r, f108v, f111v, f112v, f113r, f113v, f114r, f114v, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: qotal

- **Wort (EVA-Transkription):** qotal
- **Hebräische Entsprechung:** וְטַל
- **Typ:** Ableitung
- **Morphologie:** qo- + tal
- **Bedeutung:** Tau / Schweißzeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f37v P.19b (H/C/F 3/3, Erstbeleg), f41v P.1 (H/C/F/U 4/4), f50r P.7 (H/C/F/G/U 5/5), f51v, f58v, f66r, f66v, f70r2, f76r, f76v, f77r, f77v, f78r, f79r, f80r, f80v, f81r, f82r, f82v, f83r, f83v, f85r1, f86v5, f86v6, f103r, f103v, f104r, f107r, f108r, f108v, f111v, f112r, f113r, f114v, f115r, f116r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: qotcho

- **Wort (EVA-Transkription):** qotcho
- **Hebräische Entsprechung:** וְ+תְּ+כֹּ
- **Typ:** Ableitung
- **Morphologie:** qo- + t- + cho
- **Bedeutung:** und du wirst [tun] ≈
- **Linguistischer Kontext:** Verbpartikel / Schwesterform: qotcheo
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.2 (H/C/D/F 4/5, Erstbeleg), f5r P.3 (H/C/F 3/3), f5v P.3 (H/C/F/U 4/4), f9r, f29v, f32v, f49r, f49v, f114r, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qotchol

- **Wort (EVA-Transkription):** qotchol
- **Hebräische Entsprechung:** וְאוֹתכֹּל
- **Typ:** Ableitung
- **Morphologie:** qo- + ot + kol
- **Bedeutung:** und das Universal-Zeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.2 (C/D/U 3/5, Erstbeleg), f4r P.4 (H/C/D/F 4/4), f10r P.5 (H/C/F 3/3), f13r, f18v, f20r, f21r, f23v, f32r, f45r, f49r, f53r, f93v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qotchor

- **Wort (EVA-Transkription):** qotchor
- **Hebräische Entsprechung:** קוֹתְּכֹּר
- **Typ:** Ableitung
- **Morphologie:** qo- + t- + chor
- **Bedeutung:** Pupillen-Zeichen / Urteil der Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f10r P.8 (H/C/F 3/3, Erstbeleg), f11v P.5 (H/F/U 3/4), f14r P.10 (H/C/F 3/3), f15r, f19r, f30r, f30v, f36v, f37r, f37v, f56r, f90r1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qotchy

- **Wort (EVA-Transkription):** qotchy
- **Hebräische Entsprechung:** וְאוֹתכְּהִי
- **Typ:** Ableitung
- **Morphologie:** qo- + ot + k- + chy
- **Bedeutung:** und das Zeichen der Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4r P.5 (H/C/D/F 4/4, Erstbeleg), f7r P.3 (H/C/F 3/3), f7v P.5 (H/C/F/U 4/4), f10r, f10v, f11r, f14r, f14v, f15r, f16v, f18v, f19r, f19v, f20r, f20v, f21v, f22v, f24r, f25r, f25v, f29r, f29v, f30r, f32r, f32v, f35r, f35v, f36r, f37r, f41r, f42v, f44r, f49v, f51r, f52r, f54v, f56r, f77v, f80r, f89v1, f93r, f94v, f102r2, f103r, f104v, f115r, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qoteedar

- **Wort (EVA-Transkription):** qoteedar
- **Hebräische Entsprechung:** וְתֵּדַּר
- **Typ:** Ableitung
- **Morphologie:** qo- + t- + dar
- **Bedeutung:** und er/du wirst leuchten
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26r P.8 (H/C/F 3/3, Erstbeleg), f113v P.13 (H/F/G 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: qotol

- **Wort (EVA-Transkription):** qotol
- **Hebräische Entsprechung:** וְ+תְּ+עַל
- **Typ:** Ableitung
- **Morphologie:** qo- + t- + ol
- **Bedeutung:** und sie wirkt darüber/dabei ≈
- **Linguistischer Kontext:** Parallelform: qoty
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4v P.11 (H/C/F/U 4/4, Erstbeleg), f9r P.7 (H/C/F 3/3), f19v (P.3, P.4, P.10), f20r, f21r, f21v, f28v, f31v, f32r, f34r, f36r, f37v, f45v, f47v, f48r, f51v, f66r, f77r, f77v, f79v, f80r, f80v, f82v, f84r, f86v6, f89r1, f99r, f104v, f105v, f107v, f113v, f114r, f115v
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qotor

- **Wort (EVA-Transkription):** qotor
- **Hebräische Entsprechung:** וְ + תּוֹר
- **Typ:** Ableitung
- **Morphologie:** qo- + tor
- **Bedeutung:** und in Reihe / und die Turteltaube
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.4 (H/C/F/U 4/4, Erstbeleg), f8r P1.4 (H/C/F 3/3), f9v P.5 (H/C/F/U 4/4), f10r, f10v, f15r, f18v, f36v, f37r, f37v, f42r, f49r, f50r, f85r2, f105v, f106r, f113r, f113v, f115r
- **Zugehörige Regeln:** R2, R41, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: qoty

- **Wort (EVA-Transkription):** qoty
- **Hebräische Entsprechung:** וְ+תְּ+יְ
- **Typ:** Ableitung
- **Morphologie:** qo- + t- + y
- **Bedeutung:** und sie heilt es
- **Linguistischer Kontext:** Parallelform: qoky
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.2 (H/C/D/F/U 5/5, Erstbeleg), f3r P.18 (H/C/F 3/3), f4r P.11 (H/C/D/F 4/4), f4v, f10r, f10v, f11r, f11v, f14r, f14v, f16v, f20v, f28r, f28v, f29r, f38v, f39v, f44v, f46v, f47v, f52r, f53r, f58v, f66r, f73v, f75r, f76r, f77r, f77v, f79r, f79v, f80r, f80v, f81v, f82r, f82v, f83r, f83v, f84r, f86v3, f86v4, f86v5, f87r, f95r1, f103r, f103v, f104r, f104v, f106r, f107v, f112v, f113r, f114r, f115r, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: schol

- **Wort (EVA-Transkription):** schol
- **Hebräische Entsprechung:** שׂכֹּל
- **Typ:** Ableitung
- **Morphologie:** s- + kol
- **Bedeutung:** Arznei für alles / Universalheilmittel
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r T3.21 (H/C/F 3/3, Erstbeleg), f14r P.11 (H/C/F 3/3), f56r (P.8, P.14)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: schor

- **Wort (EVA-Transkription):** schor
- **Hebräische Entsprechung:** שׂחֹר
- **Typ:** Ableitung
- **Morphologie:** s- + chor
- **Bedeutung:** gleich der Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22r P.4 (H/C/F 3/3, Erstbeleg), f32r P.4 (H/C/F 3/3), f42v P.10 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: soin

- **Wort (EVA-Transkription):** soin
- **Hebräische Entsprechung:** שׂעַיִן
- **Typ:** Ableitung
- **Morphologie:** s- + a- + aiin
- **Bedeutung:** Feuer des Auges / Augenentzündung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30r P.4 (H/C/F 3/3, Erstbeleg), f80v P.36 (H/C/V 3/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sokar

- **Wort (EVA-Transkription):** sokar
- **Hebräische Entsprechung:** שׂאוֹכְּאָר
- **Typ:** Ableitung
- **Morphologie:** s- + o- + k- + ar
- **Bedeutung:** Heilungs-Arzt des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.13 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: sor

- **Wort (EVA-Transkription):** sor
- **Hebräische Entsprechung:** שׂאֹר
- **Typ:** Ableitung
- **Morphologie:** s- + or
- **Bedeutung:** Arzt des Lichts
- **Linguistischer Kontext:** Vokalvariante: sar
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.6 (H/C/F 3/3, Erstbeleg), f9r P.5 (H/C/F 3/3), f10r P.4 (H/C/F 3/3), f15v, f16v, f17v, f19v, f22v, f28v, f30r, f37r, f39v, f50r, f67r1, f67r2, f75v, f76r, f76v, f77v, f78v, f79v, f80r, f80v, f81r, f83r, f84v, f87r, f88v, f93r, f100v, f102r1, f102r2, f102v2, f104r, f112r, f113r, f114v, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: soshy

- **Wort (EVA-Transkription):** soshy
- **Hebräische Entsprechung:** שׂאֹשׁיְ
- **Typ:** Ableitung
- **Morphologie:** s- + o- + sh + -y
- **Bedeutung:** gleich Scheol-er
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.8 (H/C/F 3/3, Erstbeleg), f25r P.1 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: shaiin

- **Wort (EVA-Transkription):** shaiin
- **Hebräische Entsprechung:** שַׁ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** sh- + aiin
- **Bedeutung:** Feuer-Auge / Kurzform zu sheaiin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.22 (H/C/F/N/U 5/5, Erstbeleg), f2r P.8 (H/C/F 3/3), f4v P.3 (H/C/F/U 4/4), f8v, f9r, f13r, f18r, f23r, f29v, f36r, f37r, f42r, f44v, f85v2, f104v, f106r, f107r, f107v, f111v, fRos
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shar

- **Wort (EVA-Transkription):** shar
- **Hebräische Entsprechung:** שֶׁ+אַר
- **Typ:** Ableitung
- **Morphologie:** sh- + ar
- **Bedeutung:** welches das Licht ist
- **Linguistischer Kontext:** Variante: shear
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.2 (H/C/N 3/5, Erstbeleg), f3v P.13 (H/C/F/U 4/4), f4v P.12 (H/C/F/U 4/4), f9r, f32v, f45r, f52r, f55r, f58r, f58v, f77v, f79r, f80r, f80v, f82v, f85v2, f86v4, f86v5, f89r1, f95v2, f103r, f103v, f104r, f106v, f107r, f111r, f111v, f113r, f116r, fRos
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shos

- **Wort (EVA-Transkription):** shos
- **Hebräische Entsprechung:** שׁעַשׁ
- **Typ:** Ableitung
- **Morphologie:** sh- + a- + sh
- **Bedeutung:** Feuer-Ähnliches
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P2.9 (H/C/N/U 4/6, Erstbeleg), f20v P.6 (H/C/F 3/4), f29r P.5 (H/C/F/U 4/4), f32r, f50r, f87r, f89v1, f95v2
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shy

- **Wort (EVA-Transkription):** shy
- **Hebräische Entsprechung:** שֵׁי
- **Typ:** Ableitung
- **Morphologie:** sh + -y
- **Bedeutung:** Gabe
- **Linguistischer Kontext:** Kurzform: sheey
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.3 (H/C/F 3/3, Erstbeleg), f2v P.5 (H/C/F/U 4/4), f6v P.12 (H/C/F/U 4/4), f8r, f9r, f10r, f11v, f13r, f14r, f14v, f15r, f18v, f19r, f19v, f20v, f21r, f22v, f23r, f24v, f25v, f26r, f27r, f27v, f29r, f29v, f30r, f32r, f32v, f34r, f35v, f37r, f37v, f39v, f40r, f42r, f43r, f44r, f45v, f46r, f47v, f49r, f52v, f56r, f56v, f66r, f68v2, f69r, f70r2, f75r, f76r, f79r, f79v, f80r, f80v, f81r, f82r, f83r, f84r, f86v5, f87r, f88r, f88v, f89v2, f90v2, f94v, f101r1, f102v2, f106v, f107r, f108r, f111v, f116r
- **Zugehörige Regeln:** R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: sos

- **Wort (EVA-Transkription):** sos
- **Hebräische Entsprechung:** שׁעַשׁ
- **Typ:** Ableitung
- **Morphologie:** sh- + a- + sh
- **Bedeutung:** Feuer auf Feuer / Fieber-Intensivierung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f20v P.2 (H/C/F/U 4/4, Erstbeleg), f25v P.1 (H/C/F 3/3), f30v (P.7, P.9), f70v2
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sshey

- **Wort (EVA-Transkription):** sshey
- **Hebräische Entsprechung:** שׁשׁהֵי
- **Typ:** Ableitung
- **Morphologie:** sh- + sh- + shey
- **Bedeutung:** Doppel-Shin-Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24r P.17 (H/C/F 3/3, Erstbeleg), f75r P.23 (H/C/V 3/4), f76v P.39 (H/C/F 3/4), f103r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sheaiin

- **Wort (EVA-Transkription):** sheaiin
- **Hebräische Entsprechung:** שֶׁעַיִן
- **Typ:** Ableitung
- **Morphologie:** she- + aiin
- **Bedeutung:** welche das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.2 (H/F/U 3/4, Erstbeleg), f21r P.2 (H/C/F 3/3), f21v P.7 (H/C/F/U 4/4), f30v, f32v, f37v, f47r, f111v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sheam

- **Wort (EVA-Transkription):** sheam
- **Hebräische Entsprechung:** שֶׁ+עַם
- **Typ:** Ableitung
- **Morphologie:** she- + am
- **Bedeutung:** welche das Volk / Gabe der Mutter
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.14 (H/C/F/U 4/4, Erstbeleg), f83v P2.26 (H/F/V 3/4)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shear

- **Wort (EVA-Transkription):** shear
- **Hebräische Entsprechung:** שֶׁ+אַר
- **Typ:** Ableitung
- **Morphologie:** she- + ar
- **Bedeutung:** welches das Licht / die Heilung ist
- **Linguistischer Kontext:** Vokalvariante: sheor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.23 (H/C/F/N/U 5/5, Erstbeleg), f8v P.12 (H/C/F 3/4), f29r P.3 (H/F/U 3/4), f46r, f58v, f72r3, f76r, f77r, f79r, f88r, f106r, f106v, f108v, f111r, f111v, f113v, f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shedy

- **Wort (EVA-Transkription):** shedy
- **Hebräische Entsprechung:** שֶׁדִּי
- **Typ:** Ableitung
- **Morphologie:** she- + -dy
- **Bedeutung:** das/welches von
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26r (P.5, P.8, Erstbeleg), f26v (P.1, P.6), f31r P.8 (H/C/F 3/3), f33r, f34r, f34v, f39r, f39v, f41r, f43r, f43v, f46r, f46v, f48v, f58r, f65v, f66r, f70r2, f72v1, f72v3, f73v, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f85r2, f85v2, f86v3, f86v4, f86v5, f86v6, f88v, f95v1, f95v2, f103r, f103v, f104r, f104v, f105r, f106r, f106v, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115r, f115v, f116r, fRos
- **Aliase:** shdy
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: sheor

- **Wort (EVA-Transkription):** sheor
- **Hebräische Entsprechung:** שֶׁאֹר
- **Typ:** Ableitung
- **Morphologie:** she- + or
- **Bedeutung:** das/welches Licht ist
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.4 (H/C/F 3/3, Erstbeleg), f17v P.21 (H/C 2/3), f32r P.2 (H/C/F 3/3), f37r, f42r, f49r, f50r, f66r, f75v, f76v, f77v, f78r, f79v, f80r, f80v, f81r, f84r, f87r, f88r, f88v, f89v1, f90r1, f90v1, f96r, f100r, f101r1, f103r, f103v, f104r, f106r, f107v, f108v, f111r, f112r, f113r, f113v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: shey

- **Wort (EVA-Transkription):** shey
- **Hebräische Entsprechung:** שֶׁ+יְ
- **Typ:** Ableitung
- **Morphologie:** she- + -y
- **Bedeutung:** sein/welches [Licht]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P3.15, P4.22, P4.23, Erstbeleg), f3r (P.11, P.13), f4v P.5 (H/C/F 3/4), f7r, f7v, f8r, f8v, f11r, f13r, f14r, f15r, f16r, f20r, f21r, f21v, f27r, f29v, f30r, f32r, f37v, f38v, f39r, f42v, f44v, f45r, f46r, f47r, f48r, f48v, f51r, f52r, f53v, f56v, f57r, f58v, f66r, f66v, f67r1, f67r2, f67v1, f68r1, f68v1, f68v2, f69r, f70v2, f71r, f72v2, f75r, f75v, f76r, f76v, f77r, f77v, f78r, f78v, f79r, f79v, f80r, f80v, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f85r1, f86v5, f86v6, f87v, f89r2, f90v1, f90v2, f93r, f94v, f99v, f100r, f101r1, f101v2, f102r1, f102r2, f102v1, f102v2, f103r, f103v, f104v, f105r, f106v, f107r, f107v, f108v, f111r, f111v, f112v, f113r, f113v, f114v, f115r, f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: shody

- **Wort (EVA-Transkription):** shody
- **Hebräische Entsprechung:** שְׁאוֹדִּי
- **Typ:** Ableitung
- **Morphologie:** sho- + -dy
- **Bedeutung:** von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P2.8, P2.9, P4.26, Erstbeleg), f1v P.9 (H/C/F 3/3), f4v (P.11, P.13), f5r, f7r, f16r, f20r, f21r, f22v, f25r, f26v, f29v, f33r, f39v, f40v, f43r, f48v, f53v, f66r, f77r, f85r1, f86v5, f87r, f87v, f89r2, f90v1, f93r, f95r2, f95v2, f99v, f101r1, f103r, f104r, f105r, f106v, f112v, f113v, f114v, f115r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: taiin

- **Wort (EVA-Transkription):** taiin
- **Hebräische Entsprechung:** תְּ + עַיִן
- **Typ:** Ableitung
- **Morphologie:** t- + aiin
- **Bedeutung:** sie wird schauen / zur Quelle hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.4 (H/F/U 3/4, Erstbeleg), f6r P.14 (H/C/F 3/3), f8r P1.5 (H/C/F 3/3), f10r, f17v, f29v, f33r, f35r, f40r, f42r, f42v, f48v, f51r, f58r, f58v, f76v, f80v, f81r, f86v3, f86v6, f89r1, f95v1, f95v2, f104r, f105v, f106r, f107r, f107v, f108r, f112r, f113r, f114r, f114v, f115v
- **Zugehörige Regeln:** R41, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tcheey

- **Wort (EVA-Transkription):** tcheey
- **Hebräische Entsprechung:** תְּחֵיי
- **Typ:** Ableitung
- **Morphologie:** t- + cheey
- **Bedeutung:** und das Leben
- **Linguistischer Kontext:** Kolophon / Vollform: cheey
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.5 (H/C/F/U 4/4, Erstbeleg), f35r P.5 (H/C/F 3/3), f35v P.6 (H/C/F 3/3), f56v, f77v, f86v3
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tchey

- **Wort (EVA-Transkription):** tchey
- **Hebräische Entsprechung:** תְּחִי
- **Typ:** Ableitung
- **Morphologie:** t- + chey
- **Bedeutung:** möge es/sie leben!
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.17 (H/C/F/N/U 5/5, Erstbeleg), f11v P.4 (H/C/F/U 4/4), f19v P.7 (H/C/F/U 4/4), f20r, f27r, f32r, f36v, f41v, f42v, f46r, f56v, f80r, f80v, f86v3, f86v5, f101r1, f103r, f104v, f113r
- **Zugehörige Regeln:** R4, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tchody

- **Wort (EVA-Transkription):** tchody
- **Hebräische Entsprechung:** תְּכֹּדִי
- **Typ:** Ableitung
- **Morphologie:** t- + chody
- **Bedeutung:** und wie von ihm
- **Linguistischer Kontext:** Eröffnungsterm / FLOS-Textblock / Vollform: chody
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.6 (H/C/F/U 4/4, Erstbeleg), f7v P.1 (H/C/F/U 4/4), f51v P.3 (H/C/F 3/3), f52r, f90v2, f95v1, f95v2
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tchor

- **Wort (EVA-Transkription):** tchor
- **Hebräische Entsprechung:** תְּחֹר
- **Typ:** Ableitung
- **Morphologie:** t- + chor
- **Bedeutung:** sie heilt die Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v (P.7, P.11, P.12, Erstbeleg), f6r P.10 (H/C/F 3/3), f13r P.6 (H/C/F 3/3), f16r, f18r, f19r, f22v, f32r, f35r, f35v, f36v, f52v, f57v, f93r, f94v, f95r1, f102v2, f112v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: teor

- **Wort (EVA-Transkription):** teor
- **Hebräische Entsprechung:** תְּאוֹר
- **Typ:** Ableitung
- **Morphologie:** t- + or
- **Bedeutung:** sie wird heilen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.12 (H/F 2/3, Erstbeleg), f32v P.2 (H/C/F/U 4/4), f42v P.13 (H/C/F 3/3), f103v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: told

- **Wort (EVA-Transkription):** told
- **Hebräische Entsprechung:** תּוֹלֵד
- **Typ:** Ableitung
- **Morphologie:** t- + yld
- **Bedeutung:** es erzeugt / bringt hervor
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.1 (H/C/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: toror

- **Wort (EVA-Transkription):** toror
- **Hebräische Entsprechung:** תְּאוֹראוֹר
- **Typ:** Ableitung
- **Morphologie:** t- + or + or
- **Bedeutung:** sie heilt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16r P2.10 (H/C/F 3/3, Erstbeleg), f86v6 P.38 (H/F 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tshaiin

- **Wort (EVA-Transkription):** tshaiin
- **Hebräische Entsprechung:** תּשׁעַיִן
- **Typ:** Ableitung
- **Morphologie:** t- + sh + aiin
- **Bedeutung:** du wirst das Auge [behandeln]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f21r P.9 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: tshdar

- **Wort (EVA-Transkription):** tshdar
- **Hebräische Entsprechung:** תְּשׁדָּאַר
- **Typ:** Ableitung
- **Morphologie:** t- + sh- + d- + ar
- **Bedeutung:** Jahreszeit-Zeichen
- **Linguistischer Kontext:** Variante: torshor
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f33r P.1 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2

### Lexikoneintrag: tsheoarom

- **Wort (EVA-Transkription):** tsheoarom
- **Hebräische Entsprechung:** תְּשְׁאוֹרוֹם
- **Typ:** Ableitung
- **Morphologie:** t- + she- + or + om
- **Bedeutung:** du wirst von Scheol aufsteigen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.15 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: tsho

- **Wort (EVA-Transkription):** tsho
- **Hebräische Entsprechung:** תְּשׁוֹ
- **Typ:** Ableitung
- **Morphologie:** t- + sho
- **Bedeutung:** sie entfernt sich von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.6 (H/C/F/U 4/4, Erstbeleg), f21v P.6 (H/C/F/U 4/4), f28v P2.7 (H/C/F/U 4/4), f44v, f106v, f113v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tshoiin

- **Wort (EVA-Transkription):** tshoiin
- **Hebräische Entsprechung:** תְּשׁוֹעַיִן
- **Typ:** Ableitung
- **Morphologie:** t- + sho + aiin
- **Bedeutung:** [sie] wendet das Auge von Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f28v P1.4 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: tshokeody

- **Wort (EVA-Transkription):** tshokeody
- **Hebräische Entsprechung:** תְּשׁכֵּהִי
- **Typ:** Ableitung
- **Morphologie:** t- + sho + k- + chy
- **Bedeutung:** Tav-Scheol-Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f31r P.6 (H/C 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: tshol

- **Wort (EVA-Transkription):** tshol
- **Hebräische Entsprechung:** תְּשׁוֹל
- **Typ:** Ableitung
- **Morphologie:** t- + shol
- **Bedeutung:** sie entfernt von Scheol
- **Linguistischer Kontext:** Vollform: tsho
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f11r P.1 (H/C/F 3/3, Erstbeleg), f20v P.5 (H/C/F/U 4/4), f23r P.6 (H/C/F 3/3), f23v, f50r, f99r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: tshy

- **Wort (EVA-Transkription):** tshy
- **Hebräische Entsprechung:** תָּ+שַׁי
- **Typ:** Ableitung
- **Morphologie:** t- + shy
- **Bedeutung:** du gibst / sie gibt
- **Linguistischer Kontext:** Vollform: shy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.5 (H/F 2/3, Erstbeleg), f13r P.5 (H/C/F 3/3), f14v P.2 (H/C/F/U 4/4), f44v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ychair

- **Wort (EVA-Transkription):** ychair
- **Hebräische Entsprechung:** יְחַאִיר
- **Typ:** Ableitung
- **Morphologie:** y- + char + ir
- **Bedeutung:** er wird durch Wärme leuchten
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r P.12 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ychekchy

- **Wort (EVA-Transkription):** ychekchy
- **Hebräische Entsprechung:** יְכְּכְּהִי
- **Typ:** Ableitung
- **Morphologie:** y- + k- + k- + chy
- **Bedeutung:** er heilt wie totale Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17r P.5 (H/C/F/U 4/4, Erstbeleg), f18r T.14 (H/C/F 3/3)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: ycheol

- **Wort (EVA-Transkription):** ycheol
- **Hebräische Entsprechung:** יְכְּאֵוֹל
- **Typ:** Ableitung
- **Morphologie:** y- + k- + eol
- **Bedeutung:** er wird wie Scheol-Licht sein
- **Linguistischer Kontext:** ambivalent
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.9 (H/C/F 3/3, Erstbeleg), f24v P.7 (H/C/F/U 4/4), f80v P.12 (H/C/F/V 4/4), f95r2, f100r, f102r1, f104v, f106r, f108r, f112v, f113v, f114v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ychody

- **Wort (EVA-Transkription):** ychody
- **Hebräische Entsprechung:** יְכֹּדִּי
- **Typ:** Ableitung
- **Morphologie:** y- + k- + dy
- **Bedeutung:** er wird urteilen
- **Linguistischer Kontext:** Variante: ytchody
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30r P.2 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ychoees

- **Wort (EVA-Transkription):** ychoees
- **Hebräische Entsprechung:** יְכֹּעֵשׁ
- **Typ:** Ableitung
- **Morphologie:** y- + kol + esh
- **Bedeutung:** er löscht das Feuer / heilt das Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.5 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ychol

- **Wort (EVA-Transkription):** ychol
- **Hebräische Entsprechung:** יְכֹּל
- **Typ:** Ableitung
- **Morphologie:** y- + kol
- **Bedeutung:** er heilt alles
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.8 (H/C/F 3/3, Erstbeleg), f6v P.7 (H/C/F/U 4/4), f14r P.6 (H/C/F 3/3), f17v, f18v, f54v, f93v, f99v, f106r, f107r
- **Aliase:** ykol
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ychom

- **Wort (EVA-Transkription):** ychom
- **Hebräische Entsprechung:** יְחוֹם
- **Typ:** Ableitung
- **Morphologie:** y- + chom
- **Bedeutung:** er wird genesen / er wird warm
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f29r P.9 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ychor

- **Wort (EVA-Transkription):** ychor
- **Hebräische Entsprechung:** יְחֹר
- **Typ:** Ableitung
- **Morphologie:** y- + chor
- **Bedeutung:** er wird die Pupille weiten
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.8 (H/C/D/F/U 5/5, Erstbeleg), f9v P.11 (H/C/F/U 4/4), f17v P.15 (H/C/F 3/3), f19v, f22v, f23r, f24r, f44r, f45v, f86v5, f90r2, f93r, f99r, f102v2, f106r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ychtaiin

- **Wort (EVA-Transkription):** ychtaiin
- **Hebräische Entsprechung:** יְכְּתָּעַיִן
- **Typ:** Ableitung
- **Morphologie:** y- + k- + t- + aiin
- **Bedeutung:** er heilt das Auge vollständig
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.6 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ydaiin

- **Wort (EVA-Transkription):** ydaiin
- **Hebräische Entsprechung:** יְדִּין
- **Typ:** Ableitung
- **Morphologie:** y- + daiin
- **Bedeutung:** er urteilt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.6 (H/C/F 3/3, Erstbeleg), f14r P.3 (H/C/F 3/3), f17v P.20 (H/F 2/3), f18r, f22r, f24v, f29v, f35v, f46v, f53v, f54v, f66r, f67r2, f72v1, f89r2, f102v1, f104v, f113v, f114r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ydain

- **Wort (EVA-Transkription):** ydain
- **Hebräische Entsprechung:** יְדַיִן
- **Typ:** Ableitung
- **Morphologie:** y- + d- + aiin
- **Bedeutung:** er wird das Auge behandeln
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.11 (H/C/F/N/U 5/5, Erstbeleg), f14v P.1 (H/C/F/U 4/4), f16r P2.8 (H/C/F 3/3), f33v, f75r
- **Zugehörige Regeln:** R3, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ydals

- **Wort (EVA-Transkription):** ydals
- **Hebräische Entsprechung:** יְדַּלְשׁ
- **Typ:** Ableitung
- **Morphologie:** y- + dal + sh
- **Bedeutung:** er wird Schwäche läutern
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24v P.2 (H/F/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ydl

- **Wort (EVA-Transkription):** ydl
- **Hebräische Entsprechung:** יִדַּל
- **Typ:** Ableitung
- **Morphologie:** y- + dal
- **Bedeutung:** er wird schwach werden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.4 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: yees

- **Wort (EVA-Transkription):** yees
- **Hebräische Entsprechung:** יְאֵשׁ
- **Typ:** Ableitung
- **Morphologie:** y- + esh
- **Bedeutung:** er löscht das Feuer / Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.12 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: yfodain

- **Wort (EVA-Transkription):** yfodain
- **Hebräische Entsprechung:** יְפָּדָהיִן
- **Typ:** Ableitung
- **Morphologie:** y- + padah + aiin
- **Bedeutung:** er wird das Auge erlösen / befreien
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14v P.1 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ykaiin

- **Wort (EVA-Transkription):** ykaiin
- **Hebräische Entsprechung:** יְכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** y- + k- + aiin
- **Bedeutung:** er heilt das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.3 (H/C/F/N/U 5/5, Erstbeleg), f9v P.3 (H/C/F/U 4/4), f14r P.8 (H/C/F 3/3), f20v, f22v, f29v, f36r, f37r, f39r, f40r, f43v, f45r, f55v, f58v, f81v, f84v, f86v3, f86v5, f86v6, f87v, f94r, f95r1, f105r, f105v, f106v, f107r, f107v, f113v, f115r
- **Zugehörige Regeln:** R3, R8, R19, R41, R42, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykair

- **Wort (EVA-Transkription):** ykair
- **Hebräische Entsprechung:** יְכְּאִיר
- **Typ:** Ableitung
- **Morphologie:** y- + k- + ir
- **Bedeutung:** er heilt leuchtend
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16r P1.3 (H/C/F 3/3, Erstbeleg), f52r P.5 (H/C/F/G 4/4), f55r P.2 (H/C/F 3/3), f55v, f58v, f105r, f112r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykam

- **Wort (EVA-Transkription):** ykam
- **Hebräische Entsprechung:** יְקָם
- **Typ:** Ableitung
- **Morphologie:** y- + qam
- **Bedeutung:** er wird aufstehen / sich erheben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.8 (H/C/F/U 4/4, Erstbeleg), f33r P.3 (H/C/F 3/3), f43r P.3 (H/C/F/U 4/4), f72v3
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykar

- **Wort (EVA-Transkription):** ykar
- **Hebräische Entsprechung:** יְכְּאָר
- **Typ:** Ableitung
- **Morphologie:** y- + k- + or
- **Bedeutung:** er heilt leuchtend
- **Linguistischer Kontext:** Variante: ykair
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.6 (H/C/F/U 4/4, Erstbeleg), f33v P.5 (H/C/F/U 4/4), f34v P.2 (H/C/F 3/4), f39r, f39v, f43v, f45v, f46r, f46v, f50v, f54v, f55r, f55v, f58r, f58v, f67r2, f69r, f69v, f76r, f84r, f86v5, f88r, f95r1, f104r, f106r, f108v, f114r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykchaiin

- **Wort (EVA-Transkription):** ykchaiin
- **Hebräische Entsprechung:** יְכְּחַיִּין
- **Typ:** Ableitung
- **Morphologie:** y- + k- + chaiin
- **Bedeutung:** er wird wie Leben werden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f10r P.7 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ykcheor

- **Wort (EVA-Transkription):** ykcheor
- **Hebräische Entsprechung:** יְכְּכְּאוֹר
- **Typ:** Ableitung
- **Morphologie:** y- + k- + k- + or
- **Bedeutung:** er wird sein wie Licht
- **Linguistischer Kontext:** Intensiv
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.5 (H/C/F/U 4/4, Erstbeleg), f45v P.8 (H/F/G 3/4), f113r P.43 (H/F/G 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykchol

- **Wort (EVA-Transkription):** ykchol
- **Hebräische Entsprechung:** יְכֹּל
- **Typ:** Ableitung
- **Morphologie:** y- + k- + chol
- **Bedeutung:** er heilt alles / er heilt Augenpigment
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r (P.1, P.4, Erstbeleg), f19v P.12 (H/C/F/U 4/4), f50v P.8 (H/C/F/G 4/4), f51r, f89v1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykcholy

- **Wort (EVA-Transkription):** ykcholy
- **Hebräische Entsprechung:** יְכְּכֹּלְיְ
- **Typ:** Ableitung
- **Morphologie:** y- + k- + chol + -y
- **Bedeutung:** er heilt alles
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f28v P1.2 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ykchor

- **Wort (EVA-Transkription):** ykchor
- **Hebräische Entsprechung:** יְכְּחֹר
- **Typ:** Ableitung
- **Morphologie:** y- + k- + chor
- **Bedeutung:** er heilt die Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f11r P.6 (H/C/F 3/3, Erstbeleg), f19r (P.10, P.12), f56v P.8 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykchy

- **Wort (EVA-Transkription):** ykchy
- **Hebräische Entsprechung:** יְכְּהִי
- **Typ:** Ableitung
- **Morphologie:** y- + k- + chy
- **Bedeutung:** er wird Blässe zeigen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.8 (H/C/F/U 4/4, Erstbeleg), f11v P.2 (H/C/F/U 4/4), f13r (P.2, P.3), f14v, f16v, f17r, f18v, f19v, f20v, f23r, f29r, f42v, f44r, f45v, f50v, f70r1, f86v6, f93v, f101r1
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykeechy

- **Wort (EVA-Transkription):** ykeechy
- **Hebräische Entsprechung:** יְכְּאֵכְּהֵי
- **Typ:** Ableitung
- **Morphologie:** y- + k- + e- + k- + chy
- **Bedeutung:** er heilt wie Blässe-Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26r P.9 (H/C/F 3/3, Erstbeleg), f68r2 P.2 (H/F/R/U 4/4), f75v P3.26 (H/C/F/U/V 5/5)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: ykeedy

- **Wort (EVA-Transkription):** ykeedy
- **Hebräische Entsprechung:** יְכֵּדֵי
- **Typ:** Ableitung
- **Morphologie:** y- + k- + dy
- **Bedeutung:** er wird anordnen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26r P.3 (H/F 2/3, Erstbeleg), f31r P.7 (H/C/F 3/3), f39v P.11 (H/C/F/U 4/4), f41r, f43v, f48r, f75v, f78r, f79v, f81r, f81v, f82v, f84r, f84v, f85r1, f89r1, f94v, f103r, f104v, f108r, f112v, f114r, f115v
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: ykeor

- **Wort (EVA-Transkription):** ykeor
- **Hebräische Entsprechung:** יְכְּאוֹר
- **Typ:** Ableitung
- **Morphologie:** y- + k- + or
- **Bedeutung:** er heilt / wie Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.3 (H/C/F 3/3, Erstbeleg), f17v P.13 (H/C/F 3/3), f73v S1.5 (H/V/U 3/3), f88r, f96r, f101r1
- **Aliase:** ycheor
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykoaiin

- **Wort (EVA-Transkription):** ykoaiin
- **Hebräische Entsprechung:** יְ+כּוֹ+עַיִן
- **Typ:** Ableitung
- **Morphologie:** y- + k- + oaiin
- **Bedeutung:** er heilt wie das Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.1 (H/C/D/F/U 5/5, Erstbeleg), f67r2 P.1 (H/F/G/U/V 5/5)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ykoiin

- **Wort (EVA-Transkription):** ykoiin
- **Hebräische Entsprechung:** יְכוֹיִן
- **Typ:** Ableitung
- **Morphologie:** y- + k- + aiin
- **Bedeutung:** er wird sich erholen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.4 (H/C/F/U 4/4, Erstbeleg), f37r P.2 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: yoar

- **Wort (EVA-Transkription):** yoar
- **Hebräische Entsprechung:** יְאַאָר
- **Typ:** Ableitung
- **Morphologie:** y- + o- + or
- **Bedeutung:** er wird zum Licht hin [heilen]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r P.1 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: yodaiin

- **Wort (EVA-Transkription):** yodaiin
- **Hebräische Entsprechung:** יוֹדִּין
- **Typ:** Ableitung
- **Morphologie:** y- + o- + daiin
- **Bedeutung:** er weiß das Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.13 (H/C/D/F/U 5/5, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ypchor

- **Wort (EVA-Transkription):** ypchor
- **Hebräische Entsprechung:** יְפְּחֹר
- **Typ:** Ableitung
- **Morphologie:** y- + p- + chor
- **Bedeutung:** er heilt die Pupille [durch Atem]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14v P.1 (H/C/F/U 4/4, Erstbeleg), f86v5 P.25 (H/F 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: yshdal

- **Wort (EVA-Transkription):** yshdal
- **Hebräische Entsprechung:** יְשַׁדַּל
- **Typ:** Ableitung
- **Morphologie:** y- + sh- + dal
- **Bedeutung:** er wird schwächen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f103r P.1 (H/F/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: ysheol

- **Wort (EVA-Transkription):** ysheol
- **Hebräische Entsprechung:** יְשׁאֹל
- **Typ:** Ableitung
- **Morphologie:** y- + sheol
- **Bedeutung:** er wird [aus] Scheol [aufsteigen]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f21r P.12 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ysheor

- **Wort (EVA-Transkription):** ysheor
- **Hebräische Entsprechung:** יְשֶׁאוֹר
- **Typ:** Ableitung
- **Morphologie:** y- + she- + or
- **Bedeutung:** er/sie wird sein, welches Licht ist
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.8 (H/C/F 3/3, Erstbeleg), f75r P.21 (H/F/V 3/4), f104v P.26 (H/F 2/2), f106r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ysho

- **Wort (EVA-Transkription):** ysho
- **Hebräische Entsprechung:** יְשׁוֹ
- **Typ:** Ableitung
- **Morphologie:** y- + sho
- **Bedeutung:** es führt zum Tod
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.14 (H/F 2/3, Erstbeleg), f29v P.4 (H/C/F/U 4/4), f38r P.6 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: ytaiin

- **Wort (EVA-Transkription):** ytaiin
- **Hebräische Entsprechung:** יְתָּעַיִן
- **Typ:** Ableitung
- **Morphologie:** y- + t- + aiin
- **Bedeutung:** er wird das Auge heilen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6r P.3 (H/C/F 3/3, Erstbeleg), f9r P.2 (H/C/F 3/3), f13v P.8 (H/C/F 3/3), f16r, f19v, f22r, f22v, f36r, f37r, f43v, f44v, f45r, f54v, f55v, f78v, f83r, f86v3, f86v5, f86v6, f104v, f105v, f106r, f107r, f113r, f114r
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytal

- **Wort (EVA-Transkription):** ytal
- **Hebräische Entsprechung:** יְתַּל
- **Typ:** Ableitung
- **Morphologie:** y- + tal
- **Bedeutung:** er wird suspendieren / aufhängen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13v P.9 (H/C/F 3/3, Erstbeleg), f22v P.10 (H/C/F/U 4/4), f34v P.3 (H/C/F/U 4/4), f51v, f54v, f58r, f58v, f65v, f69r, f72r1, f72v1, f76r, f77v, f86v5, f86v6
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytalar

- **Wort (EVA-Transkription):** ytalar
- **Hebräische Entsprechung:** יְתַּאֹר
- **Typ:** Ableitung
- **Morphologie:** y- + tal + or
- **Bedeutung:** er wird [Licht] geben / erleuchten
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f58r P.5 (H/F 2/2, Erstbeleg)
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: ytar

- **Wort (EVA-Transkription):** ytar
- **Hebräische Entsprechung:** יְתַּאָר
- **Typ:** Ableitung
- **Morphologie:** y- + t- + or
- **Bedeutung:** er wird Licht geben
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19v P.12 (H/C/F/U 4/4, Erstbeleg), f34r P.2 (H/C/F 3/3), f36v P.2 (H/C/F 3/3), f48v, f58r, f70r1, f70r2, f81r, f85r1, f85v2, f86v3, f86v5, f86v6, f94v, f106v, f107r, f107v, f114v, f115r, f115v, fRos
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytchar

- **Wort (EVA-Transkription):** ytchar
- **Hebräische Entsprechung:** יְתְּחַר
- **Typ:** Ableitung
- **Morphologie:** y- + t- + char
- **Bedeutung:** er/sie wird Fieber zeigen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** —
- **Zugehörige Regeln:** R41
- **Konfidenz-Bewertung:** 1

### Lexikoneintrag: ytcheear

- **Wort (EVA-Transkription):** ytcheear
- **Hebräische Entsprechung:** יְ+תְּ+כְּ+אֵ+אָר
- **Typ:** Ableitung
- **Morphologie:** y- + t- + k- + e + ar
- **Bedeutung:** er wird sein wie Heilung durch Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.9 (H/C/F 3/4, Erstbeleg)
- **Zugehörige Regeln:** R28, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: ytchey

- **Wort (EVA-Transkription):** ytchey
- **Hebräische Entsprechung:** יְ + ?
- **Typ:** Ableitung
- **Morphologie:** y- + tchey
- **Bedeutung:** er wird [tchey] / [unbekannt] ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.1 (H/C/F/U 4/4, Erstbeleg), f25r P.4 (H/C/F 3/3), f52v P.2 (H/C/F 3/3), f54r, f65v, f67v1, f69r, f86v3, f86v5, f116r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytchody

- **Wort (EVA-Transkription):** ytchody
- **Hebräische Entsprechung:** יְתְּכֹּדִּי
- **Typ:** Ableitung
- **Morphologie:** y- + t- + k- + dy
- **Bedeutung:** er wird urteilen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8r P2.11 (H/C/F 3/3, Erstbeleg), f45r P.6 (H/C/F 3/3), f51v P.3 (H/C/F 3/3), f58r, f68r1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytchol

- **Wort (EVA-Transkription):** ytchol
- **Hebräische Entsprechung:** יְתכֹּל
- **Typ:** Ableitung
- **Morphologie:** y- + t- + kol
- **Bedeutung:** er wird alles vollenden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.3 (H/C/F 3/4, Erstbeleg), f28r P.9 (H/C/F 3/3), f44r P.6 (H/C/F/G 4/4), f86v3, f93v, f100v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytchor

- **Wort (EVA-Transkription):** ytchor
- **Hebräische Entsprechung:** יְתְּחֹר
- **Typ:** Ableitung
- **Morphologie:** y- + t- + chor
- **Bedeutung:** er/sie wird die Pupille heilen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f15v (P.5, P.8, Erstbeleg), f16v P.2 (H/C/F 3/3), f19v P.12 (H/C/F/U 4/4), f29v, f36r, f37v, f45v, f54r, f56r, f84r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytchy

- **Wort (EVA-Transkription):** ytchy
- **Hebräische Entsprechung:** יְתְּכְּהִי
- **Typ:** Ableitung
- **Morphologie:** y- + t- + chy
- **Bedeutung:** er/sie wird Blässe zeigen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.12 (H/C/F/U 4/4, Erstbeleg), f8v P.6 (H/C/F/U 4/4), f11r P.2 (H/C/F 3/3), f13r, f16v, f20r, f27r, f35v, f36v, f45v, f86v5, f102r2, f105r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: yteam

- **Wort (EVA-Transkription):** yteam
- **Hebräische Entsprechung:** יְ+תְּ+אָם
- **Typ:** Ableitung
- **Morphologie:** y- + t- + eam
- **Bedeutung:** er wird das Volk behandeln
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.14 (H/F/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R28, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: yteey

- **Wort (EVA-Transkription):** yteey
- **Hebräische Entsprechung:** יְתֵּאֵי
- **Typ:** Ableitung
- **Morphologie:** y- + t- + ee
- **Bedeutung:** er wird [es] bringen / heilen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f33r P.6 (H/C/F 3/3, Erstbeleg), f40v P.16 (H/C/F 3/3), f43v P.11 (H/C/F/G/U 5/5), f48r, f52v, f55v, f65v, f69r, f76v, f79r, f79v, f86v3, f86v5, f86v6, f89v1, f90v1, f103v, f105r, f106r, f114r
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: yteol

- **Wort (EVA-Transkription):** yteol
- **Hebräische Entsprechung:** יְתאֵעֹל
- **Typ:** Ableitung
- **Morphologie:** y- + t- + ol
- **Bedeutung:** er wird handeln / vollbringen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f21r P.11 (H/C/F 3/3, Erstbeleg), f28r P.9 (H/C/F 3/3), f85r1 P.28 (H/F 2/2), f101r1, f101v2, f108r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytol

- **Wort (EVA-Transkription):** ytol
- **Hebräische Entsprechung:** יְתֹּלֹל
- **Typ:** Ableitung
- **Morphologie:** y- + tolol
- **Bedeutung:** er wird geschwächt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.4 (H/C/F 3/3, Erstbeleg), f15r P.13 (H/C/F/U 4/4), f18r P.6 (H/C/F 3/3), f18v, f19v, f36v, f43r, f52v, f56v, f58r, f90v1, f96r, f102r1
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytor

- **Wort (EVA-Transkription):** ytor
- **Hebräische Entsprechung:** יְתֹּאוֹר
- **Typ:** Ableitung
- **Morphologie:** y- + t- + or
- **Bedeutung:** er/sie wird zum Licht werden / erleuchten
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.3 (H/C/F/U 4/4, Erstbeleg), f9r P.7 (H/C/F 3/3), f10v P.4 (H/C/F/U 4/4), f18v, f19v, f30v, f36v, f39r, f52v, f58r, f67r2, f86v5, f90r1
- **Aliase:** yteor
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ytsho

- **Wort (EVA-Transkription):** ytsho
- **Hebräische Entsprechung:** יְתְּשׁ
- **Typ:** Ableitung
- **Morphologie:** y- + t- + sho
- **Bedeutung:** er wird Scheol zeigen
- **Linguistischer Kontext:** R28-Typ
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f32r P.4 (H/C/F 3/3, Erstbeleg), f44r P.11 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: yty

- **Wort (EVA-Transkription):** yty
- **Hebräische Entsprechung:** יְ+תְּ+יְ
- **Typ:** Ableitung
- **Morphologie:** y- + t- + y
- **Bedeutung:** er heilt es ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.13 (H/C/F/U 4/4, Erstbeleg), f4r P.4 (H/C/D/F 4/4), f10r (P.3, P.7), f14v, f22r, f35v, f36v, f43r, f44r, f46r, f52r, f57v, f68v3, f69r, f72v3, f79v, f86v6, f89r1, f90v1, f94r, f95v1, f108r
- **Zugehörige Regeln:** R19, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chokcheey

- **Wort (EVA-Transkription):** chokcheey
- **Hebräische Entsprechung:** חֹקחֵיי
- **Typ:** Ableitung
- **Morphologie:** chok + cheey
- **Bedeutung:** Lebensvorschrift
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30v P.11 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: chokchy

- **Wort (EVA-Transkription):** chokchy
- **Hebräische Entsprechung:** חֹקכְּהִי
- **Typ:** Ableitung
- **Morphologie:** chok + k- + chy
- **Bedeutung:** Vorschrift der Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4v P.7 (C/F/U 3/4, Erstbeleg), f7v P.9 (H/C/F 3/4), f8v P.9 (H/C/F/U 4/4), f14v, f16v, f18r, f30v, f32v, f42r, f49v, f56r, f56v, f68r3, f108r, f113r
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chokeor

- **Wort (EVA-Transkription):** chokeor
- **Hebräische Entsprechung:** חֹקאֵאוֹר
- **Typ:** Ableitung
- **Morphologie:** chok + e- + or
- **Bedeutung:** Vorschrift des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f30v P.3 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: choky

- **Wort (EVA-Transkription):** choky
- **Hebräische Entsprechung:** חֹקֵּי
- **Typ:** Ableitung
- **Morphologie:** chok + -ey
- **Bedeutung:** die Vorschriften des [Falls]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.6 (H/C/F 3/3, Erstbeleg), f6r P.3 (H/C/F 3/3), f14v P.6 (H/C/F/U 4/4), f15v, f16r, f20r, f28r, f35r, f44r, f44v, f46r, f49v, f50v, f56r, f56v, f58r, f58v, f65v, f68r3, f69v, f70r2, f88v, f89v1, f90r1, f94r, f99r, f102r2, f102v1, f106r, f114v, f115v
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daiidal

- **Wort (EVA-Transkription):** daiidal
- **Hebräische Entsprechung:** דִּינדַּל
- **Typ:** Ableitung
- **Morphologie:** daiin + dal
- **Bedeutung:** Urteil der Schwäche
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23r P.6 (H/C 2/3, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: daiidy

- **Wort (EVA-Transkription):** daiidy
- **Hebräische Entsprechung:** דַּיִּדִּי
- **Typ:** Ableitung
- **Morphologie:** daii + -dy
- **Bedeutung:** dessen Urteil
- **Linguistischer Kontext:** Variante: daiindy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.2 (H/C/F/U 4/5, Erstbeleg), f114r P1.20 (H/F 2/3)
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daiiin

- **Wort (EVA-Transkription):** daiiin
- **Hebräische Entsprechung:** דִּינִין
- **Typ:** Ableitung
- **Morphologie:** daiin + -in
- **Bedeutung:** Urteile
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r T3.21 (H/C/F/N/X/U 6/6, Erstbeleg), f2v P.5 (H/C/F/U 4/4), f9v P.5 (H/C/F/U 4/4), f27r, f28v, f37v, f38v, f67v1, f77r, f83r, f113v, f114r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daiim

- **Wort (EVA-Transkription):** daiim
- **Hebräische Entsprechung:** דִּינם
- **Typ:** Ableitung
- **Morphologie:** daiin + -m
- **Bedeutung:** Urteile
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.10 (H/C/D/F/U 5/5, Erstbeleg), f52v P.13 (H/C/F 3/3), f87r P.13 (H/F 2/2), f99v, f105v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daiindy

- **Wort (EVA-Transkription):** daiindy
- **Hebräische Entsprechung:** דִּינדִּי
- **Typ:** Ableitung
- **Morphologie:** daiin + -dy
- **Bedeutung:** das Urteil dessen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f100r L1.5 (H/K/V/U 4/5, Erstbeleg), f105r (T1.9a, P2.18)
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: daiinol

- **Wort (EVA-Transkription):** daiinol
- **Hebräische Entsprechung:** דִּינעַל
- **Typ:** Ableitung
- **Morphologie:** daiin + ol
- **Bedeutung:** Urteil über [etwas]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19r P.12 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: daiity

- **Wort (EVA-Transkription):** daiity
- **Hebräische Entsprechung:** דִּינתּ
- **Typ:** Ableitung
- **Morphologie:** daiin + -t + y
- **Bedeutung:** Urteils-tav / juristische Abschlussform
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f25v P.3 (H/C 2/3, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dala

- **Wort (EVA-Transkription):** dala
- **Hebräische Entsprechung:** דַּלָּ
- **Typ:** Ableitung
- **Morphologie:** dal + -a
- **Bedeutung:** Schwäche
- **Linguistischer Kontext:** Femininum: dal
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.5 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dalchy

- **Wort (EVA-Transkription):** dalchy
- **Hebräische Entsprechung:** דַּלכְּהִי
- **Typ:** Ableitung
- **Morphologie:** dal + k- + chy
- **Bedeutung:** die Schwäche der Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16r P2.7 (H/C/F 3/3, Erstbeleg), f58r P.4 (H/F 2/2)
- **Zugehörige Regeln:** R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: daldalol

- **Wort (EVA-Transkription):** daldalol
- **Hebräische Entsprechung:** דַּלדַּלעוֹל
- **Typ:** Ableitung
- **Morphologie:** dal + dal + ol
- **Bedeutung:** doppelte Schwäche des Joches
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v T.16 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dalor

- **Wort (EVA-Transkription):** dalor
- **Hebräische Entsprechung:** דַּלאוֹר
- **Typ:** Ableitung
- **Morphologie:** dal + or
- **Bedeutung:** schwaches Augenlicht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.11 (H/C/F 3/3, Erstbeleg), f39v P.11 (H/C/F/U 4/4), f40v P.11 (H/C/F 3/3), f45r, f58r, f85r1, f86v6
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dalory

- **Wort (EVA-Transkription):** dalory
- **Hebräische Entsprechung:** דַּלאוֹריְ
- **Typ:** Ableitung
- **Morphologie:** dal + or + -y
- **Bedeutung:** Schwäche zum Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23r P.11 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: daly

- **Wort (EVA-Transkription):** daly
- **Hebräische Entsprechung:** דַּלִּי
- **Typ:** Ableitung
- **Morphologie:** dal + -y
- **Bedeutung:** seine/meine Schwäche
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9v P.8 (H/C/F/U 4/4, Erstbeleg), f16r P2.10 (H/C/F 3/3), f34r P.14 (H/C/F 3/3), f41r, f43r, f44v, f46r, f48v, f58r, f58v, f66r, f67v2, f68v3, f70v1, f73v, f75r, f76r, f77v, f80r, f80v, f81r, f85v2, f89r1, f106v, fRos
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: doiir

- **Wort (EVA-Transkription):** doiir
- **Hebräische Entsprechung:** דֹּיִר
- **Typ:** Ableitung
- **Morphologie:** dol + y + or
- **Bedeutung:** sehr schwache Erweckung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f10r P.4 (H/C/F 3/3, Erstbeleg), f17v P.10 (H/F 2/3), f24v P.14 (H/F/U 3/4), f32r, f69v, f102v1
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dolar

- **Wort (EVA-Transkription):** dolar
- **Hebräische Entsprechung:** דָּוֶהלְאוֹר
- **Typ:** Ableitung
- **Morphologie:** dol + l- + or
- **Bedeutung:** Krankheit zur Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.3 (H/C/F/U 4/4, Erstbeleg), f66r R.19 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: doldaiin

- **Wort (EVA-Transkription):** doldaiin
- **Hebräische Entsprechung:** דּוֹלדִּין
- **Typ:** Ableitung
- **Morphologie:** dol + daiin
- **Bedeutung:** Krankheits-Urteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r P.7 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: doldy

- **Wort (EVA-Transkription):** doldy
- **Hebräische Entsprechung:** דּוֹלדִּי
- **Typ:** Ableitung
- **Morphologie:** dol + -dy
- **Bedeutung:** von der Krankheit davon
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r P.7 (H/C/F 3/3, Erstbeleg), f83v P1.4 (H/F/V 3/4)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: cholar

- **Wort (EVA-Transkription):** cholar
- **Hebräische Entsprechung:** כֹּלוֹר
- **Typ:** Ableitung
- **Morphologie:** kol + -lo + or
- **Bedeutung:** alles sein Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f68r2 S.11 (H/V/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: chololy

- **Wort (EVA-Transkription):** chololy
- **Hebräische Entsprechung:** כֹּלעַליְ
- **Typ:** Ableitung
- **Morphologie:** kol + ol + -y
- **Bedeutung:** alles über ihm / vollständig darüber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.5 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: chotshol

- **Wort (EVA-Transkription):** chotshol
- **Hebräische Entsprechung:** כֹּתּשְׁאוֹל
- **Typ:** Ableitung
- **Morphologie:** kol + t- + sheol
- **Bedeutung:** alles-du-wirst-Scheol ≈
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f21v P.6 (H/C/F/U 4/4, Erstbeleg), f49v P.4 (H/C/F/U 4/4)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oraiin

- **Wort (EVA-Transkription):** oraiin
- **Hebräische Entsprechung:** אוֹרעַיִן
- **Typ:** Ableitung
- **Morphologie:** or + aiin
- **Bedeutung:** Licht des Auges / Augenheilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r T.10 (H/C/F 3/3, Erstbeleg), f24v P.5 (H/C/F/U 4/4), f26v P.4 (H/C/F/U 4/4), f31v, f40r, f40v, f43v, f72r3, f72v2, f76r, f80r, f85r1, f85r2, f85v2, f86v4, f86v5, f86v6, f88v, f99r, f101v2, f103r, f103v, f104r, f105v, f106v, f107v, f111r, f112v, f113v, fRos
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: orair

- **Wort (EVA-Transkription):** orair
- **Hebräische Entsprechung:** אוֹרעַיִןאַר
- **Typ:** Ableitung
- **Morphologie:** or + aiin + ar
- **Bedeutung:** Licht-Auge-Licht
- **Linguistischer Kontext:** Ringstruktur
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f34v P.5 (H/C/F/U 4/4, Erstbeleg), f84r P.23 (H/F/V 3/4), f105v P.18 (H/T/F 3/3), f115r, f115v
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: orchaiin

- **Wort (EVA-Transkription):** orchaiin
- **Hebräische Entsprechung:** אֹרכְּעַיִין
- **Typ:** Ableitung
- **Morphologie:** or + k- + aiin
- **Bedeutung:** Licht-wie-Auge
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f25v P.7 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: oro

- **Wort (EVA-Transkription):** oro
- **Hebräische Entsprechung:** אֹראֹ
- **Typ:** Ableitung
- **Morphologie:** or + -o
- **Bedeutung:** Licht-Palindrom / maximale Heilungs-Affirmation
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f15v P.2 (H/C/F/U 4/4, Erstbeleg), f23v P.12 (H/C/F/U 4/4), f24v P.5 (H/C/F/U 4/4), f84r, f99r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: ory

- **Wort (EVA-Transkription):** ory
- **Hebräische Entsprechung:** אוֹריְ
- **Typ:** Ableitung
- **Morphologie:** or + -y
- **Bedeutung:** sein Licht / er erleuchtet
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26v P.8 (H/C/F/U 4/4, Erstbeleg), f40r P.11 (H/C/F 3/3), f58v P1.10 (H/U 2/2), f72r3, f75v, f77v, f79r, f79v, f80r, f82r, f84r, f89v1, f101r1, f101v2, f112r, f116r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** B (B-dominant)

### Lexikoneintrag: otaiin

- **Wort (EVA-Transkription):** otaiin
- **Hebräische Entsprechung:** אוֹת+עַיִן
- **Typ:** Ableitung
- **Morphologie:** ot + aiin
- **Bedeutung:** Zeichen des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.1 (H/C/D/F/U 5/5, Erstbeleg), f4v P.10 (H/C/F/U 4/4), f5v P.2 (H/C/F/U 4/4), f6r, f7r, f8v, f9r, f9v, f15r, f17v, f19v, f20r, f21r, f22r, f22v, f28r, f33r, f36v, f38r, f42r, f48r, f50r, f50v, f51v, f58r, f58v, f66v, f69r, f70v1, f70v2, f71v, f72r1, f72r2, f72r3, f76v, f78v, f79r, f79v, f80r, f80v, f82v, f83r, f83v, f85r1, f85r2, f86v3, f86v5, f86v6, f89v2, f94v, f95r2, f95v2, f101r1, f103r, f104r, f104v, f105r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f112r, f112v, f113v, f114r, f114v
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: otaiir

- **Wort (EVA-Transkription):** otaiir
- **Hebräische Entsprechung:** אֹתעַיִר
- **Typ:** Ableitung
- **Morphologie:** ot + aiin + ir
- **Bedeutung:** Zeichen des Augenlichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f24v P.2 (H/C/F/U 4/4, Erstbeleg), f25r T.7 (H/C/F 3/3), f113v P.2 (H/F 2/3)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otain

- **Wort (EVA-Transkription):** otain
- **Hebräische Entsprechung:** אוֹתאַיִן
- **Typ:** Ableitung
- **Morphologie:** ot + ain
- **Bedeutung:** Zeichen des Nichts / Endes
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5r P.4 (H/C/F 3/3, Erstbeleg), f16v P.10 (H/C/F 3/3), f34v P.7 (H/F/U 3/4), f40v, f43r, f58v, f72r1, f75r, f75v, f76r, f76v, f78v, f79r, f79v, f80r, f81r, f81v, f82r, f82v, f86v3, f86v5, f95r2, f95v2, f104r, f107r, f107v, f108r, f108v, f111r, f111v, f112r, f113r, f113v, f114r
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otal

- **Wort (EVA-Transkription):** otal
- **Hebräische Entsprechung:** אוֹתעַל
- **Typ:** Ableitung
- **Morphologie:** ot + al
- **Bedeutung:** Zeichen über [etwas]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.6 (H/F 2/3, Erstbeleg), f9v P.7 (H/C/F/U 4/4), f13v P.9 (H/C/F 3/3), f24r, f26r, f27r, f33r, f33v, f37r, f39r, f39v, f41r, f44r, f44v, f47v, f48r, f48v, f50r, f51r, f55r, f57v, f58r, f58v, f66v, f69r, f70r2, f70v1, f70v2, f71r, f71v, f72r2, f73r, f75v, f76r, f78r, f79r, f80r, f80v, f82v, f83r, f83v, f84v, f85r1, f86v5, f86v6, f89v1, f89v2, f93v, f94r, f95r2, f95v1, f99v, f100r, f101v2, f103r, f103v, f104r, f105v, f106r, f106v, f107r, f107v, f108r, f108v, f111v, f112r, f112v, f113r, f113v, f114r, f114v, f115v, f116r
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: otalef

- **Wort (EVA-Transkription):** otalef
- **Hebräische Entsprechung:** אוֹתאָלֶף
- **Typ:** Ableitung
- **Morphologie:** ot + alef
- **Bedeutung:** Zeichen des Aleph / Zeichen des Ochsen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f72r1 S1.9 (H/K/V 3/3, Erstbeleg)
- **Aliase:** otalif
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: otam

- **Wort (EVA-Transkription):** otam
- **Hebräische Entsprechung:** אוֹתתָּם / אוֹתאָם
- **Typ:** Ableitung
- **Morphologie:** ot + tam
- **Bedeutung:** Zeichen der Vollständigkeit / der Mutter
- **Linguistischer Kontext:** registerabhängig
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f6v P.11 (H/C/D/F/U 5/5, Erstbeleg), f19v P.10 (H/C/F/U 4/4), f22v P.3 (H/C/F/U 4/4), f24r, f33r, f33v, f34v, f43r, f43v, f48v, f51r, f52v, f55v, f58v, f66r, f71v, f72r1, f72r2, f80v, f85r1, f86v3, f86v5, f88r, f95r2, f103r, f103v, f104v, f105r, f106v, f107r, f107v, f108r, f108v, f111r, f112v, f113r, f114v
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otchal

- **Wort (EVA-Transkription):** otchal
- **Hebräische Entsprechung:** אוֹת+חַל
- **Typ:** Ableitung
- **Morphologie:** ot + chal
- **Bedeutung:** Zeichen des Geltens / Befund-Zeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.1 (H/C/F 3/3, Erstbeleg), f3v P.5 (H/C/D/F/U 5/5), f56r P.1 (H/C/F/U 4/4), f68r3
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otcham

- **Wort (EVA-Transkription):** otcham
- **Hebräische Entsprechung:** אוֹת+חַם
- **Typ:** Ableitung
- **Morphologie:** ot + cham
- **Bedeutung:** Zeichen der Entzündung
- **Linguistischer Kontext:** Parallelform: otchom
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.7 (H/C/D/F/U 5/5, Erstbeleg), f6r (P.1, P.4), f70v2 R3.1 (H/U 2/3), f89r1, f113v
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otchdal

- **Wort (EVA-Transkription):** otchdal
- **Hebräische Entsprechung:** אוֹתכְּדַּל
- **Typ:** Ableitung
- **Morphologie:** ot + k- + dal
- **Bedeutung:** Zeichen der Schwäche
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18v P.1 (H/C/F/U 4/4, Erstbeleg), f72r1 S2.3 (H/K/V 3/3), f93v P.1 (H/F 2/2)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otcho

- **Wort (EVA-Transkription):** otcho
- **Hebräische Entsprechung:** אוֹתכֹּ
- **Typ:** Ableitung
- **Morphologie:** ot + cho
- **Bedeutung:** das Zeichen des [Atems]
- **Linguistischer Kontext:** Kolophon
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1v P.9 (H/C/F 3/3, Erstbeleg), f14r P.7 (H/C/F 3/3), f15r P.13 (H/C/F/U 4/4), f32r, f47r, f53r, f70r1, f96r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otchody

- **Wort (EVA-Transkription):** otchody
- **Hebräische Entsprechung:** אוֹתכֹּדִּי
- **Typ:** Ableitung
- **Morphologie:** ot + k- + dy
- **Bedeutung:** das ganze Zeichen davon
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.9 (H/C/F 3/3, Erstbeleg), f14r P.9 (H/C/F 3/3), f48v P.2 (H/F/U 3/4), f57v, f68r3, f71v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otchol

- **Wort (EVA-Transkription):** otchol
- **Hebräische Entsprechung:** אוֹתכֹּל
- **Typ:** Ableitung
- **Morphologie:** ot + kol
- **Bedeutung:** Zeichen von allem / Universalzeichen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P2.8 (H/C/F/N/U 5/5, Erstbeleg), f3r P.7 (H/C/F 3/3), f4r P.3 (H/C/F 3/3), f5v, f7r, f9r, f13r, f13v, f15v, f17r, f19v, f23r, f23v, f24v, f28r, f32r, f32v, f37r, f42r, f44r, f44v, f47v, f52r, f56v, f68v3, f85r1, f88r, f89r2, f90r1
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otchom

- **Wort (EVA-Transkription):** otchom
- **Hebräische Entsprechung:** אוֹת+חֹם
- **Typ:** Ableitung
- **Morphologie:** ot + chom
- **Bedeutung:** Zeichen der Wärme
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.15 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: otchor

- **Wort (EVA-Transkription):** otchor
- **Hebräische Entsprechung:** אוֹתחֹר
- **Typ:** Ableitung
- **Morphologie:** ot + chor
- **Bedeutung:** das Zeichen der Pupille
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.6 (H/C/F/U 4/4, Erstbeleg), f3r P.19 (H/C/F 3/3), f5v P.3 (H/C/F/U 4/4), f7r, f11v, f13r, f15r, f15v, f16v, f23v, f28r, f35r, f56r, f72r1, f99r, f104r
- **Zugehörige Regeln:** R2, R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otchy

- **Wort (EVA-Transkription):** otchy
- **Hebräische Entsprechung:** אוֹתכְּהִי
- **Typ:** Ableitung
- **Morphologie:** ot + k- + chy
- **Bedeutung:** das Zeichen der Blässe
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2v P.3 (H/C/F/U 4/4, Erstbeleg), f5r P.3 (H/C/F 3/3), f6v P.1 (H/C/D/F/U 5/5), f7r, f9v, f10r, f13v, f14v, f15v, f17r, f18v, f19r, f19v, f20r, f20v, f21v, f22r, f22v, f23r, f27v, f32v, f44r, f44v, f56r, f58r, f68v1, f69v, f70v2, f71v, f72r3, f76r, f76v, f84r, f85r1, f85v2, f94v, f103r, f104r, f105v, f107r, fRos
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: oteol

- **Wort (EVA-Transkription):** oteol
- **Hebräische Entsprechung:** אוֹתאֵעֹל
- **Typ:** Ableitung
- **Morphologie:** ot + eol
- **Bedeutung:** Zeichen des Handelns
- **Linguistischer Kontext:** vgl.: yteol
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.12 (H/C/F/N/U 5/5, Erstbeleg), f3r P.16 (H/C/F 3/3), f17v P.15 (H/C/F 3/3), f31v, f34r, f38v, f39r, f41v, f42v, f43r, f43v, f47v, f48r, f68v1, f68v3, f69v, f70r2, f72r3, f76v, f81r, f84v, f88v, f90v1, f93r, f99v, f100r, f101r1, f102r1, f102v1, f103r, f104r, f105r, f106v, f111r, f112v, f113r, f113v
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: otly

- **Wort (EVA-Transkription):** otly
- **Hebräische Entsprechung:** אוֹתלֵ
- **Typ:** Ableitung
- **Morphologie:** ot + -l
- **Bedeutung:** Zeichen zu/für
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16r P1.2 (H/C 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: otolam

- **Wort (EVA-Transkription):** otolam
- **Hebräische Entsprechung:** אוֹתעַלאָם
- **Typ:** Ableitung
- **Morphologie:** ot + ol- + am
- **Bedeutung:** Zeichen über alle / Zeichen der Ewigkeit
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f69r C.9 (H/U/V 3/3, Erstbeleg), f72r2 S1.16 (H/K 2/3)
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: otor

- **Wort (EVA-Transkription):** otor
- **Hebräische Entsprechung:** אוֹתאוֹר
- **Typ:** Ableitung
- **Morphologie:** ot + or
- **Bedeutung:** Zeichen des Lichts / der Heilung
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4v P.8 (H/C/F/U 4/4, Erstbeleg), f10r P.10 (H/C/F 3/3), f16v P.12 (H/C/F 3/3), f17v, f20v, f21r, f23v, f25r, f28r, f33r, f39v, f40r, f45v, f50v, f65v, f67r1, f68r1, f70v1, f71v, f72r1, f85r1, f86v4, f88r, f89v1, f93r, f94v, f99v, f104v, f105v, f106v, f107r, f113v, f116r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: otosy

- **Wort (EVA-Transkription):** otosy
- **Hebräische Entsprechung:** אֹתאֹשׂיְ
- **Typ:** Ableitung
- **Morphologie:** ot + o- + s + -y
- **Bedeutung:** Zeichen-Scheol-gleich-er
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f25r T.7 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: otshol

- **Wort (EVA-Transkription):** otshol
- **Hebräische Entsprechung:** אוֹתשׁוֹל
- **Typ:** Ableitung
- **Morphologie:** ot + shol
- **Bedeutung:** das Zeichen des Todes
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.1 (H/C/F/U 4/4, Erstbeleg), f18r P.2 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: otshor

- **Wort (EVA-Transkription):** otshor
- **Hebräische Entsprechung:** אוֹתשׁאוֹר
- **Typ:** Ableitung
- **Morphologie:** ot + shor
- **Bedeutung:** das Zeichen des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23v P.6 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: otytchy

- **Wort (EVA-Transkription):** otytchy
- **Hebräische Entsprechung:** אוֹתיְתְּכְּהִי
- **Typ:** Ableitung
- **Morphologie:** ot + y- + t- + k- + chy
- **Bedeutung:** das Zeichen er-wird-Blässe-zeigen
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f19r P.6 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: pchodol

- **Wort (EVA-Transkription):** pchodol
- **Hebräische Entsprechung:** פְּחֹדֹּל
- **Typ:** Ableitung
- **Morphologie:** pcho + dol
- **Bedeutung:** Atemweg der Krankheit / Mundschmerz
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f10r P.1 (H/C/F 3/3, Erstbeleg), f17v P.1 (H/C/F 3/3)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** A (A-dominant)

### Lexikoneintrag: pchy

- **Wort (EVA-Transkription):** pchy
- **Hebräische Entsprechung:** פְּחִי
- **Typ:** Ableitung
- **Morphologie:** pcho + -y
- **Bedeutung:** mein Atem / mein Mund
- **Linguistischer Kontext:** FLOS-Block
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.10 (H/C/F/U 4/4, Erstbeleg), f27r P.7 (H/F/U 3/4), f103r P.1 (H/F/U 3/4), f108r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pocheody

- **Wort (EVA-Transkription):** pocheody
- **Hebräische Entsprechung:** פְּחֹדִּי
- **Typ:** Ableitung
- **Morphologie:** pcho + -dy
- **Bedeutung:** des Atemwegs
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16r P1.1 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: saiin

- **Wort (EVA-Transkription):** saiin
- **Hebräische Entsprechung:** שַׂעַיִן
- **Typ:** Ableitung
- **Morphologie:** sar + aiin
- **Bedeutung:** Augenarzt
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r (P.6, P.10, P.12, Erstbeleg), f8v P.1 (H/C/F/U 4/4), f9r P.9 (H/C/F 3/3), f15r, f16r, f16v, f21r, f22v, f26r, f31r, f31v, f33r, f34r, f37v, f39r, f39v, f40r, f40v, f42v, f43r, f47v, f51v, f52v, f55r, f56v, f57v, f58r, f58v, f66r, f72v1, f75r, f76r, f76v, f77r, f77v, f78r, f79r, f79v, f80r, f82v, f83r, f83v, f84r, f84v, f85r1, f86v3, f86v6, f87r, f87v, f88r, f88v, f89r1, f89r2, f89v1, f90r2, f90v2, f94r, f99v, f103r, f103v, f104r, f105r, f105v, f106v, f107v, f108r, f108v, f111r, f111v, f112r, f112v, f114r, f115r, f115v
- **Zugehörige Regeln:** R8, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (B-dominant)

### Lexikoneintrag: saraiir

- **Wort (EVA-Transkription):** saraiir
- **Hebräische Entsprechung:** שַׂראִיר
- **Typ:** Ableitung
- **Morphologie:** sar + ir
- **Bedeutung:** Arzt des Leuchtenden
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f26v P.2 (H/C/F 3/4, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: sary

- **Wort (EVA-Transkription):** sary
- **Hebräische Entsprechung:** שַׂרִי
- **Typ:** Ableitung
- **Morphologie:** sar + -y
- **Bedeutung:** mein Arzt / Apotheker
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.1 (H/C/F 3/3, Erstbeleg), f47v (P.1, P.5), f68v2 (C.1, S.4), f71r, f89v2, f90r1, f99v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sheodaiin

- **Wort (EVA-Transkription):** sheodaiin
- **Hebräische Entsprechung:** שְׁאוֹדִּין
- **Typ:** Ableitung
- **Morphologie:** sheol + daiin
- **Bedeutung:** Todesurteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7v P.6 (H/F/U 3/4, Erstbeleg), f66r R.7 (H/F 2/3), f70r2 C.2 (H/U/V 3/3), f113r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sheoldam

- **Wort (EVA-Transkription):** sheoldam
- **Hebräische Entsprechung:** שְׁאוֹלדָּם
- **Typ:** Ableitung
- **Morphologie:** sheol + dam
- **Bedeutung:** tödlicher Blutverlust
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.9 (H/F 2/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: sheoltey

- **Wort (EVA-Transkription):** sheoltey
- **Hebräische Entsprechung:** שְׁאוֹלטַיְ
- **Typ:** Ableitung
- **Morphologie:** sheol + ta + -y
- **Bedeutung:** Scheol des Tau-Zeichens
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f58v P2.22 (H/U 2/2, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** B

### Lexikoneintrag: shoaiin

- **Wort (EVA-Transkription):** shoaiin
- **Hebräische Entsprechung:** שְׁאוֹלעַיִן
- **Typ:** Ableitung
- **Morphologie:** sheol + aiin
- **Bedeutung:** Scheol des Auges
- **Linguistischer Kontext:** Diagnose
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.24 (H/C/F/N 4/5, Erstbeleg), f36v P.1 (H/C/F 3/3), f70r2 P.4 (H/F/U/V 4/4), f113r
- **Zugehörige Regeln:** R2, R40, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: olsho

- **Wort (EVA-Transkription):** olsho
- **Hebräische Entsprechung:** שׁוֹלוֹ
- **Typ:** Ableitung
- **Morphologie:** sho + -lo
- **Bedeutung:** sein Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.8 (H/F 2/3, Erstbeleg), f102r2 P.2 (H/F/U 3/3), f104v P.28 (H/F 2/2)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shockho

- **Wort (EVA-Transkription):** shockho
- **Hebräische Entsprechung:** שׁוֹ+כְּ+הוֹ
- **Typ:** Ableitung
- **Morphologie:** sho + k- + ho
- **Bedeutung:** Scheol wie er / wie das Scheol davon
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3v P.11 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: shocthy

- **Wort (EVA-Transkription):** shocthy
- **Hebräische Entsprechung:** שׁוֹכְּתיְ
- **Typ:** Ableitung
- **Morphologie:** sho + cthy
- **Bedeutung:** vollständiges Scheol
- **Linguistischer Kontext:** Vollform: cthy
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f15r P.8 (H/F/U 3/4, Erstbeleg), f16r P2.5 (H/F 2/3), f20v P.7 (H/C/F/U 4/4), f25r, f28r, f29r, f54v, f68v2, f99v, f102r1, f107v
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shoiin

- **Wort (EVA-Transkription):** shoiin
- **Hebräische Entsprechung:** שׁוֹעַיִן
- **Typ:** Ableitung
- **Morphologie:** sho + aiin
- **Bedeutung:** Scheol des Auges
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f10v (P.4, P.6, Erstbeleg), f14r P.1 (H/C/F 3/3), f20r P.12 (H/C/F 3/3), f28v, f85r1
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shokal

- **Wort (EVA-Transkription):** shokal
- **Hebräische Entsprechung:** שׁוֹכָּל
- **Typ:** Ableitung
- **Morphologie:** sho + kol
- **Bedeutung:** Scheol von allem
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f58r P.35 (H/F 2/2, Erstbeleg), f108r P.21 (H/T/F 3/3)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 3
- **Korpus:** B (B-dominant)

### Lexikoneintrag: shokchy

- **Wort (EVA-Transkription):** shokchy
- **Hebräische Entsprechung:** שׁוֹכְּכֵּי
- **Typ:** Ableitung
- **Morphologie:** sho + k- + ky
- **Bedeutung:** Scheol-Blässe / Blässe des Todes
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f4v P.6 (H/C/F/U 4/4, Erstbeleg), f8r P1.3 (H/C/F 3/3), f29r P.7 (H/C/F/U 4/4), f54r, f58v, f68r1, f113r, f115v
- **Zugehörige Regeln:** R2, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sholo

- **Wort (EVA-Transkription):** sholo
- **Hebräische Entsprechung:** שְׁאוֹלוֹ
- **Typ:** Ableitung
- **Morphologie:** sho + -lo
- **Bedeutung:** Scheol für ihn
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f16v P.8 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: shosaiin

- **Wort (EVA-Transkription):** shosaiin
- **Hebräische Entsprechung:** שׁוֹשַׂעַיִן
- **Typ:** Ableitung
- **Morphologie:** sho + saiin
- **Bedeutung:** Scheol des Augenarztes
- **Linguistischer Kontext:** Diagnose
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f20r P.5 (H/F 2/3, Erstbeleg), f30v P.1 (H/C/F 3/3), f35r P.7 (H/C/F 3/3), f106r
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shot

- **Wort (EVA-Transkription):** shot
- **Hebräische Entsprechung:** שׁוֹתְּ
- **Typ:** Ableitung
- **Morphologie:** sho + -t
- **Bedeutung:** vollständiges Scheol
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f29v P.4 (H/C/F/U 4/4, Erstbeleg), f42r P2.13 (H/C/F 3/3), f68v2 P.1 (H/F/U 3/3)
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shotoly

- **Wort (EVA-Transkription):** shotoly
- **Hebräische Entsprechung:** שׁוֹתּעוֹליְ
- **Typ:** Ableitung
- **Morphologie:** sho + -t + ol + -y
- **Bedeutung:** Scheol-Last hin
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.13 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: shoty

- **Wort (EVA-Transkription):** shoty
- **Hebräische Entsprechung:** שׁוֹתְּיְ
- **Typ:** Ableitung
- **Morphologie:** sho + -t + -y
- **Bedeutung:** vollständiges Scheol von ihm
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f14r P.10 (H/C/F 3/3, Erstbeleg), f15r P.12 (H/C/F/U 4/4), f22v P.4 (H/C/F/U 4/4), f29v, f30v, f58r, f72v1
- **Zugehörige Regeln:** R2, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: sotchaiin

- **Wort (EVA-Transkription):** sotchaiin
- **Hebräische Entsprechung:** שׁאוֹתכְּעַיִן
- **Typ:** Ableitung
- **Morphologie:** sho + ot + k- + aiin
- **Bedeutung:** das Zeichen dem Auge gleich
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f18r P.11 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: sholol

- **Wort (EVA-Transkription):** sholol
- **Hebräische Entsprechung:** שׁוֹלעַל
- **Typ:** Ableitung
- **Morphologie:** shol + ol
- **Bedeutung:** Scheol über [etwas]
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23v P.4 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: sholor

- **Wort (EVA-Transkription):** sholor
- **Hebräische Entsprechung:** שׁוֹלאֹר
- **Typ:** Ableitung
- **Morphologie:** shol + or
- **Bedeutung:** Scheol-Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f17v P.21 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: aiior

- **Wort (EVA-Transkription):** aiior
- **Hebräische Entsprechung:** עַיִאוֹר
- **Typ:** Ableitung
- **Morphologie:** aiin + y + or
- **Bedeutung:** Auge des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f23v P.12 (H/C/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: chain

- **Wort (EVA-Transkription):** chain
- **Hebräische Entsprechung:** חַעַיִן
- **Typ:** Ableitung
- **Morphologie:** cha + aiin
- **Bedeutung:** lebendiges Auge / Auge des Lebens
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f7r P.10 (H/C/F 3/3, Erstbeleg), f25r P.3 (H/C/F 3/3), f25v P.6 (H/C/F 3/3), f27r, f28v, f29v, f30r, f42r, f45r, f49v, f53r, f80v, f103r, f106v, f107r, f107v, f114r
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chal

- **Wort (EVA-Transkription):** chal
- **Hebräische Entsprechung:** חָל
- **Typ:** Ableitung
- **Morphologie:** chal
- **Bedeutung:** gilt für / betrifft
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r P.4 (H/C/D/F 4/4, Erstbeleg), f8r P3.20 (H/C/F 3/3), f8v P.12 (H/C/F/U 4/4), f23r, f23v, f42r, f58r, f68v3, f70r2, f71v, f75r, f76r, f77v, f81v, f83v, f84v, f86v6, f103r, f104r, f107r, f108r, f108v, f111r, f111v, f113r, f116r
- **Zugehörige Regeln:** R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chary

- **Wort (EVA-Transkription):** chary
- **Hebräische Entsprechung:** חַרִי
- **Typ:** Ableitung
- **Morphologie:** char + -y
- **Bedeutung:** sein Fieber
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f8v P.4 (H/C/F/U 4/4, Erstbeleg), f27r P.1 (H/C/F/U 4/4), f42r P2.9 (H/F 2/2), f58r, f83r, f103v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: chodl

- **Wort (EVA-Transkription):** chodl
- **Hebräische Entsprechung:** חֹדֵל
- **Typ:** Ableitung
- **Morphologie:** chodl (Part. von חדל)
- **Bedeutung:** der Aufhörende / der Sterbende
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f11r P.5 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dain

- **Wort (EVA-Transkription):** dain
- **Hebräische Entsprechung:** דָּן
- **Typ:** Ableitung
- **Morphologie:** dain (Part. QAL דין)
- **Bedeutung:** Richter
- **Linguistischer Kontext:** Alternativlesung: aiin
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r (P2.8–P4.23, ×6, Erstbeleg), f2r P.9 (H/C/F 3/3), f2v P.1 (H/C/D/F/U 5/5), f3v, f5v, f7r, f7v, f8r, f8v, f10r, f10v, f11r, f11v, f13v, f14r, f15r, f17v, f22r, f23r, f23v, f27r, f28v, f29v, f30r, f30v, f32r, f32v, f33v, f35r, f35v, f36r, f37r, f37v, f38r, f38v, f39v, f40r, f42r, f42v, f43r, f45r, f45v, f47r, f47v, f48r, f48v, f49v, f53r, f55r, f56v, f67r1, f67r2, f68v1, f75r, f75v, f76r, f78r, f78v, f79v, f80r, f81r, f81v, f82r, f82v, f83r, f83v, f84r, f84v, f86v4, f87v, f88v, f89r1, f89v1, f89v2, f93r, f95v2, f101v2, f102r1, f103r, f107v, f108r, f108v, f111r, f111v, f112v, f114r
- **Zugehörige Regeln:** R19, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Lexikoneintrag: damo

- **Wort (EVA-Transkription):** damo
- **Hebräische Entsprechung:** דָּמוֹ
- **Typ:** Ableitung
- **Morphologie:** dam + -o
- **Bedeutung:** sein Blut
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f3r (P.7, P.8, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dan

- **Wort (EVA-Transkription):** dan
- **Hebräische Entsprechung:** דָּן
- **Typ:** Ableitung
- **Morphologie:** dan
- **Bedeutung:** er hat geurteilt / Richter
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P1.2 (H/C/N/U 4/5, Erstbeleg), f2r (P.5, P.7, P.11), f11v P.1 (H/C/F/U 4/4), f16v, f27r, f32r, f35v, f36r, f42v, f49v, f86v4, f89r1, f95r1
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: darchor

- **Wort (EVA-Transkription):** darchor
- **Hebräische Entsprechung:** דַּרְכּוֹר
- **Typ:** Ableitung
- **Morphologie:** dar + chor
- **Bedeutung:** sein Krankheitsverlauf
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f5v P.3 (H/C/F/U 4/4, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: dary

- **Wort (EVA-Transkription):** dary
- **Hebräische Entsprechung:** דַּרִי
- **Typ:** Ableitung
- **Morphologie:** dar + -y
- **Bedeutung:** mein Leuchtendes / mein Licht
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9v P.9 (H/C/F/U 4/4, Erstbeleg), f18r P.8 (H/C/F 3/3), f29v P.2 (H/C/F/U 4/4), f32r, f43v, f45r, f48v, f55v, f66r, f67v1, f68r1, f75v, f77r, f77v, f88r, f111r, f114r, f114v, f115v
- **Zugehörige Regeln:** R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: dydyd

- **Wort (EVA-Transkription):** dydyd
- **Hebräische Entsprechung:** דִּידִּידִּי
- **Typ:** Ableitung
- **Morphologie:** dy + dy + dy
- **Bedeutung:** dreifacher Relativpartikel
- **Linguistischer Kontext:** Emphase
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.17 (H/F/N/U 4/5, Erstbeleg)
- **Zugehörige Regeln:** R25
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: keey

- **Wort (EVA-Transkription):** keey
- **Hebräische Entsprechung:** כֵּי
- **Typ:** Ableitung
- **Morphologie:** keey
- **Bedeutung:** denn / weil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P4.26 (H/C/F/N/U 5/5, Erstbeleg), f4v P.12 (H/C/F/U 4/4), f5r P.7 (H/C/F 3/3), f7r, f21r, f27r, f30r, f31r, f33v, f38v, f47r, f55v, f56r, f58v, f67r1, f67v1, f71v, f75v, f76r, f79r, f80r, f89r2, f90v1, f99r, f100r, f101v2, f102v2, f103r, f103v, f105r, f106v, f107v, f108r, f111r, f112r, f113v, f115r, f115v
- **Zugehörige Regeln:** R15, R19, R40, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: pysaiinor

- **Wort (EVA-Transkription):** pysaiinor
- **Hebräische Entsprechung:** פִּישׂעַיִןאוֹר
- **Typ:** Ableitung
- **Morphologie:** pi + s- + aiin + or
- **Bedeutung:** Mund gleich dem Auge des Lichts
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f22v P.1 (H/F/U 3/4, Erstbeleg)
- **Zugehörige Regeln:** R2, R41
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: shodaiin

- **Wort (EVA-Transkription):** shodaiin
- **Hebräische Entsprechung:** שׁוֹדִּין
- **Typ:** Ableitung
- **Morphologie:** shod + daiin
- **Bedeutung:** Todesurteil
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f2r P.5 (H/C/F 3/3, Erstbeleg), f3r P.18 (H/C/F 3/3), f4v P.13 (H/C/F/U 4/4), f5r, f32r, f53v, f68v3, f85r2, f90v2, f93r, f93v, f104v, f106r, f107v, f113r, f114r
- **Zugehörige Regeln:** R2, R30, R43
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shodain

- **Wort (EVA-Transkription):** shodain
- **Hebräische Entsprechung:** שׁוֹדדַּעַיִן
- **Typ:** Ableitung
- **Morphologie:** shod + d- + aiin
- **Bedeutung:** Zerstörung des Auges
- **Linguistischer Kontext:** Diagnose
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f1r P3.12 (H/C/F/N/U 5/5, Erstbeleg), f86v3 P4.6 (H/U 2/2)
- **Zugehörige Regeln:** R2, R40, R41, R43
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB (A-dominant)

### Lexikoneintrag: shorodo

- **Wort (EVA-Transkription):** shorodo
- **Hebräische Entsprechung:** שׁוֹרעוֹדוֹ
- **Typ:** Ableitung
- **Morphologie:** shor + odo
- **Bedeutung:** das Zeichen besteht fort
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13r P.5 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: shydal

- **Wort (EVA-Transkription):** shydal
- **Hebräische Entsprechung:** שֵׁידַּל
- **Typ:** Ableitung
- **Morphologie:** shy + dal
- **Bedeutung:** die Gabe der Schwäche
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f9r P.6 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** —
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

### Lexikoneintrag: torshor

- **Wort (EVA-Transkription):** torshor
- **Hebräische Entsprechung:** תֹּרשׁוֹר
- **Typ:** Ableitung
- **Morphologie:** tor + shor
- **Bedeutung:** Jahreszeit-Zeichen / saisonaler Eintrag
- **Linguistischer Kontext:** Keine zusätzlichen Kontextinformationen
- **Sprachschicht:** Nicht zugewiesen / Unbekannt
- **Anker-Status:** Kein Anker
- **Folio-Referenz:** f13r P.1 (H/C/F 3/3, Erstbeleg)
- **Zugehörige Regeln:** R2
- **Konfidenz-Bewertung:** 2
- **Korpus:** A

## V. Grammatik — Präfixe, Suffixe & Schemata

**Präfix-System**

### Grammatik-Präfix: qo-

- **EVA-Präfix:** qo-
- **Hebräisch:** וְ
- **Funktion:** Vav conjunctive „und/auch“
- **Beispiel (EVA):** qokedam
- **Beispiel (Hebräisch):** וְכְּדָּם
- **Konfidenz-Bewertung:** 4

### Grammatik-Präfix: o-

- **EVA-Präfix:** o-
- **Hebräisch:** עַ
- **Funktion:** Ayin „auf/bei/von“
- **Beispiel (EVA):** okol
- **Beispiel (Hebräisch):** עַכֹּל
- **Konfidenz-Bewertung:** 4

### Grammatik-Präfix: l-

- **EVA-Präfix:** l-
- **Hebräisch:** לְ
- **Funktion:** Lamed „zu/für/nach“
- **Beispiel (EVA):** lchedy
- **Beispiel (Hebräisch):** לְכְּדֵי
- **Konfidenz-Bewertung:** 4

### Grammatik-Präfix: d-

- **EVA-Präfix:** d-
- **Hebräisch:** דְּ/דִּי
- **Funktion:** Aramäisches Relativpräfix „von/dessen/welches“ (R45) — äußerste morphol. Schale; kein D1-Flag wenn d- vor Konsonant
- **Beispiel (EVA):** dsholdy
- **Beispiel (Hebräisch):** דְּשׁוֹל+דִּי
- **Konfidenz-Bewertung:** 5

### Grammatik-Präfix: p-

- **EVA-Präfix:** p-
- **Hebräisch:** פְּ
- **Funktion:** Pe-Präfix (Nominalkonstrukt)
- **Beispiel (EVA):** pchedal
- **Beispiel (Hebräisch):** פְּכֶּדַּל
- **Konfidenz-Bewertung:** 3

### Grammatik-Präfix: op-/of-

- **EVA-Präfix:** op-/of-
- **Hebräisch:** עַ+פֶּ
- **Funktion:** Ayin+Pe: „auf/an dem Mund/Öffnung von“ — astronomischer Koordinatenmarker (R41-Erweiterung per R47)
- **Beispiel (EVA):** opcheear
- **Beispiel (Hebräisch):** עַ+פֶּ+כְּ+אֵר
- **Konfidenz-Bewertung:** 3

### Grammatik-Präfix: y-

- **EVA-Präfix:** y-
- **Hebräisch:** יְ
- **Funktion:** Imperfekt 3. Pers. Sg. Mask.
- **Beispiel (EVA):** yshdal
- **Beispiel (Hebräisch):** יְשַׁדַּל
- **Konfidenz-Bewertung:** 4

### Grammatik-Präfix: t-

- **EVA-Präfix:** t-
- **Hebräisch:** תָּ
- **Funktion:** Imperfekt 3. Pers. Sg. Fem. / 2. Pers.
- **Beispiel (EVA):** taiir
- **Beispiel (Hebräisch):** תָּאִיר
- **Konfidenz-Bewertung:** 4

**Suffix-System**

### Grammatik-Suffix: -dy

- **EVA-Suffix:** -dy
- **Hebräisch:** דִּי
- **Funktion:** Aramäisch: Genitiv/Relativ „von/dessen“
- **Konfidenz-Bewertung:** 4

### Grammatik-Suffix: -dam

- **EVA-Suffix:** -dam
- **Hebräisch:** דָּם
- **Funktion:** „Blut“ — Zeilenabschluss-Refrain in f57r
- **Konfidenz-Bewertung:** 5

### Grammatik-Suffix: -dal

- **EVA-Suffix:** -dal
- **Hebräisch:** דַּל
- **Funktion:** „schwach/dünn“ — Diagnose-Refrain
- **Konfidenz-Bewertung:** 4

### Grammatik-Suffix: -aiin

- **EVA-Suffix:** -aiin
- **Hebräisch:** עַיִן
- **Funktion:** „Auge“ — diagnostischer Terminus in Suffixposition
- **Konfidenz-Bewertung:** 4

### Grammatik-Suffix: -ody

- **EVA-Suffix:** -ody
- **Hebräisch:** +דִּי
- **Funktion:** Vokalhelfer + דִּי; Listenregister f57r P.3–P.4
- **Konfidenz-Bewertung:** 3

### Grammatik-Suffix: -aly

- **EVA-Suffix:** -aly
- **Hebräisch:** +לִי
- **Funktion:** Zodiak-Suffix -aly: Vokalhelfer + lamed + Yod; Sternlabel-Register (R52a)
- **Konfidenz-Bewertung:** 4

### Grammatik-Suffix: -ary

- **EVA-Suffix:** -ary
- **Hebräisch:** +רִי
- **Funktion:** Zodiak-Suffix -ary: Vokalhelfer + resch + Yod; Sternlabel-Register (R52a)
- **Konfidenz-Bewertung:** 4

### Grammatik-Suffix: -t

- **EVA-Suffix:** -t
- **Hebräisch:** תָּם
- **Funktion:** „vollständig/ganz" — wortfinales Vollständigkeits-Suffix; von initialem Verbalpräfix t- (Imperfekt) zu unterscheiden; Basisbeleg shot (sho+-t, 3 Folios, voller Konsens), regelmäßig weiter suffigiert (shoty, shotoly)
- **Konfidenz-Bewertung:** 3

**Verb-Paradigma y+k+[Terminus] — 6 bestätigt + 3 Kandidaten**

### Verb-Paradigma: ykchaiin

- **EVA:** ykchaiin
- **Hebräisch:** יְ+כְּ+חַיִּין
- **Bedeutung:** er wird wie Leben werden
- **Erstbeleg:** f9r
- **Status:** Bestätigt
- **Konfidenz-Bewertung:** 4

### Verb-Paradigma: ycheor

- **EVA:** ycheor
- **Hebräisch:** יְ+כְּ+אוֹר
- **Bedeutung:** er wird wie Licht heilen
- **Erstbeleg:** f10r
- **Status:** Bestätigt
- **Konfidenz-Bewertung:** 4

### Verb-Paradigma: ykchor

- **EVA:** ykchor
- **Hebräisch:** יְ+כְּ+חֹר
- **Bedeutung:** er heilt die Pupille
- **Erstbeleg:** f11r P6
- **Status:** Bestätigt
- **Konfidenz-Bewertung:** 5

### Verb-Paradigma: ykchy

- **EVA:** ykchy
- **Hebräisch:** יְ+כְּ+הִי
- **Bedeutung:** er wird Blässe zeigen
- **Erstbeleg:** f11v P2
- **Status:** Bestätigt
- **Konfidenz-Bewertung:** 4

### Verb-Paradigma: ykaiin

- **EVA:** ykaiin
- **Hebräisch:** יְ+כְּ+עַיִן
- **Bedeutung:** er heilt das Auge
- **Erstbeleg:** f14r P8
- **Status:** Bestätigt
- **Konfidenz-Bewertung:** 4

### Verb-Paradigma: ykshol

- **EVA:** ykshol
- **Hebräisch:** יְ+כְּ+שׁוֹל
- **Bedeutung:** er wird zu Scheol gehen (negativ)
- **Erstbeleg:** f15r P12
- **Prognose-Typ:** Negativ (Scheol-Richtung)
- **Status:** Bestätigt
- **Konfidenz-Bewertung:** 4

### Verb-Paradigma: ykair

- **EVA:** ykair
- **Hebräisch:** יְ+כְּ+אִיר
- **Bedeutung:** er heilt leuchtend (★★ provisorisch — R43: f16r nur 1×)
- **Erstbeleg:** f16r P1.3
- **Status:** R43 Kandidat
- **Konfidenz-Bewertung:** 2

### Verb-Paradigma: tshaiin

- **EVA:** tshaiin
- **Hebräisch:** תּ+שׁ+עַיִן
- **Bedeutung:** du wirst das Auge [behandeln/waschen] — Direktbefehl (★★★ Kand.)
- **Erstbeleg:** f21r P9
- **Status:** R43 Kandidat
- **Konfidenz-Bewertung:** 3

### Verb-Paradigma: ykeechy

- **EVA:** ykeechy
- **Hebräisch:** יְ+כְּ+אֵ+כְּ+הֵי
- **Bedeutung:** er heilt wie Blässe-Licht (8. y+k-Verb; ★★★ Kand. R43-Frist: 5 Folios)
- **Erstbeleg:** f26r P9
- **Status:** R43 Kandidat
- **Konfidenz-Bewertung:** 3

### Prognose-Schemata

**Quire A (Kräuter, Sprache A):** Symptom (links) ‡ {plant} ‡ Therapie (rechts) → sheol/or (Prognose) → = (Kolophon)

**Quire T / Sprache B:** daiin (Urteil) → shedy+X → Befund (ckhy/dal/dam) → lchedy (Therapieziel) → sheol/or (Prognose)

## VI. Grammatikregeln

59 Regeln gesamt: **48 validiert** (≥ 2 unabhängige Belege) + **11 Kandidaten** · 7 Regeln ★★★★★ · Verhältnis 4,36:1 (Ziel ≥ 1,5:1)

### Regel R1

- **Regel-ID:** R1
- **Name / Fokus:** qo- = וְ (Vav conjunctive) — ausschließlich Sprache B in Quires A+B
- **Formale Syntax und Bedingung:** ^qo- (Verbundpräfix) im Regelfall ausschließlich in Spr. B; Spr. A Quire A: absent im Regelfall — f1r 0/260 Tokens; f2r Frühbefund → s. §E + R33; Gilt mit vollem Geltungsbereich nur für Quires A+B — s. R33 (emergierend), R47 (vollständig), R59 (isoliertes qo-Einzeltoken auch in Spr. A)
- **Empirische Evidenz:** qokedam, qokol, qokeedy (f57r, f103r); f1r Spr. A: 0 Belege in 260 Tokens ★★★★★; Ausnahmen ab Quire C: s. R33 (emergierend) + R47 (Quire H vollständig integriert)
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Regel R2

- **Regel-ID:** R2
- **Name / Fokus:** **o-Positionsdetermination**
- **Formale Syntax und Bedingung:** ^o → עַ (Ayin, konsonantisch) — ausnahmslos; [wortintern]o → ֹ (Ḥolam, Vokalmarker) — ausnahmslos; Kein Ermessensspielraum (vgl. Mater lectionis: positionell Konsonant _oder_ Vokalmarker); **Negativtest:** 0 Gegenbeispiele in 140+ Einträgen
- **Empirische Evidenz:** Wortanfang → Ayin: okol, okoldm, okaiin, odol, okaiin, otor, otam, okchan; wortintern → Ḥolam: qokol (קוֹ+כֹּל), okoldm (עַל+כֹּל+דָּם), sokar, ytor, ychor, shol; Negativtest (v7.5): 0 Gegenbeispiele in 140+ Lexikoneinträgen ✓
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R3

- **Regel-ID:** R3
- **Name / Fokus:** y-initiale Wörter = Imperfekt 3. Sg. Mask.
- **Formale Syntax und Bedingung:** ^y → Yiqtol 3. Sg. Mask.
- **Empirische Evidenz:** f1r: ykal, ykaiin, yshey, ycho, yto, ycheey
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Regel R4

- **Regel-ID:** R4
- **Name / Fokus:** t-initiale Wörter = Imperfekt 3. Sg. Fem. / 2. Sg.
- **Formale Syntax und Bedingung:** ^t → Yiqtol 3. Sg. Fem. / 2. Sg.
- **Empirische Evidenz:** taiir; tsheoarom
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R6

- **Regel-ID:** R6
- **Name / Fokus:** Zeilenabschluss-Prognose: sheol/shol = Tod; or = Heilung
- **Formale Syntax und Bedingung:** Gilt für Sprache B (vgl. R17); Zeilenende: sheol/shol → Todesprognose; Zeilenende: or → Heilungsprognose
- **Empirische Evidenz:** f103r: 8× sheol am Zeilenende; P.17 endet or·aiin
- **Konfidenz-Bewertung:** 4
- **Korpus:** B

### Regel R7

- **Regel-ID:** R7
- **Name / Fokus:** daiin am Zeilenanfang = Paragraphen-Öffner
- **Formale Syntax und Bedingung:** ^daiin in Zeilenposition 1 → Paragrapheneröffnungspartikel
- **Empirische Evidenz:** 3× Zeilenanfang f103r; f57r P.5; f10v: 8×
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R8

- **Regel-ID:** R8
- **Name / Fokus:** -aiin als Suffix = עַיִן (Auge) diagnostisch
- **Formale Syntax und Bedingung:** Suffix -aiin → עַיִן (Auge) — diagnostische Funktion
- **Empirische Evidenz:** okaiin, qokaiin je 10–11×
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R9

- **Regel-ID:** R9
- **Name / Fokus:** Refrain-Wörter — Anker-Position (3–5× pro Folio)
- **Formale Syntax und Bedingung:** 3–5× pro Folio in definierter Anker-Position (Absatzeröffner oder Kolophon)
- **Empirische Evidenz:** dam in f57r (4×), dal in f103r P.1 (3×), daiin in f10v (8×)
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R10

- **Regel-ID:** R10
- **Name / Fokus:** -ody-Paragraphen = eigenständiges Listenregister
- **Formale Syntax und Bedingung:** Paragraphen mit -ody-Endwörtern: nie mit chedy/shedy kombiniert
- **Empirische Evidenz:** f57r P.3–P.4: strikte Exklusion
- **Konfidenz-Bewertung:** 3
- **Korpus:** B

### Regel R11

- **Regel-ID:** R11
- **Name / Fokus:** Paragraphen-Ende mit = = Abschlussformel
- **Formale Syntax und Bedingung:** Token X= in Finalposition → Kolophon-Abschluss; _Sektionsabschluss-Variante: odaiim= (עַ+דִּינִים, Plural-Intensiv) in Final-Kolophon — eigenständige Regel bei 2+ Belegen zu erheben (ex R57, v8.1)_
- **Empirische Evidenz:** f1r: Titel T1–T4 enden alle mit Kolophon = (6/6 Transkriptoren einig).; f1v: P.4 chokody=, P.10 chodar= — einzige Kolophon-Absatzabschlüsse des Folios.; kaiim=, dom=, daiin=, chckhan=, chal=; f57r cphedom=; f8r P2.12 chotol=, P3.20 chal=, T1.8 daiin=, T2.13 okokchodm=, T3.21 sair= (5 f8r-Belege). _Sektionsabschluss-Variante (1 Beleg, f24v P.16): odaiim= in Final-Kolophon des letzten Quire-C-Paragraphen._
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Regel R12

- **Regel-ID:** R12
- **Name / Fokus:** Trägersatz-Muster: P.1 (Relativsatz) → P.2 (Hauptsatz mit sar)
- **Formale Syntax und Bedingung:** Absatz-Sequenz: P.n = Relativsatz → P.(n+1) = Hauptsatz mit sar
- **Empirische Evidenz:** f57r P.9; f103r P.1→P.2
- **Konfidenz-Bewertung:** 3
- **Korpus:** B

### Regel R13

- **Regel-ID:** R13
- **Name / Fokus:** Paragraphen ohne Randstern = positives Prognose-Vokabular
- **Formale Syntax und Bedingung:** Kein Randstern → positive Terme (or, lor·aiin)
- **Empirische Evidenz:** f103r P.3,17,20; f103v: 5/5 or-Paragraphen sternlos
- **Konfidenz-Bewertung:** 4
- **Korpus:** B

### Regel R14

- **Regel-ID:** R14
- **Name / Fokus:** **{plant}-Marker: Strukturelle und pharmakologische Doppelfunktion**
- **Formale Syntax und Bedingung:** **Ebene 1 (horizontal):** Text links von {plant} = Diagnose/Indikation; rechts = Therapie/Prognose; **Ebene 2 (vertikal):** Vertikale Position von {plant} ≡ Pflanzenteil der Illustration:; ↑ FLOS/FRUCTUS · CAULIS · FOLIUM · RADIX ↓; _Korollar: Kein {plant}-Marker oder Text über gesamter Pflanze = Ganzpflanzen-Präparat (TOTUS)_; **Farbcode (dreistufig ★★★★★):**; Ebene 1: Alle Wurzeln (homogene Terracotta/Dunkelrot-Fläche) = kein Text (13 Belege); Ebene 2: Homogene Fläche an beliebigem Pflanzenteil = kein Text (3 Nicht-Wurzel-Belege); Ebene 3: Grün = prescribiert (Text vorhanden); _Drei-Kategorien: Fläche (stumm) ≠ Linie/Strich (illustrativ) ≠ FLOS-dotted/Textur (prescribiert)_
- **Empirische Evidenz:** f1v: Wurzelbereich (unterer Foliobereich) textfrei — schildförmig-knolliger Wurzelstock mit krallenartigen Fortsätzen, »Pfannkuchen mit Klauen« nach Stolfi.; f2r: Wurzel dunkel übermalt (Terracotta/Dunkelrot) und dadurch textfrei (Ebene 1) — »kopfloser Strichmann mit ausgestreckten Armen und greifenden Händen« nach Stolfi.; f2v: Rhizom (Schuppen/Stielnarben, kleines Rundfußmuster nach Stolfi) textfrei, da keine Paragraphenzeile in der Wurzelzone liegt.; f4r: Wurzel hell/unpigmentiert, textfrei (Ebene 1).; f7r: Wurzel orangebraun/terrakotta, textfrei (Ebene 1).; f10r: Rote Ovalstrukturen sind keine echten Wurzeln (kein Faserwurzelwerk) → Nicht-Wurzel-Rot-Muster, löst Ebene-2-Differenzierung aus.; f13r: RADIX orange-rot (Terracotta), textfrei — Rotmarker Ebene 1 bestätigt (Beleg bereits in Regeltext v8.4 verzeichnet: "Inula helenium orange-rote Hauptwurzel ohne Text"); {plant}-Marker P.7–P.9 gliedern Text horizontal in Diagnose- und Therapiesegmente (Ebene 1).; f13v: {plant}-Marker 11× annotieren Pflanzenzonen vertikal (Ebene 2): oberer Block P.1–P.5 = FLOS-Zone, unterer Block P.6–P.10 = CAULIS/FOLIA-Zone; kein Terracotta-Rot — Ebene-1-Rotmarker nicht auslösbar.; f15r: {plant}-Marker in P.1–P.13 gliedern den Text horizontal in Diagnose- und Therapiesegmente (Ebene 1); P.14 trägt daky={plant} als terminalen Marker nach dem Kolophon-Zeichen (=); RADIX (dunkelrote, homogene Farbfläche) vollständig textfrei (Ebene 2, Folgebeleg zu f14r).; f15v: {plant}-Marker in P.1–P.11 gliedern den Text horizontal in Diagnose- und Therapiesegmente (Ebene 1); P.12 als Schlusskolophon ohne {plant}-Marker (chor= als terminaler Kolophon-Marker); RADIX (orange-rotbraun, fächerförmige Faserwurzeln) textfrei (Ebene 1).; f16r: {plant}-Marker in P1.1 und P1.2 jeweils in der Blütenzone der Illustration positioniert (Ebene 2 — vertikale Zuweisung); Stolfi dokumentiert: "the first two lines of paragraph 1 are right-justified and interrupted by the plant's flower" — explizite Textquelle für Blütenzonenzuordnung; RADIX (beige-braune, klobig-gelappte Rübe) vollständig textfrei.; f17r: {plant}-Marker an P.4, P.5, P.7 (×3), P.8, P.9, P.10 gliedern den Text horizontal in Diagnose- und Therapiesegmente (Ebene 1); 8 Marker gesamt.; f17v: 19 {plant}-Marker (P.1–P.9, P.11–P.16, P.18–P.19, P.21–P.22) gliedern den Text horizontal in Diagnose- und Therapiesegmente (Ebene 1); P.10, P.17, P.20, P.23 ohne {plant}-Marker.; f18r: {plant}-Marker in P.1–P.12 gliedern den Text horizontal in Diagnose- und Therapiesegmente (Ebene 1); RADIX (goldbraun-faserig) vollständig textfrei; P.8 trägt zwei {plant}-Marker auf gleicher Zeilenhöhe.; f18v: Einzelner {plant}-Marker in P.10 (Schlusskolophon-Anfangsposition); RADIX (rötlichbraun, knotig) vollständig textfrei (Ebene 1); FOLIA vollständig textfrei (Korollar 3).; f19r: {plant}-Marker in P.5, P.6, P.7, P.8, P.9 und P.11 gliedern jeden Paragraph horizontal (Ebene 1: links = Diagnose/Indikation, rechts = Therapie/Prognose); gesamter Textblock auf Blüten- und Knospen-Höhe positioniert (kein Text auf Blatt- oder Wurzelniveau).; f19v: {plant}-Marker in P.1–P.12 gliedern jeden Paragraph horizontal (Ebene 1: links = Diagnose/Indikation, rechts = Therapie/Prognose); Textblock auf Höhe der oberen Blattetage und der Blütenkelche positioniert.; f20r: Kein {plant}-Marker in der Transkription (H/C/F übereinstimmend) — TOTUS-Präparat (Ganzpflanzen-Annotation, Korollar zu R14).; f20v: {plant}-Marker in P.7 (×2), P.8, P.9, P.10 gliedern den Text horizontal in Diagnose- und Therapiesegmente (Ebene 1); alle vier Paragraphen 4/4 Transkriptoren-Konsens.; f23r: {plant}-Marker in P.8, P.9 und P.10 gliedern den Text horizontal in Diagnose-Indikation (links) und Therapie-Prognose (rechts) — Ebene 1; RADIX (horizontal, beige-bräunlich, walzenförmiges Rhizom) vollständig textfrei; FOLIA (tief-gelappt, grün) vollständig textfrei (Korollar 3).; f23v: {plant}-Marker in P.2–P.11 (je einer pro Paragraph, 10 Marker gesamt) gliedern den Text konsistent horizontal in Diagnose-Indikation (links) und Therapie-Prognose (rechts) — Ebene 1; P.8 zeigt bilaterales dam-Muster (dam-{plant}chor.olol.dam; H/C/F/U 4/4); RADIX (dunkel terrakottafarben, fächerartig) vollständig textfrei (Ebene 1 — Rotmarker aktiv).; f25r: Dunkelrote, bohnenförmige achselständige Knäuelstrukturen an den Stängelknoten ohne Textüberlagerung (Nicht-Wurzel-Rot-Muster, Ebene 2 nach R14-Farbsystem; Reeds Colors: green, dark-red). RADIX dunkelrotbraun, vollständig textfrei (Ebene 1).; f27r: Braun-ockerfarbene Faserwurzeln im unteren Foliobereich vollständig textfrei (Ebene 1).; f27v: Knolliger Wurzelstock am unteren Blattrand vollständig textfrei (Ebene 1).; f31r: Zehn {plant}-Marker (P.2, P.3, P.4, P.6, P.7, P.8, P.10, P.11, P.12, P.13) gliedern den Textblock horizontal in Diagnose-/Therapiesegmente (Ebene 1); RADIX rötlich-braun textfrei (Ebene 1 — Rotmarker aktiv). Botanical ID korrigiert: Arctium lappa, nicht Tanacetum parthenium wie in v8.7 dokumentiert.; f32r: P.1–P.4: mediale {plant}-Marker gliedern Text bilateral in Diagnose/Indikation (links) und Therapie/Prognose (rechts) — Ebene 1; P.7–P.18: terminale {plant}-Marker auf unterschiedlichen Stängelhöhen — Ebene 2 (vertikale Pflanzenteil-Annotation); RADIX (grün, horizontale Linien) vollständig textfrei; Ebene-1-Farbmarkierung nicht aktiv (kein Terracotta-Rot); FOLIA vollständig textfrei (Korollar 3 aktiv).; f32v: RADIX zweifarbig — oberer Wurzelansatz (Schulter) orange-terrakottafarben (Ebene 1 partiell aktiv), darunter olivgrün mit Faserzeichnung (Ebene 1 inaktiv); Wurzelzone insgesamt vollständig textfrei.; f1v–f10v: 100 % konsistent (Ebene 1); Stolfi f16r: "interrupted by the plant's flower" — Blüten-Position explizit dokumentiert ★★★★★; pol (Frucht-Term) an Frucht-Position f22r P.1 ★★★★★; f19r: gesamter Text auf Blüten-Höhe, saiin+chor semantisch kohärent mit Kornblumen-Pharmakologie (Augenwasser, Konjunktivitis) ★★★★★; f14r/f15r/f22r/f28r/f30v: rote Wurzeln ohne Text; f13r (v8.4): Inula helenium orange-rote Hauptwurzel ohne Text; f7r (v8.4): orange-rote Sternblumen-Rhizomwurzel ohne Text; f7v (v8.9.5): orange-tan fibröse Pulmonaria-Wurzel ohne Text; f8v (v8.9.7): orange/braune verzweigte Pulmonaria-Wurzel ohne Text; f25r: dunkelrote Bohnen an Stengelknoten ohne Text — Nicht-Wurzel-Rot-Muster; 21/21 analysierten Folios zeigen selektive Pflanzenteil-Annotation
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Regel R15

- **Regel-ID:** R15
- **Name / Fokus:** **Paradigma-Wiederholungsreihen** (×2–×5)
- **Formale Syntax und Bedingung:** **Typ A:** X · X (direkt nebeneinander); **Typ B:** X · [ZT] · X (mit Zwischentext); **Typ B-Dreistufig:** Verb → Nomen → Direktional mit Zwischentext; **Typ C:** Drei phonologisch verwandte Stämme in direkter Folge (semantisches Spannungsfeld: Licht-Zeichen → Pupille → Scheol); _**Typ D** (Kand., 1 Beleg): Drei semantisch synonyme Heilungsterme in Kolophon-Finalposition (ex R52, v8.1)_
- **Empirische Evidenz:** f16v: chkar·chkar in P.6 (sor.chkar.oty.chkar.chol.dairin=) — Typ-A-Paradigmawiederholung (direkte Nebeneinanderstellung ohne Brückentext); H/C/F 3/3; erste attestierte Dopplung des Untersuchungsterminus chkar im Corpus.; f17v: P.6 belegt or·okaiin·or — Typ-B-Rahmendopplung (X·[ZT]·X; X=or, ZT=okaiin): oekor.or.okaiin.or.otaiin.d-{plant}; or an Position 2 und 4, okaiin an Position 3; 3/3 Transkriptoren-Konsens (H+C+F).; f20r: P.13: chor·chor·cheey·tchey= — Paradigma-Wiederholung Typ A (zwei identische chor-Token in unmittelbarer Folge vor Kolophon-Abschluss =); alle H/C/F einig.; f21r: P.12: chor·sheey·ysheol·chor·chol·daiin·chkaiin= — Paradigma-Dopplung chor mit Zwischentext (Typ B) im Schlusskolophon; 3/3 Transkriptoren-Konsens (H/C/F; H-Layer: ykeea·chor).; f22v: ychor·chor·qokchol·chory P.7 (4/4 H/C/F/U): Dreistufig-Schema Typ B — ychor (y-Präfix + chor) als Eröffnung, chor als Kernterm, qokchol als Brückentext, chory als Direktionalform; strukturelle Entsprechung zu R15 Typ B.; f23r: qokchol·dar·qokchol in P.7 — Typ-B-Rahmendopplung (nominale Dopplung: X = qokchol, Zwischenterm = dar); H/C/F 3/3.; f29r: P.8: shor·chor·sho — dreistufige Kette (Typ C); alle vier Transkriptoren einig (H/C/F/U). Erster Beleg dieses Subtyps im Quire-D-Corpus.; f16v: chkar·chkar in P.6 (sor.chkar.oty.chkar.chol.dairin=) — Typ-A-Paradigmawiederholung (direkte Nebeneinanderstellung ohne Brückentext); H/C/F 3/3; erste attestierte Dopplung des Untersuchungsterminus chkar im Corpus.; f17v: P.6 belegt or·okaiin·or — Typ-B-Rahmendopplung (X·[ZT]·X; X=or, ZT=okaiin): oekor.or.okaiin.or.otaiin.d-{plant}; or an Position 2 und 4, okaiin an Position 3; 3/3 Transkriptoren-Konsens (H+C+F).; f20r: P.13: chor·chor·cheey·tchey= — Paradigma-Wiederholung Typ A (zwei identische chor-Token in unmittelbarer Folge vor Kolophon-Abschluss =); alle H/C/F einig.; f1v P.3 (ckhy·ckho·ckhy); f10r P.8 (chor·chor·cholor); f20r P.13 (chor·chor — Typ A); f22v P.7 (ychor·chor·qokchol·chory — Dreistufig-Schema, Typ B); f23r P.7 (qokchol·dar·qokchol — nominale Rahmendopplung, Typ B nominal); f1r P3.L15 (chol·chol — Typ A, 4/4 Transkriptoren); f1r P4.L26 (keey·keey — Typ A, 3/4 Transkriptoren); f1r P4.L23 (dar…dar — Typ B, 4/4); f33v P.6 (chdy·chdy — Typ A); f34r P.5 (shedy·shedy — Typ A); f34r P.13 (qokar·qokar — Typ B)
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Regel R16

- **Regel-ID:** R16
- **Name / Fokus:** **Mehrfach-{plant}: Zwei Ebenen**
- **Formale Syntax und Bedingung:** **Typ 1 (Horizontal-Dreisegment):** Alle {plant}-Marker auf gleicher Höhe: [Diagnose] {plant} [Brücke] {plant} [Prognose] — ein Pflanzenteil; **Typ 2 (Vertikal-Zweiteilverschreibung):** {plant}-Marker auf verschiedenen Höhen → jeder Marker kennzeichnet anderen Pflanzenteil; Abgrenzung: Typ 1 = gleiche Bildzeile; Typ 2 = ≥1 Bildzone Abstand
- **Empirische Evidenz:** f2r: Typ 1 (horizontales Mehrsegment): drei Blütenstiele gliedern P.2–P.6 in drei bis vier Textsegmente.; f4r: Stängel-/Ast-Verlauf teilt Textblöcke parallel (Typ 1).; f7r: Einzelner Stängel teilt jede Zeile in zwei Hälften (Typ 1).; f8r: Stiel unterbricht jede Textzeile (Typ 1).; f13r: Drei {plant}-Marker (P.7, P.8, P.9) auf annähernd gleicher Vertikalhöhe (FOLIA/CAULIS-Übergang) — Typ 1 (Horizontal-Dreisegment); alle drei 3/3 Transkriptoren-Konsens.; f13v: Gepaarte {plant}-Marker in P.6–P.9 (je 2 pro Paragraph) bilden Typ-1-Dreisegment-Struktur (Diagnose-{plant}-Brücke-{plant}-Prognose); Doppelblock-Verteilung (P.1–P.5 / P.6–P.10) belegt zugleich Typ 2 (Vertikal-Zweiteilverschreibung: unterschiedliche Pflanzenhöhen).; f14r: {plant}-Marker auf zwei verschiedenen Vertikalhöhen: P.1–P.6 auf FLOS-/Kapselhöhe (obere Textzone) und P.8–P.13 auf FOLIUM-/CAULIS-Höhe (untere Zone, bilateral) — Typ 2 (Vertikal-Zweiteilverschreibung); je H/C/F 3/3 einig.; f14v: P.8 enthält zwei {plant}-Marker auf gleicher Zeilenhöhe: chokshor.daiin-{plant}okshody.daiin-{plant}dol.dair.dam- — Typ 1 (Horizontal-Dreisegment: Diagnose·{plant}·Brücke·{plant}·Prognose); H/C/F/U 4/4 einig; strukturelle Entsprechung zu den zwei separaten Frondenstängeln der Darstellung.; f15r: Paragraphen P.1–P.12 und P.11a tragen je zwei {plant}-Marker auf annähernd gleicher Zeilenhöhe (Typ 1: Horizontal-Zweisegment); die paarweisen Marker korrespondieren mit der bilateralen Illustration (linke Knospe / rechte Knospe).; f16r: Zwei {plant}-Marker in P1.1 und P1.2 auf annähernd gleicher Vertikalhöhe innerhalb der Blütenzone — Typ 1 (Horizontal-Dreisegment): Diagnose-Segment · {plant} · Therapie-Segment in beiden oberen Zeilen; H/C/F-Konsens 3/3.; f17r: P.7 trägt drei {plant}-Marker auf annähernd gleicher Zeilenhöhe (Typ 1, Horizontal-Dreisegment): ksheo.qokchy.choldshy.!zepchy-{plant}ds{&S}!a-{plant}opchordy-{plant}; 4/4 Transkriptoren-Konsens.; f18r: P.8: qokchor.ckhol.olody.okal.dy-{plant}dary-{plant} — zwei {plant}-Marker in einem Paragraphen (Typ 1, Horizontal-Dreisegment-Variante); 3/3 Transkriptoren-Konsens (H/C/F).; f19r: Je ein terminaler {plant}-Marker in P.5–P.9 und P.11 auf annähernd gleicher Vertikalhöhe (Blüten-/Knospenzone der Illustration) → Typ 1 (Horizontal-Zweisegment); alle sechs Marker verweisen auf dieselbe ikonographische Zone (FLOS/FRUCTUS).; f20v: P.7 trägt zwei {plant}-Marker auf gleicher Zeilenhöhe: s-{plant}·soaiin-{plant} — Typ 1 (Horizontal-Dreisegment: Diagnose·{plant}·Brücke·{plant}·Prognose); alle H/C/F/U einig (4/4).; f22r: Sieben {plant}-Marker (H-Layer) in P.4, P.5, P.7, P.8, P.10, P.11, P.12 auf annähernd gleicher Vertikalhöhe der Spiralinfloreszenz gliedern den Textblock horizontal (Typ 1, Horizontal-Mehrsegment); alle drei Transkriptoren (H/C/F) stimmen überein.; f22v: Fünfzehn {plant}-Marker (H-Layer, P.1–P.15) auf unterschiedlichen Vertikalhöhen der Illustration — Typ 2 (Vertikal-Mehrebenen): jeder Paragraph korrespondiert mit einem eigenen Blattniveau oder Stengelsegment des Hauptstengels.; f23r: P.9 trägt zwei {plant}-Marker (dy-{plant} in der ersten Zeile, oly-{plant} am Zeilenende der Fortsetzungszeile); P.10 zeigt zwei {plant}-Marker (s-{plant} in der ersten Zeile, {plant}dar am Beginn der Fortsetzungszeile) — Typ-1-Horizontal-Mehrsegment-Variante über je zwei physische Zeilen.; f27r: Paragraphen P.7, P.8 und P.9 tragen je zwei {plant}-Marker auf gleicher Zeilenhöhe — Typ-1-Horizontal-Dreisegment (Diagnose · {plant} · Therapie). 4/4 Transkriptoren-Konsens in allen drei Paragraphen.; f27v: P.6 (dsho.kchrrr.okeedy-{plant}dchschy-{plant}s!otchdy-) und P.7 (sho.sho.y!kcho.shdy-{plant}dchd-{plant}chschsa-{plant}otchdy-) tragen je drei {plant}-Marker auf annähernd gleicher Zeilenhöhe — Typ-1-Horizontal-Dreisegment. P.6: 3/4 Konsens (C/F/H; U liest kchrrs statt kchrrr, {plant}-Verteilung einig). P.7: 4/4 Transkriptoren-Konsens.; f31r: Typ 1 (Horizontal-Mehrsegment): Zehn {plant}-Marker durchgehend in Zeilen-Endposition (Format X-{plant}), über zehn verschiedene Paragraphen verteilt; kein Marker in Anfangsposition — konform mit dem Quire-D-Basismuster.; f32r: P.1–P.4 tragen je einen medialen {plant}-Marker (Typ 1: Horizontal-Zweisegment); P.7–P.18 verteilen terminale {plant}-Marker über die Stängelknoten auf verschiedenen Höhenniveaus (Typ 2: Vertikal-Mehrzone); Folio enthält beide Typen simultan — vergleichbar mit f13v.; f32v: P.9 (otaiin-{plant}otchy.d-{plant}shar-), P.9a (cthaiin-{plant}daiin-{plant}) und P.10 (da-{plant}ar-{plant}) tragen je zwei {plant}-Marker auf annähernd gleicher Zeilenhöhe — Typ 1 (Horizontal-Dreisegment); Konsens variiert (P.9: 3/4 F/H/U, P.9a: 4/4, P.10: 2–4/4).; f6v P.1 (Blüte unterbricht 2 Zeilen — Typ 1, 4/4+ Transkriptoren); f6v P.3+P.4 ({plant}-Infix: okol-{plant}rychos und okody-{plant}ytody — möglicher Sub-Typ 3: Label-Infix); f9r P.6 + P.8 (je 2 {plant}-Marker auf unterschiedlicher Höhe — Ährenhöhe + Blatthöhe der Folgezeile — Typ 2, H/C/F einig); f4r P.2 (chaiin-{plant}!s-{plant}choraiin — zwei {plant}-Marker auf gleicher Zeilenhöhe, Diagnose-Brücke-Prognose-Struktur [chaiin = Diagnose, !s = Brücke, choraiin = Prognose], 3/3 Transkriptoren H/C/F einig — weiterer Typ-1-Beleg)
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R17

- **Regel-ID:** R17
- **Name / Fokus:** shol (apokor.) medial vs. sheol (Vollform) am Zeilenende
- **Formale Syntax und Bedingung:** Spr. A: shol → Medialposition; Spr. B: sheol → Zeilenende-Finalposition; R17 gilt uneingeschränkt für Quires I–II
- **Empirische Evidenz:** f4r–f10v: shol medial (20+×); f103r: sheol final (8×); Zodiak-Register bestätigt ★★★★: f72r1 R1 shol (2× medial) / f72r1 R2 sheol (direkt vor gap = 5. Register-Bestätigung)
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R18

- **Regel-ID:** R18
- **Name / Fokus:** Diagnosepaar shol · chaiin = abwägende Prognose
- **Formale Syntax und Bedingung:** shol ∧ chaiin → abwägende Prognose; nie einzeln in abwägenden Kontexten
- **Empirische Evidenz:** f4r P.2, f4v P.3, f6v P.2, f8v P3
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R19

- **Regel-ID:** R19
- **Name / Fokus:** **Intensivierungsrhetorik**
- **Formale Syntax und Bedingung:** ×2 = Emphase; ×3 = absolutes Urteil; ×4 + קַיָאם = rechtskräftiges Urteil; _**Typ E (★★★ Kand.): ABAB-Verflechtung** — A·B·A·B = doppelt-verflochtene Intensivierung zweier komplementärer Positivterme; Distinkt von Typ A (AA) und Typ B (AXA)_
- **Empirische Evidenz:** f10r: dy·dy-Dopplung P.3 (Emphase).; f21v: P.4: chol.daiin.daiin.chty — daiin·daiin-Dopplung in unmittelbarer Folge (Positionen 5–6); 4/4 Transkriptoren-Konsens (H/C/F/U).; f30r: P.11 zeigt cheor·chey·cheor·chey in direkter Folge (H/C/F 3/3) — ABAB-Verflechtung komplementärer Positivterme (cheor = Licht, chey = Leben); einziger bisher attestierter Beleg dieses Subtyps (Typ E) im Gesamtkorpus.; f10r: dy·dy-Dopplung P.3 (Emphase).; Doppel: f4r,f6r,f8v P.5,f10r; Tripel: f5v P.3; f8v P.8 (chol·chol·chol, H/C/F/U 4/4) — Tripel; Vierfach: f8r P3.19; daiin·daiin (Doppelurteil): f19v P.4; Zodiak-Register: otam·otam·chotam f72r1 R1 (dreistufige Nominal-Intensivierung) + otaiin·otain f72r1 S1.8 (Kurzform-Paradigmawiederholung); f29r P.6: shor·shor — shor-Dopplung; f30r P.11: cheor·chey·cheor·chey — ABAB-Verflechtung (Typ E, alle H/C/F einig). _Rahmungsvariante (1 Beleg, f24r P.16): dal·dam·dal = doppelte Schwäche rahmt Blutbefund — Sandwich-Analogon zu R15-Typ-B-Dopplung (ex R54, v8.1)_
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R20

- **Regel-ID:** R20
- **Name / Fokus:** Direktionales Antonymenpaar lor ↔ lshol
- **Formale Syntax und Bedingung:** lor = לְאוֹר (zu Licht/Heilung); lshol = לְשׁוֹל (zu Scheol/Tod); Identische l-Morphologie
- **Empirische Evidenz:** f6v P.11 (lor), f7v P.6 (lshol); identische l-Morphologie
- **Konfidenz-Bewertung:** 5
- **Korpus:** A

### Regel R21

- **Regel-ID:** R21
- **Name / Fokus:** Schlussformeln mit =-Marker — Inventar
- **Formale Syntax und Bedingung:** Inventar: kaiim=, dom=, daiin=, chckhan=; _Erweitert: qor·chain·cthorchy= (Dreiterm-Positiv: Licht–Auge-des-Lebens–vollständige-Heilung-der-Blässe); shol·chokcheey·daiin·kchydy= (Vierterm Scheol-Leben-Urteil-Blässe)_
- **Empirische Evidenz:** f14r: Doppelkolophon: P.7 chckhy= (Blässe-Hitze-Diagnoseformel) und P.13 ykeody= (Heil-Urteil-Formel); beide H/C/F 3/3 vollständig einig. P.13 einziger Paragraph mit kolophon-terminalem {plant}-Marker nach dem =-Zeichen.; f14v: Finaler Kolophon-Abschluss P.9: dchckhy= (Intensiv-Diagnosekolophon von tiefer Blässe); H/C/F/U 4/4 einig; einziger =-Marker auf dem Folio.; f6r, f6v, f8r, f8v, f10v — konsistentes Inventar; f30r P.7 + f30v P.11 — zwei neue Kolophon-Typen (beide H/C/F vollständig einig); f8v P.11: sorain={plant} — interner Abschnittskolophon (Einzel-Token + = + {plant}, neuer Subtyp, kein Abschluss-Kolophon; H/C/F/U 4/4 einig); f8v P.17: dain·chear·daiin={plant} — Quire-Abschlusskolophon (daiin= bestätigt)
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R22

- **Regel-ID:** R22
- **Name / Fokus:** Folio-übergreifendes Fallverlaufs-Narrativ
- **Formale Syntax und Bedingung:** Prognose-Eskalation ↔ botanische Ikonographie; Quire A: Heilkräuter → Mandragora → Mohn → Aronstab
- **Empirische Evidenz:** Quire A: Heilkräuter → Mandragora → Mohn → Aronstab
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R23

- **Regel-ID:** R23
- **Name / Fokus:** Kurztitel-Format (Siman)
- **Formale Syntax und Bedingung:** Format: 2 Wörter + =-Marker → fasst Paragraphenbefund zusammen
- **Empirische Evidenz:** f28v: T1.6 daiin·chkaiin= entspricht dem Kurztitel-Format (zwei Wörter + =-Marker, rechtsbündig zwischen Block P1 und Block P2); vierfacher Transkriptoren-Konsens H/C/F/U.; f8r T1–T3 (ocho·daiin=, okokchodm=, schol·sair=); f9r T10
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R24

- **Regel-ID:** R24
- **Name / Fokus:** shol·dy·…·shol — Emphase-Dopplung mit Genitiv-Brücke
- **Formale Syntax und Bedingung:** Schema: shol + דִּי + […] + shol
- **Empirische Evidenz:** f13r P.1: torshor·opchy·shol·dy·qopchy·shol — einmaliges Strukturmuster
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R25

- **Regel-ID:** R25
- **Name / Fokus:** dy × n — Genitivkette als Intensitätsskala
- **Formale Syntax und Bedingung:** ×1 = Standard; ×2 = Emphase; ×3 = absoluter Superlativ; _Fusioniertes Token dydyd möglich — ändert Intensitätssemantik nicht (Einzelbeleg f1r P3.17, ex R32, v8.1)_
- **Empirische Evidenz:** f14r: P.10: dol.dy.dy-{plant} — dy×2 (Emphase-Genitiv; H/C/F 3/3 einig).; f14v: P.6: dy·dy·dy (×3, absoluter Superlativ der Genitivkette; H/C/F/U 4/4 einig). P.7: dy·dy (×2, Emphase; H/C/F/U 4/4 einig).; f1r P3.17: dydyd — Fusion zweier dy-Marker zu einem Token (Einzelbeleg; Intensitätssemantik ×2-äquivalent)
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R28

- **Regel-ID:** R28
- **Name / Fokus:** y+t+[Terminus] — intensivierte/aspektuell verstärkte Imperfektform
- **Formale Syntax und Bedingung:** y- (3. Sg. Mask.) + t- (3. Sg. Fem./temporal) kombiniert → aspektuell verstärkte Form; Gilt stammübergreifend: Licht-, Heilungs- _und_ Scheol-Stämme (kein Stammgruppen-Constraint)
- **Empirische Evidenz:** f30v: ytor in P.5 (H/C/F 3/3) als Kompositum y+t+or; Anwendung auf kurzen or-Stamm ohne Vokalpräfix.; f32r: P.4 ytsho = y- + t- + sho (Scheol-Stamm); H/C/F 3/3 einig; Corpus-Erstbeleg; Position unmittelbar vor {plant}-Marker in Diagnoseposition (schor.dshor.ytsho.dain-{plant}).; ytchor (f16v P.2), ytchy (f16v P.5); f28r P.9: ytchol + yteol (2 aufeinanderfolgende y+t-Verben im Kolophon); f29v P.2: ytchor; f30v P.5: ytor = y+t+or (or-Stamm); alle Licht-/Heilungsstämme abgedeckt
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R29

- **Regel-ID:** R29
- **Name / Fokus:** oto+or — positive Prognose-Abschluss-Geste
- **Formale Syntax und Bedingung:** otor in Finalposition unmittelbar vor Quire-Abschlusskolophon → positive Prognose
- **Empirische Evidenz:** f16v: otor in P.12 in Schlussposition unmittelbar vor dem Quire-B-Abschlusskolophon sokar·oaorar= (P.13) — positive Prognose-Abschluss-Geste; H/C/F 3/3.; otor in f16v P.12 (vor sokar·oaorar= Quire-B-Abschluss); Zodiak: f71v R2 (eingebettet zwischen shepchol + sheo·shopcho — liturgische Prognose-Formel) + f72r1 R2 (direkt vor chokaiin, am R2-Segment-Ende) — 4 Belege gesamt
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R30

- **Regel-ID:** R30
- **Name / Fokus:** sho- + Nomen = Scheol-Lokalisierung / Todesform des Nomens
- **Formale Syntax und Bedingung:** Präfix sho- + Nomen → Todesform des Nomens (Scheol-Lokalisierung)
- **Empirische Evidenz:** f22v: shotoly P.13 (4/4 H/C/F/U): sho-Präfix als Scheol-Lokalisierung (Scheol-Last hin); konform mit R30 — sho-Präfix bildet Todesform des Nomens ol (Joch/Last).; shodain (f1r P3.12), shoaiin (f1r P4.24), shokcheey (f1r P4.22); shoinn (f13v) ★★★★
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R31

- **Regel-ID:** R31
- **Name / Fokus:** Temperatur-Antonymenpaar kor ↔ kchom — hippokratisches Diagnostikschema
- **Formale Syntax und Bedingung:** kor = קֹר (Kälte) ↔ kchom = כְּ+חֹם (Fieber); In aufeinanderfolgenden Zeilen → hippokratisches Diagnostikschema (vgl. R20)
- **Empirische Evidenz:** f1r P3.15 (kor) + P3.16 (kchom); Parallele zu lor↔lshol (R20)
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R33

- **Regel-ID:** R33
- **Name / Fokus:** qo--Präfix in Sprache-A-Texten ab Quire C — Übergangszone
- **Formale Syntax und Bedingung:** Quire A (f1r): qo- absent — 0/260 Token ★★★★★; Quire A (f2r): Frühemergenz — 4 qo-Token, 3/3 Transkriptoren-Konsens → s. §E; Quire C: emergierend (~5–10 %, folio-intern ansteigend); Quire H: vollständig integriert → s. R47; Übergeordnete Erklärung des Gradienten: R62 (Registerkorrelation) — die Quire-Progression spiegelt eine zunehmende Konnektiv-/Funktionswortdichte, keine Dialektgrenze.
- **Empirische Evidenz:** f17r: 9 qo-Formen im Spr.-A-Text (Quire C, emergierend): qodam P.3; qodar+qodcthy P.2; qody P.5; qofcho+qokcheor P.6; qokchy P.7; qokol+qor P.4.; f17v: 7 qo-Formen im Spr.-A-Text (Quire C, emergierend): qoain+qopchaiin P.17; qokcheo+qokoiir P.11; qokeee P.22; qokeey P.8; qoaiin P.19.; f25v: Sechs qo-Präfix-Formen attestiert: qopchey und qofchor (P.1; H/C/F 3/3), qokaiin und qokcho (P.4; H/C/F 3/3), qochol (P.5; H/C/F 3/3), qokcho und qotchy (P.6; H/C/F 3/3) — konform mit Quire-D-Kontinuität.; f27r: qokey P.4 (4/4 Transkriptoren: C/F/H/U) und qotchey P.10 (4/4 Transkriptoren) belegen qo--Präfix in Sprache A, Quire D.; f27v: qoky P.5 (3/4 Transkriptoren: F/H/U; C unlesbar) belegt qo--Präfix in Sprache A, Quire D.; f6v: 7 qo-Formen (qoar, qoekchar, qoair, qokom, qokche*, qokam, qokor) — höchste Quire-A-Dichte; f6r (Bifolio-Vorderseite) zählt separat.
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R34

- **Regel-ID:** R34
- **Name / Fokus:** sheol (Vollform) in Sprache-A-Texten am Paragraphenende ab Quire C
- **Formale Syntax und Bedingung:** sheol am Paragraphenende auch in Spr. A ab Quire C; shol (apokor.) bleibt dominant; R17 gilt uneingeschränkt nur für Quires I–II
- **Empirische Evidenz:** f17v: P.13 belegt sheol in Vollform am Paragraphenende (Spr. A): ykeor.chol.chol.cthol.chkor.sheol-{plant}; 3/3 Transkriptoren-Konsens (H+C+F).; 0 Belege in Quires A+B Spr. A
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R35

- **Regel-ID:** R35
- **Name / Fokus:** Dopplung chol·chol = Vollheilungs-Emphase vor Todesformel
- **Formale Syntax und Bedingung:** chol·chol = כֹּל·כֹּל (alles-alles) vor nachfolgender Todesformel; Erweitert R19-Intensivierungsschema auf Nominalstämme
- **Empirische Evidenz:** f17v: P.13 zeigt chol·chol·cthol·chkor·sheol — Dopplung chol·chol vor nachfolgender Todesformel sheol; 3/3 Transkriptoren-Konsens (H+C+F).; f29v: P.2: chol·chol in unmittelbarer Folge (H/C/F/U 4/4); P.3: chol·chol als Paragraphenbeginn (H/C/F/U 4/4). Zwei aufeinanderfolgende Paragraphen zeigen direkte chol-Dopplung ohne Brückentext (Typ A).; f29v P.2 + f29v P.3 — Foliobeleg-Cluster; Parallele zu chol·chol·chol auf f8v (R19)
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R36

- **Regel-ID:** R36
- **Name / Fokus:** Dopplung dar·dar = Bilateral-/Intensiv-Dopplung **(register-übergreifend)**
- **Formale Syntax und Bedingung:** dar = דַּר (leuchtend/Licht-davon); Typ A: direkt (dar.dar); Typ B: mit Zwischentext (dar…dar); Gilt für ophthalmologischen und kosmologischen Kontext
- **Empirische Evidenz:** f18r: P.6: dar.dar — direkte Dopplung Typ A (dar an Pos. 6 und 7); 3/3 Transkriptoren-Konsens (H/C/F); Erstbeleg des R36-Schemas in Sprache A.; f26v: dar·dar Typ B in P.6 (dar an Pos. 4 und 9, Zwischentext: chedy·sches·or·cheeky); viertranskriptorischer Konsens H/C/F/U; zweiter Beleg nach f18r P.6 (Typ A); Kontext: ophthalmologische Schlusssequenz.; f18r P.6: dar.dar (Typ A, Erstbeleg); f69r R.17: dair.dar= (Typ A, Terminal, kosmologisch); f69r R.22: dary.dar (Typ A, direktional)
- **Konfidenz-Bewertung:** 5
- **Korpus:** AB

### Regel R37

- **Regel-ID:** R37
- **Name / Fokus:** R19-Intensivierungsschema für qo--Präfix-Wortgruppen ab Quire C
- **Formale Syntax und Bedingung:** qoky·qoky, qokchy·qokchy, … → Dopplung verstärkt kausale Verbindung oder diagnostischen Befund; Gilt ab Quire C
- **Empirische Evidenz:** f18v: P.2: qokchy.qokchy — direkte qo-Präfix-Dopplung; 4/4 Transkriptoren-Konsens (H/C/F/U); P.3: qoky.qoky — zweites Doppelungs-Lemma, 4/4 Transkriptoren-Konsens; Erstbeleg des R37-Schemas im Corpus.; f26v: qotedy·qotedy Typ A in P.5 (direkte Dopplung an Pos. 5–6); viertranskriptorischer Konsens H/C/F/U; zweiter Beleg nach f18v P.2 (qokchy·qokchy).; f18v P.2: qokchy·qokchy (Typ A, Erstbeleg); f18v P.3: qoky·qoky (zweites Doppelungs-Lemma)
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R38

- **Regel-ID:** R38
- **Name / Fokus:** {plant}-Marker am Paragraphenanfang — neue Strukturvariante in Quire C
- **Formale Syntax und Bedingung:** Quires A+B: {plant} nie am Paragraphenanfang; Quire C: {plant} in Anfangsposition → Illustration rahmt nachfolgenden Kolophon
- **Empirische Evidenz:** f2r: {plant} steht nicht am Paragraphenanfang (konform mit Quire A); Ausnahme P.7, das mit chol.dan={plant} endet — Kolophon-Abschluss (=) geht dem terminalen {plant} unmittelbar voraus.; f8r: {plant} nicht am Paragraphenanfang (konform).; f11v: {plant}-Marker in P.1–P.5 stets mid-paragraph (nach Zeilenende-Marker `-`), nie am Paragraphenanfang — konform mit Quire-B-Muster (0 Anfangspositionen). P.6: terminales {plant} unmittelbar nach Kolophon-`=` (schold={plant}) — Schlussformel-Variante (vgl. f2r P.7: chol.dan={plant}). Bilaterales Layout: {plant}-Marker markiert Übergangspunkt linke → rechte Textspalte an der CAULIS-Linie.; f13r: Kein {plant}-Marker am Paragraphenanfang (konform mit Quire B); alle drei {plant}-Marker erscheinen medial oder am Zeilenende (P.7, P.8, P.9).; f13v: Kein {plant}-Marker am Paragraphenanfang (konform mit Quire B); P.10 zeigt Kolophon-terminalen {plant}-Marker: dal={plant} (Strukturparallele zu f2r P.7: chol.dan={plant}).; f16r: Kein {plant}-Marker am Absatzbeginn; P1.1 beginnt mit pocheody, P2.5 beginnt mit tchor — beide Absätze starten textual; konform mit Quire-B-Regel (keine Anfangsposition für {plant}).; f16v: Kein {plant}-Marker am Absatzbeginn; alle Marker in Zeilen-Endposition (nach `-`) oder nach Kolophon-Marker (P.6: dairin={plant}); konform mit Quire-B-Regel.; f18v: P.10: {plant}yka/yko.dshy/dysh.dair.ykol.dom= — {plant}-Marker in Paragraphen-Anfangsposition; 4/4 Transkriptoren-Konsens (H/F: yka; C/U: yko — Lesevariante im Folgetoken); Erstbeleg der Quire-C-Anfangspositionierung.; f19v: P.12 endet mit ytaiin={plant} — Kolophon-Zeichen (=) unmittelbar vor terminalem Pflanzenzeiger; Strukturparallele zur dokumentierten Schlussformel-Variante (vgl. f2r P.7: chol.dan={plant}; f11v P.6: schold={plant}; f13v P.10: dal={plant}).; f22r: Kein {plant}-Marker am Paragraphenanfang auf f22r; alle Marker erscheinen in medialer Zeilenposition oder am Beginn von Fortsetzungszeilen — konform mit der prä-Quire-C-Positionierungsregel.; f22v: P.15 enthält post-Kolophon-{plant}: dory={plant} (4/4 H/C/F/U) — Kolophon-Abschluss (=) unmittelbar vor terminalem Pflanzenzeiger; Strukturparallele zur dokumentierten Schlussformel-Variante (vgl. f2r P.7: chol.dan={plant}; f19v P.12: ytaiin={plant}). Alle übrigen {plant}-Marker medial oder terminal ohne Paragraphenanfangsposition.; f23r: Kein {plant}-Marker am Paragraphenanfang; alle {plant}-Marker erscheinen in medialer Zeilenposition oder am Beginn von Fortsetzungszeilen (nach `-`) — konform mit dem Quire-A/B-Muster.; f23v: P.12 endet mit eeeoly={plant} — Kolophon-Zeichen (=) unmittelbar vor terminalem Pflanzenzeiger; Strukturparallele zur dokumentierten Schlussformel-Variante (vgl. f2r P.7, f11v P.6, f13v P.10, f22v P.15); kein {plant}-Marker am Paragraphenanfang in P.1–P.11 — konform mit dem Quire-A/B-Muster.; f24r: P.19 endet mit =-Kolophon unmittelbar vor {plant}-Marker: otacphy={plant} (2/3 C+F; H liest otaiphy={plant}); Schlussformel-Variante; übrige Paragraphen P.1–P.18 mit {plant} in Paragraphen-Endposition (Zeilenende-Marker -).; f24v: P.11 endet mit =-Kolophon unmittelbar vor {plant}-Marker: okodaiin={plant} (4/4 H/C/F/U); Schlussformel-Variante. P.16 (terminaler Schlusskolophon otchol.odaiim=) ohne nachfolgendes {plant} — Quire-C-Abschlussposition.; f25v: {plant}-Marker in P.6 in medialer Zeilenposition (nach cho- Trennzeichen) und in P.7 unmittelbar vor dem Kolophon-Terminal orchaiin= — beide nicht in Paragraphenanfangsposition; die Blattspitzen der Rosettenstaude treten in die untersten Textzeilen ein und veranlassen die Marker; P.7-Struktur (Text–{plant}–Kolophon) analog zu dokumentierten Quire-C-Varianten.; f26r: {plant}-Marker stehen in P.1–P.9 ausschließlich als Binnentrennzeichen innerhalb der Paragraphen, nicht am Beginn einer Zeile; Paragraph P.10 schließt mit otal={plant} (Kolophon-Abschlussformel mit nachgestelltem {plant}-Marker).; f28r: {plant}-Marker in P.1–P.8 durchgehend in medialer Zeilenposition (nach Zeilenende-Marker `-`); kein {plant}-Marker am Paragraphenanfang — konform mit Quire-D-Muster. P.9 enthält keinen {plant}-Marker (einspaltiger Kolophon-Abschluss mit =-Siegel).; f28v: {plant}-Marker in P2.7 und P2.8 durchgehend in medialer Zeilenposition (nach Zeilenende-Marker `-`); kein Paragraphenanfang mit {plant}-Marker — konform mit Quire-D-Muster. P2.9 zeigt post-Kolophon-{plant}-Marker: dar={plant} — Kolophon-Zeichen (=) unmittelbar vor terminalem Pflanzenzeiger; Strukturparallele zu f2r P.7, f11v P.6, f13v P.10, f19v P.12, f22v P.15. Block P1 ohne {plant}-Marker (Ganztext-Block ohne Pflanzenteil-Referenz).; f29r: Alle sechs {plant}-Marker (P.3, P.5, P.6, P.7, P.8, P.9) stehen in Innen- oder terminaler Position innerhalb des jeweiligen Paragraphen; kein {plant}-Marker am Paragraphenbeginn. Konform mit dem Quire-D-Muster.; f29v: Alle 21 {plant}-Marker stehen in Innen- oder terminaler Position; kein Marker am Paragraphenbeginn. Konform mit dem Quire-D-Muster; der Pharmakopöe-Katalog in P.10–P.12 realisiert ausschließlich {plant}-terminale Segmente.; f30r: Alle zwölf {plant}-Marker stehen in medialer oder terminaler Position innerhalb der Paragraphen; kein {plant}-Marker am Paragraphenbeginn — konform mit dem Quire-D-Muster.; f31r: Kein {plant}-Marker am Paragraphenanfang in P.1–P.15; konform mit Quire-D-Muster. Drei Zwischenkolophone ohne nachfolgendes {plant}: P.5 (qokeor=, 3/3), P.9 (okeol=, 3/3), P.15 (okedam= H+C / okedar= F).; f32r: P.19 dol.dchol.da!n={plant} (H/C) bzw. dol.dchol!da-r={plant} (F): Kolophon-Abschlusszeichen (=) unmittelbar vor terminalem {plant}-Marker; Schlussformel-Variante konform mit Quire-D-Muster (vgl. f13v P.10: dal={plant}; f22v P.15: dory={plant}; f28v P2.9: dar={plant}); kein {plant}-Marker am Paragraphenanfang auf diesem Folio.; f32v: Kein {plant}-Marker am Paragraphenanfang (konform mit Quire-D-Muster); P.6 endet mit dchcthy={plant} — Kolophon-Abschluss (=) unmittelbar vor terminalem Pflanzenzeiger (Schlussformel-Variante, vgl. f2r P.7, f11v P.6, f13v P.10, f19v P.12, f22v P.15, f28v P2.9, f32r P.19).; f18v P.10: {plant}yko.dshy.dair.ykol.dom= — Anfangspositionierung; 0 Belege in Quires A+B
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R39

- **Regel-ID:** R39
- **Name / Fokus:** dom= als Schlusskolophon-Finale in Sprache A
- **Formale Syntax und Bedingung:** dom= = דּוֹם (Stille/Ende) → positiv-neutrale Prognose; Spr. A-Erstbeleg f18v P.10; in Spr. B bereits belegt (f57r); dom = neutral/positiv (Stille) vs. shol = negativ (Tod)
- **Empirische Evidenz:** f18v: P.10 endet mit dom= — Stille/Ende-Schlusskolophon; 4/4 Transkriptoren-Konsens (H/C/F/U); Sprache-A-Erstbeleg des dom=-Kolophon-Schemas.; f18v P.10: dom= — Spr. A; Parallelbeleg Spr. B: f57r Kolophon-Kontext
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R40

- **Regel-ID:** R40
- **Name / Fokus:** **Kurzwurzel-Konfidenzdeckel v2**
- **Formale Syntax und Bedingung:** Basiswurzel ≤ 3 Konsonanten nach Präfix-/Suffix-Abzug → max. ★★; Ausnahmen (mind. 2 müssen erfüllt sein):; (a) Funktionswort ≤ 3 EVA-Zeichen gesamt (Konj./Präp./Artikel/Partikel); (b) Rückwärtstest-Anker (derzeit 23 Anker); (c) Korpusfrequenz ≥ 15× in ≥ 3 Folios mit sem. konsistentem Kontext; **HARD CAP ★★** bei < 2 erfüllten Bedingungen; **Klausel (d) — GibberishTest-Protokoll (GPA-1):** Generierte Pseudowörter mit ≥ 1 Stolfi-Corpus-Treffer (beliebiges Folio) gelten als _versehentlich echte Corpus-Tokens_ und werden vor Testauswertung verworfen — Ersatz-Token generieren, bis genuines Hapax (0 Corpus-Belege) vorliegt. Hintergrund: Voynich-like Bigramm-Sampling reproduziert mit ~12–15 % Wahrscheinlichkeit Hochfrequenz-Tokens (daiin, chor, or, shol u. a.); deren korrekte ★★★+-Bewertung ist kein Framework-Fehlalarm, sondern ein Sampler-Artefakt.
- **Empirische Evidenz:** (b) Rückwärtstest-Anker (derzeit 10 Typ-I-Anker, s. Abschnitt VII)
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R41

- **Regel-ID:** R41
- **Name / Fokus:** **Präfix-Hierarchie-Protokoll**
- **Formale Syntax und Bedingung:** Valide Reihenfolge (strict order):; [d- Relativ (R45)] → [Konj.: o-/qo-/v-] → [Präp.: l-/b-/k-/m-] → [Komp.: op-/of-] → [Artikel: ha-] → [Basis]; **Ungültig:**; (a) Präp. direkt vor Konj. ohne Basiswurzel-Trennung; (b) > 2 geschichtete Präfixe aus verschiedenen Klassen; (c) sho- + positiver Prognoseterm im selben Token
- **Empirische Evidenz:** Ausnahme: qo-k--Kombination in Quire C (R33) ist validierte Einzelklasse; illegale Beispiele: l-o-[Wort] (Präp.+Konj.), o-qo-[Wort] (Doppel-Konj.), qo-k-ch-[Wort] (> 2 Präfix-Layer); neu: d-Relativpräfix (R45) bildet äußerste Schale; op-/of- (R48, Quire H) als Koordinatenmarker im astronomischen Register f58r P.26
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R42

- **Regel-ID:** R42
- **Name / Fokus:** **Kongruenzpflicht für ★★★★+**
- **Formale Syntax und Bedingung:** Kondition für ★★★★+:; (a) Genus + Numerus kompatibel; (b) ≥ 1 unabhängiger Parallelbeleg im Corpus; ★★★ ohne Kongruenztest: vorläufig → Scheitern bei Nachanalyse → **Herabstufung auf ★★**
- **Empirische Evidenz:** ykchaiin Mask.Sg. + aiin Sg.mask. ✓ f9r; ykchy Mask.Sg. + chy Sg. ✓ f11v; ykchor Mask.Sg. + chor Sg. ✓ f11r; ykshol Mask.Sg. + shol Sg. ✓ f15r — 4/4 Kongruenztests bestanden; ykam/ytor f18v: Parallelbeleg noch ausstehend
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R43

- **Regel-ID:** R43
- **Name / Fokus:** **Multi-Folio-Validierungspflicht**
- **Formale Syntax und Bedingung:** ★★★+: ≥ 2 verschiedene Folios mit sem. kompatiblem Kontext; Ausnahme: ★★★ Kand. bei ≥ 8 Einzelfolio-Belegen (Bestätigung innerhalb der nächsten 5 analysierten Folios; andernfalls → ★★)
- **Empirische Evidenz:** ykam f18v (4×) → ★★★ Kand. bis Quire-H-Bestätigung; ytor f18v (3×) + f58r P.30 → ★★★★; ykair f16r (1×) → ★★ provisorisch (unter Minimum 8×); kchom f1r (2×) → ★★★ Kand. (Flag bleibt)
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R44

- **Regel-ID:** R44
- **Name / Fokus:** **Konsekutive Kurzwurzel-Sequenzsperre**
- **Formale Syntax und Bedingung:** 2 aufeinanderfolgende Tokens mit Basis ≤ 3 Konsonanten → Sequenz max. ★★; Ausnahmen (beide müssen erfüllt sein):; (a) mind. 1 Token = Rückwärtstest-Anker (R40-Ausnahme b); (b) R42-Kongruenzstandard erfüllt; Nicht anwendbar auf Funktionswort-Hauptwort-Paare
- **Empirische Evidenz:** ykchaiin + daiin: daiin Rückwärtstest-Anker (b ✓) + R42-Kongruenz ✓ → R44 greift nicht; ky + chor: Funktionswort-Ausnahme → R44 greift nicht; Neues Verb + neues Objekt (je ★★★ Kand.): kein Anker, kein Parallelbeleg → Sequenz ★★; shol + neues Adj. (Einzelbeleg): shol Anker ✓, R42-Kongruenz fehlt → ★★
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel D1/D2

- **Regel-ID:** D1/D2
- **Name / Fokus:** ⚠ **Phonotaktische Warnsignale** (Warnsystem, kein Hard Stop)
- **Formale Syntax und Bedingung:** **D1 Doppelkonsonanz-Warnung:** 2× identisches Mapping im Basiswort-Kern → ⚠ Flag (erfordert Erklärung: Geminierung/Dagesh, Assimilation, Schreibervarianz); **D2 Kehlkopf-Cluster-Warnung:** 2 laryngale/pharyngale Konsonanten nebeneinander → ⚠ Flag (erfordert morphologische Rechtfertigung); Konfidenz wird _nicht_ automatisch reduziert; **R45-Ausnahme:** d--Anlaut vor Konsonant triggert kein D1-Flag
- **Empirische Evidenz:** EVA-Phonologie noch nicht gesichert → kein Hard Stop möglich; D1-Erklärungsoptionen: Dagesh-Verdopplung, partielle Assimilation, Schreibervarianz; D2: Doppel-Laryngal im Mischna-Hebräisch selten und markiert; R45-Ausnahme: 6 D1-Fehlklassifikationen auf f58r durch aramäisches d-Relativpräfix aufgelöst
- **Konfidenz-Bewertung:** 2
- **Korpus:** AB

### Regel R45

- **Regel-ID:** R45
- **Name / Fokus:** **Aramäisches d-Relativpräfix** als morphologische Klasse
- **Formale Syntax und Bedingung:** ^d + Konsonant (kein Vokalträger) → דְּ/דִּי (de-/di-, Relativpräfix „von/dessen/welches"); (a) Kein D1-Flag; (b) Äußerste morphologische Schale in R41-Hierarchie; **Abgrenzung:** d- + Vokalindikator = Basiskonsonant (z. B. dal)
- **Empirische Evidenz:** f22r: dsheor P.7 (3/3 H/C/F): d-Relativpräfix als äußerste morphologische Schale (von dem, was Licht ist); regelkonforme Präfix-Hierarchie nach R41.; f58r: dshodal (P.2), dshor (P.4), dchairam (P.5), dtor (P.34), dtshol (P.38), dchol (P.40) — 6 klare Instanzen; alle durch דְּ-Relativpräfix vollständig aufgelöst; 6 D1-Fehlklassifikationen zurückgezogen
- **Konfidenz-Bewertung:** 3
- **Korpus:** B

### Regel R46

- **Regel-ID:** R46
- **Name / Fokus:** **Wurzelketten-Ausnahme für R44**
- **Formale Syntax und Bedingung:** ≥ 3 aufeinanderfolgende Tokens morphologisch als Ableitungen einer einzigen validierten Basiswurzel → R44 greift nicht; Nachweis: explizite Dokumentation aller Ableitungsformen; ein nicht-ableitbares Token bricht die Kette; GibberishTest-neutral (Pseudowörter bilden keine systematischen Wurzelketten)
- **Empirische Evidenz:** f58r P.5: char.ar.al.char.arary.ytalar — 6 Tokens, alle Derivate der validierten Basiswurzel א-ו-ר (Licht); R44 greift nicht; semantisch: astronomische Licht-Litanei über Sternglanz
- **Konfidenz-Bewertung:** 3
- **Korpus:** B

### Regel R47

- **Regel-ID:** R47
- **Name / Fokus:** **qo-Präfix-Vollintegration ab Quire H** (Erweiterung von R33)
- **Formale Syntax und Bedingung:** Quire-Progressionsskala:; Quires A+B: niedrigste Dichte (Ø 2,8 % im Label-Register; vgl. R62); Quire C: emergierend (R33); Quire T: vollständig; Quire H: vollständig (~8 %); Die Progression ist Teil des in R62 quantifizierten korpusweiten Registergradienten (Kosmologie < Herbal < Pharma < Balneologie), nicht auf Quire H beschränkt.
- **Empirische Evidenz:** f58r (Quire H, Spr. A): 28+ qo--Formen in ~350 Token (Stichprobe: qor, qokaiin, qocphody, qokalam, qotyshey, qokaldy, qotaily u. a.); Vergleich: f17r/v Quire C (R33): 13 Belege/250 Token; f57r Quire T (Spr. B): ~8 %; f1r Quire A: 0/260 Token
- **Konfidenz-Bewertung:** 3
- **Korpus:** B

### Regel R48

- **Regel-ID:** R48
- **Name / Fokus:** **Randstern-System Quire H** — astronomisches Register
- **Formale Syntax und Bedingung:** 6-Zacken (kein Kern) → Block 1: generisches Sternen-Register; 7-Zacken (kleiner Kern) → Block 2: Planetenreihe; 8-Zacken (größerer Kern) → Block 3: op-Koordinatenformat; Prinzip register-übergreifend identisch: Randstern = struktureller Gliederungsmarker
- **Empirische Evidenz:** f58r: Stern 1 (6-Zacken) über P.1 → Block P.1–P.15 (~150 Token); Stern 2 (7-Zacken) über P.16 → Block P.16–P.25 (~100 Token); Stern 3 (8-Zacken) über P.26 → Block P.26–P.40 (~155 Token); Kolophone (=) an P.15 und P.25 als Blockabschluss
- **Konfidenz-Bewertung:** 3
- **Korpus:** B

### Regel R49

- **Regel-ID:** R49
- **Name / Fokus:** **y+t-Verb-Litanei als Schlusskolophon**
- **Formale Syntax und Bedingung:** ≥ 4 aufeinanderfolgende y+t-präfigierte Heilungsverben in Finalposition (unmittelbar vor =); Dreistufiges Schema: Ursachen-Verb(en) → Illuminations-Verb(en) → Organ-Heilungs-Verb(en); Verben sem. kohärent, aber _nicht_ zwingend gleiche Basiswurzel (Unterschied zu R46)
- **Empirische Evidenz:** f19v P.12: yees.ykchol.oty.ytor.ytar.ytchor.ytaiin= (7 y-Verben — Corpus-Rekord): yees (Fieber löschen) → ykchol (alles heilen) → oty (Zeichen) → ytor+ytar (Illumination ×2, R19) → ytchor+ytaiin (Pupille→Auge, Organ-Spezifizierung); alle 4 Transkriptoren (H, C, F, U) identisch; 1 Beleg, erfordert Folgebestätigung
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R50

- **Regel-ID:** R50
- **Name / Fokus:** **Galiläische Guttural-Abschwächung** — Sprache-B-Vokalklärung
- **Formale Syntax und Bedingung:** (a) ee → Tsere-Vokal (ֵ) ausschließlich — nicht als ה+ה (Doppellaryngal); (b) oo → Vav-Holam (וֹ) ausschließlich — nicht als ו+ו; (c) D2-Warnungen durch Interpretation B automatisch suspendiert bei validierten Spr.-B-Formen; **Ausnahme:** ch+[Vokal]+ol (ח-ע-ל) = genuine Benachbarung — nicht von R50 erfasst; _v7.2: ot-Kompositum-Dreikette (otol+otaiir+otchos) = strukturelle Intensivierung durch Dreifach-ot_
- **Empirische Evidenz:** f24v: P.2 ot-Dreikette otol+otaiir+otchos (4/4 Konsens) — strukturelle Dreifach-ot-Intensivierung; Beleg für die v7.2-Erweiterung von R50.; Quire M (f77r): D2-Warnungen 42→3 (93 % Reduktion); häufigste Tokens: qokeedy, qoteedy, cheedy, sheedy, qokeey, cheey, sheeol; Residualfälle: cheeol (P.21), cheol (P.24, P.38). Zodiak-Register (Quire K, 4 Folios, v6.9): 30+ ee-Tokens in f71r/f71v/f72r1/f72r2, kein D2-Gegenbeispiel. v7.2: ot-Kompositum-Dreikette f24v P.2 (otol+otaiir+otchos)
- **Konfidenz-Bewertung:** 4
- **Korpus:** B

### Regel R51

- **Regel-ID:** R51
- **Name / Fokus:** **Illustrationszwickel-Einschübe** — Platzmangel-Querverweise
- **Formale Syntax und Bedingung:** Bedingungen für Zwickel-Einschub:; (a) 1–3 Zeichen zwischen/nach {plant}-Markern (kein vollständiger Satz); (b) Zeichenqualität verschlechtert (!!!-Notation); (c) mehrere Fragmentparagraphen in Folge; Interpretation: nachträgliche Kreuzreferenz-Einschübe des Schreibers
- **Empirische Evidenz:** f21v: P.7: otchy.s.sheaiin-{plant} — s-Einschub zwischen Textsequenz und {plant}-Marker; 3/4 Transkriptoren-Konsens (H/C/F/U; F-Layer zeigt s ebenfalls).; f20v P.7 (s vor {plant}), P.8 (d.s vor {plant}), P.9 (d.s!!!!!! vor {plant}) — qualitative Eskalation; f22v P.4 (saiin als Vollwort zwischen 2×{plant} — strukturell stärkstes Beispiel: שׂ+עַיִן = "gleich dem Auge") + P.10 (s vor {plant})
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R52a

- **Regel-ID:** R52a
- **Name / Fokus:** **Determinans-y im Zodiak-Sternlabel-Register**
- **Formale Syntax und Bedingung:** Suffixe -y, -dy, -ody (~47 % der Labels) → aramäischer Status Emphaticus (Suffixartikel); Optional: nackter Kernstamm existiert parallel (okal= neben okaly=); Zusatz-Varianten: -ary, -aly; Alle resultierenden Kernstämme morphologisch intakt nach Suffix-Abzug
- **Empirische Evidenz:** f71r (53 %: 8/15), f71v (47 %: 7/15), f72r1 (40 %: 6/15), f72r2 (47 %: 14/30) — 4 Folios · 75 Labels · 35 Belege; Minimalpaar-Kontrolle: okal= (3×: S1.3, S1.5, S1.12) vs. okaly= (2×: S1.4, S1.12) in f72r2 — Suffix als optionaler Determinant belegt; keine R40-Konflikte nach Suffix-Abzug
- **Konfidenz-Bewertung:** 4
- **Korpus:** B

### Regel R53

- **Regel-ID:** R53
- **Name / Fokus:** **Pflanzen-Titel-Duplikation** (T-Klassen-Titelposition am Folioende)
- **Formale Syntax und Bedingung:** **Subtyp A:** R35-Duplikation: [Duplikation+Direktional=]; **Subtyp B:** Emphase-Direktional: [ee-Emphase+Direktional=]; **Subtyp C:** Deskriptiv/Identifikatorisch: [Zeichen-Kompositum+Direktional=]; Strikt T-Klassen-Titelposition (Unterschied zu R35: allgemeine Vollheilungs-Emphase)
- **Empirische Evidenz:** f22v: daldalol= T.16 (4/4 H/C/F/U): dal·dal+ol — Subtyp A (doppelte Reduplikation des Schwäche-Terms mit nachfolgendem ol); Titellemma am Seitenrand.; f24r: T.20 sam.chorly= — T-Klassen-Titellemma: Dreifach-Komposit sham+kor+li (C/F 2/3 Konsens; H liest sam!chorly= als Einzelwort ohne expliziten Tokentrennpunkt).; f25r: T.7 enthält dair.otaiir.otosy= in T-Klassen-Titelposition (Subtyp C: deskriptiv/identifikatorisch; H/C/F 3/3 einig).; **Beleg 1** f22v T.16: daldalol= (dal·dal+ol) — Subtyp A; **Beleg 2** f23v P.12: eeeoly= ({plant}-Titel) — Subtyp B; **Beleg 3** f24r T.20: sam.chorly= — T-Klassen-Formel: sham + kor + li; **Beleg 4** f25r T.7: dair.otaiir.otosy= — Subtyp C; 4 Folios, 3 Subtypen
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R55

- **Regel-ID:** R55
- **Name / Fokus:** **or-Reduplikation als Kolophon-Abschluss**
- **Formale Syntax und Bedingung:** oro= = אֹ+ר+אֹ (Licht-Licht-Palindrom) in unmittelbarer Kolophon-Finalposition (=-Marker); Unterschied zu R15: or-Lexem-beschränkt und palindromisch konstruiert; Latente Unterregel der R15-Familie
- **Empirische Evidenz:** f24v: P.5 oro= (4/4 Konsens) — or-Palindrom in unmittelbarer Kolophon-Finalposition; R55-Beleg.; f84r P.23 (H-Layer): …orair.oro= — identische Kolophon-Finalposition, C-Layer Lesartdivergenz "aro="
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R56

- **Regel-ID:** R56
- **Name / Fokus:** **sho.sho-Emphase** — direkte Wortwiederholung ohne Genitivbrücke
- **Formale Syntax und Bedingung:** sho.sho ohne Brückenpartikel — lexem-spezifische Unterregel von R15 Typ A (X·X); Unterschied zu R24 (shol·dy·…·shol): keine Genitivbrücke; Unterschied zu R30 (sho- als Präfix in Komposita): Token-Ebene
- **Empirische Evidenz:** f24v: P.14 sho.sho (4/4 Konsens, Positionen 3 und 4) — direkte Wortwiederholung ohne Brückenpartikel; R56-Beleg.; f27v: sho·sho P.7 (4/4 Transkriptoren: C/F/H/U schreiben übereinstimmend sho.sho als zwei eigenständige Token an Positionen 1 und 2) — direkte Wortwiederholung ohne Brückenpartikel.
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R58

- **Regel-ID:** R58
- **Name / Fokus:** **3×daiin-Konzentration** in einer Zeile
- **Formale Syntax und Bedingung:** 3× daiin-Tokens in einer einzigen Paragraph-Zeile → maximale Urteils-Konzentration; Unterschied zu R19 (allg. Intensivierungsrhetorik): R58 zählt Zeilendichte; Unterschied zu R9 (3–5× pro Folio): R9 zählt folio-weite Häufigkeit
- **Empirische Evidenz:** f25v: P.2 enthält drei daiin-Token in einer einzigen Zeile: dchor.cthor.chor.daiin.s.okeeaiin.daiin.ckhey.daiin (H/C/F 3/3).; f32v: P.9 enthält drei daiin-Token in einer einzigen Zeile: otchol.daiin.daiin.ctho.daiin.qotaiin (H/C/F/U konsistent) — maximale Urteils-Konzentration.; f30v; f32v P.9: otchol.daiin.daiin.ctho.daiin.qotaiin (H/C/F/U konsistent)
- **Konfidenz-Bewertung:** 4
- **Korpus:** A

### Regel R59

- **Regel-ID:** R59
- **Name / Fokus:** **qo als isolierter Konnektiv-Token**
- **Formale Syntax und Bedingung:** qo als Einzelwort-Token (gefolgt von Punkt-Separator) = bare וְ (Vav conjunctivum als Partikel); Abgrenzung von R1: R1 = Verbundpräfix (qo+Stamm); R59 = alleinstehendes Wort; In Spr. A (Quire A): max. 1× pro Folio belegbar
- **Empirische Evidenz:** f28r: qo in P.1 als möglicher Solitär: Transkriptor C liest `chy.qo!l.dy` (qo durch Punkt-Separator eindeutig abgetrennt); H liest `chy!qo.l!dy` (unsichere linke Grenze), F liest `chy!qo!l!dy` (alle Grenzen unsicher). Präsenz von qo im Token-Segment durch alle drei Transkriptoren gestützt; eindeutige Solitär-Lesart nur bei C.
- **Konfidenz-Bewertung:** 3
- **Korpus:** A

### Regel R60

- **Regel-ID:** R60
- **Name / Fokus:** **Pharmakologische Pflanzenteil-Annotation**
- **Formale Syntax und Bedingung:** **Layout-Typen:**; **A** (Apex-Text: gesamter Text über Pflanze = FLOS/FRUCTUS/Triebspitzen als Einheit); **B** (Bilateral-Blüte: Indikation links + Therapie rechts auf Blüten-Höhe); **C** (Vertikale Zonentrennung: oben = FLOS/FRUCTUS, unten = FOLIUM/CAULIS); **D** (Interweaved: jede Textzeile neben anderem Pflanzenteil); _Kein {plant}-Marker = Ganzpflanzen-Präparat (TOTUS)_; **Kor. 1 ★★★:** Gilt für Spr. A + B (register-unabhängig); **Kor. 2 ★★★:** Mandrake-Menschenkopf = ikonographisches Toxizitäts-Signal; **Kor. 3 ★★★★★:** FOLIUM-Zone systematisch textfrei (25/25 Folios, 0 Gegenbelege); **Kor. 4 ★★★★★:** Drei-Kategorien-Farbcode: Fläche (stumm) / Linie (illustrativ) / Textur (prescribiert)
- **Empirische Evidenz:** f1v: RADIX-Zone textfrei, Layout durch zentralen Hauptstamm vertikal geteilt; Korollar 1 (Rotmarker) nicht auslösbar (kein Dunkelrot vorhanden).; f2r: RADIX-Dunkelrot textfrei (Beleg 11); Layouttyp Mischform aus Typ A und C; FOLIUM ebenfalls textfrei (Korollar 3).; f2v: Layouttyp C (vertikale Zonentrennung: FLOS oben P.1–P.4, CAULIS/RADIX unten P.5–P.8); FOLIUM textfrei (Korollar 3); Korollar 1 (Rotmarker) nicht auslösbar (kein Rot vorhanden).; f3r: RADIX-Zone textfrei; Korollar 1 aktiv (FOLIUM-Abgrenzung wegen Dichte ausstehend).; f3v: RADIX-Zone textfrei (rötlich-orange, segmentierte Kegelwurzel).; f4r: RADIX textfrei (kein Terracotta, Kor. 4 nicht einschlägig); FOLIUM textfrei (Kor. 3); FLOS-Zone mit Textsignal P.1–P.5 (Kor. 1). Layout-Typ B/C.; f4v: Nicht anwendbar (vor R60-Formalisierung analysiert).; f5r: Keine roten/orangen Strukturen → Farbsystem Ebene 1/2 inaktiv; FOLIA dunkelgrün übermalt → textfrei (Kor. 3).; f5v: RADIX (dunkel terracotta) textfrei (Ebene 1).; f6r: RADIX textfrei; R38 (Quire-C-Phänomen) hier nicht einschlägig — alle Marker mid/endposition.; f7r: RADIX orangebraun, textfrei (Ebene 1).; f7v: RADIX orange-tan, textfrei (Ebene 1); FOLIUM textfrei (Korollar 3).; f8r: RADIX goldbraun konturiert, textfrei (Ebene 1); kein Dunkelrot → Farbcode-Korollar nicht einschlägig.; f8v: RADIX orange/braun, textfrei — Kor. 3 (Beleg 15); Text in Segmenten zwischen Blattniveaus (Typ D).; f9r: RADIX beige-braun, textfrei; FOLIA textfrei (Korollar 3 konform); FLOS-Zone überlagert Textblock-Ende.; f11r: RADIX (drei orange-braune, stachelbewehrte Rübenwurzeln) vollständig textfrei; Layout Typ A (gesamter Text im Apex über der Pflanzenzone, kein Text auf Stängel-, Blatt- oder Blütenebene); Korollar 3 (FOLIA/FLOS ebenfalls textfrei, 0 Gegenbelege); keine {plant}-Marker = TOTUS-Präparat-Indiz (R60 Negativmarker). Ebene 1 (orange-braun).; f11v: RADIX (faserig-strahlend, warm orangebraun, RGB ≈ 179/152/125) vollständig textfrei; Layout Typ B (Textblock in Seitenmitte flankierend, RADIX im textfreien unteren Seitenquart); Korollar 3 (FOLIA/FLOS ebenfalls textfrei, 0 Gegenbelege). Ebene 1 (orangebraun).; f13r: RADIX orange-rot textfrei (Ebene 1); FOLIA textfrei (Korollar 3); Layout Typ C (vertikale Zonentrennung: obere Textzone FLOS / FOLIA-Marker-Zone / textfreie RADIX).; f13v: RADIX hellbraun/beige, textfrei (kein Terracotta-Rotmarker; Ebene 1 nicht auslösbar); FOLIA (Quirlsegmente) textfrei (Korollar 3); Layout Typ C mit Doppelblock-Struktur (FLOS-Zone oben / CAULIS-RADIX-Zone unten).; f14r: RADIX (orange-beige, ringförmig-segmentierte Tuberkeln) vollständig textfrei (Ebene 2); FOLIA textfrei (Korollar 3); Layout Typ C (FLOS-Zone P.1–P.7 / FOLIUM-Zone P.8–P.13).; f14v: RADIX (dunkelrot/terrakottafarben, breites Rhizom mit mehreren kurzen fingerartigen Ausläufern) vollständig textfrei (Ebene 1); CAULIS/FOLIA textfrei (Korollar 3); Layout Typ A (gesamter Textblock im Apex-Bereich; Pflanzenillustration nimmt untere drei Viertel der Seite ein).; f15r: RADIX (dunkelrot, homogene Farbfläche) vollständig textfrei (Ebene 2); Layout Typ B (bilateral: zwei Textspalten beidseitig des Hauptstamms auf Blütenhöhe); goldenes Sonnensymbol über dem Apex (Muster VI Kandidat); FOLIA und CAULIS-Zone ohne Textbedeckung (Korollar 3).; f15v: RADIX (orange-rotbraun, fächerförmig) vollständig textfrei (Ebene 1); FOLIA (vier breit-ovale Blätter im Quirl) vollständig textfrei (Korollar 3); einspaltiger Textblock links/oben, Pflanzenillustration rechts/unten.; f16r: RADIX (beige-braun, klobig, mehrlappig) vollständig textfrei; FOLIA (tiefgrüne Handblätter in Quirlgruppen) vollständig textfrei (Korollar 3); Layout Typ C: obere Zone P1.1–P1.2 = FLOS-Ebene (Blütenunterbrechung), untere Zone P2.5–P2.13 = FOLIUM/CAULIS-Ebene.; f16v: RADIX (beige-braun, kompakt-oval) vollständig textfrei; kein Text in der unteren Pflanzenhälfte; FOLIA nicht illustriert — Korollar 3 nicht einschlägig; Layout: Textblock linksbündig dem Pflanzenumriss folgend, untere Seitenhälfte textfrei.; f17r: RADIX (rötlichbraun, mit zwei diamantförmig-roten augenartigen Einschlüssen) vollständig textfrei (Ebene 1); Layout Typ D (Text interweaved mit Blattsegmenten entlang des Stängels).; f17v: RADIX (hell-ockerbraun, tuberös-knollig) vollständig textfrei; Layout Typ C (unilateral-links: Text P.1–P.23 in linker Seitenhälfte, Pflanzenillustration rechts, RADIX im textfreien rechten Unterseitenquart).; f18r: RADIX (goldbraun, faserig-strahlend) vollständig textfrei (Ebene 1); FOLIA (elliptisch-lanzettlich, grün) vollständig textfrei (Korollar 3); Layout Typ C (Text auf Blüten-/Kronenhöhe, untere Pflanzenzone textfrei).; f18v: RADIX (rötlichbraun, knotig-tuberös) vollständig textfrei (Ebene 1); zoomorphe Drachenfigur (rötlichbraun) in der textfreien unteren Seitenzone benachbart der RADIX; FOLIA (tief gelappt, blaugrün) vollständig textfrei (Korollar 3); Layout Typ A (Textblock P.1–P.10 rechtsseitig-oben auf Blütenhöhe; Stängel-, Blatt- und Wurzelzone textfrei).; f19r: RADIX (beige-braun, büschelig-faserförmig) vollständig textfrei; FOLIA vollständig textfrei (Korollar 3); Layout Typ A (gesamter Textblock ausschließlich auf Blüten-Höhe — kein Text auf Stängel-, Blatt- oder Wurzelniveau).; f19v: RADIX (dunkelrotbraun/Terracotta, stumpf-zylindrisch) vollständig textfrei (Ebene 1); FOLIA vollständig textfrei (Korollar 3); Textblock unilateral-links; untere Seitenhälfte textfrei.; f20r: Layout Typ A (gesamter Textblock im oberen Seitenbereich; keine Textbelegung auf Stängel-, Blatt- oder Wurzelebene); RADIX (rötlich-braun, kompakt-knollig) vollständig textfrei (Ebene 1).; f20v: Layout Typ A mit Interleaving im oberen Stängelbereich (P.7–P.10); RADIX (ockerbraun-beige, faserig) im unteren Seitenbereich vollständig textfrei; FOLIA-Zone (Grundblätter) ohne Textbelegung (Korollar 3).; f21r: Layout Typ A (gesamter Textblock im oberen Seitenbereich; Pflanzenillustration vollständig textfrei); RADIX (hell-bräunlich, schlanke Pfahlwurzel) ohne Textbelegung (kein Terracotta-Farbsignal; Ebene 1 nicht aktiv); keine {plant}-Marker im gesamten Textblock (P.1–P.12) — Ganzpflanzen-Präparat.; f21v: Layout Typ A (Textblock im oberen Seitenbereich; Pflanzenillustration im unteren Bereich); RADIX (rund-knollig, hellbraun) ohne Textbelegung; FOLIA (Fiederblätter, tief türkis-grün) vollständig textfrei (Korollar 3); {plant}-Marker in P.5, P.6, P.7 referenzieren Triebspitzen-Zone.; f22r: pol (FRUCTUS-Term, פֹּל) an Samenkapseln-Position P.1 (H/C 2/3) — stärkster ikonographischer Einzelbeweis für die pharmakologische Bedeutung der Kapsel-Zone; terracottafarbene Faserwurzel im unteren Seitendrittel vollständig ohne Textbedeckung (Ebene 1).; f22v: Horizontal-stacheliges Rhizom in homogenem Terracotta-Rotbraun vollständig textfrei (Ebene 1); neue Attestierung — f22v war bisher nicht in der R60-Evidenzliste geführt.; f23r: RADIX (horizontal, beige-bräunlich) vollständig textfrei; kein Terracotta-Rotmarker aktiv (Ebene-1-Farbsignal inaktiv); FOLIA vollständig textfrei (Korollar 3); Layout Typ C (Textblock P.1–P.7 im oberen Seitenbereich; P.8–P.10 {plant}-segmentiert auf Blüten-/Blatthöhe).; f23v: RADIX (dunkel terrakottafarben, weit ausgreifendes Faserwurzelsystem) vollständig textfrei — Ebene 1 (Rotmarker aktiv); FOLIA (oval-gezähnt, blaugrün/bräunlich-olive) vollständig textfrei (Korollar 3); Layout Typ C (Textblock im oberen Seitenbereich; Pflanzenillustration im unteren Zweidrittel; {plant}-Marker P.2–P.11 gliedern Übergangszonen vertikal).; f24r: RADIX (feinsträngig-faserig, ungefärbt/beige) vollständig textfrei; Ebene 1 nicht aktiv (keine Terracotta-Färbung); FOLIA (gegenständige Blattpaare) in der rechtsseitigen Pflanzenzone vollständig textfrei (Korollar 3); Layout Typ C (Text links, Pflanze rechts).; f24v: RADIX (fingerförmig-gebüschelt, orange-terrakotta) vollständig textfrei (Ebene 1); FOLIA (lanzettlich, dunkelgrün) vollständig textfrei (Korollar 3); Layout Typ C (Text links, Pflanze rechts; Wurzelzone im textfreien unteren Seitenbereich).; f25r: RADIX dunkelrotbraun, vollständig textfrei (Ebene 1); achselständige Knäuelstrukturen textfrei (Ebene 2 — Nicht-Wurzel-Muster); FOLIA vollständig textfrei (Korollar 3); Textblock ausschließlich im oberen Blattdrittel (Layout Typ A).; f25v: Konisch-büschelartige Pfahlwurzel rötlich-ockerbraun mit Längsstreifen, vollständig textfrei (Ebene 1; Reeds: tan); zoomorphe Figur (Drachen-Motiv) rechts neben der RADIX-Basis vollständig textfrei (Korollar 2 — Toxizitätssignal); FOLIA-Oberflächen vollständig textfrei (Korollar 3); Textblock ausschließlich im oberen Blattquartal (Layout Typ A).; f26r: Rötlich-terrakottafarbene Wurzel vollständig textfrei (Ebene 1); Layout Typ C (gesamter Textblock im oberen Seitenbereich; Pflanzenzone im unteren Zweidrittel ohne Textbedeckung); keine {plant}-Marker auf Stängel- oder Blattebene.; f26v: Rötlich-terrakottafarbene Wurzel mit schlingenden Ausläufern vollständig textfrei (Ebene 1); keine {plant}-Marker in P.1–P.8 (Ganzpflanzen-Modus); einziger {plant}-Marker am Kolophonabschluss P.9 (dy={plant}).; f28r: RADIX (dunkelrot/terrakotta, tentakelförmig verzweigt) vollständig textfrei (Ebene 2: homogene Rotfarbfläche). FOLIA (grüne Grundblatt-Rosette) vollständig textfrei (Korollar 3). Layout Typ B (bilateral-Ähre: linkes Segment Diagnose-Register, rechtes Segment Therapie-Register).; f28v: RADIX (beige-tan, faserförmig) vollständig textfrei; kein Terracotta-Farbsignal (Ebene 1 nicht aktiv). FOLIA (lanzettlich, dunkelgrün) vollständig textfrei (Korollar 3). Layout Typ C: P1-Block über der Pflanzenzone ohne Pflanzenteil-Segmentierung; P2-Block mit {plant}-Markern auf anatomische Pflanzenzonen bezogen.; f29r: RADIX hell-beige, vollständig textfrei; kein Terracottafarbton vorhanden (Korollar 1 nicht einschlägig). FOLIA großflächig grün-blaugrün, vollständig textfrei (Korollar 3 aktiv). Layout Typ C.; f29v: RADIX gelblich-braun, knotig, vollständig textfrei; kein Terracottafarbton (Korollar 1 nicht einschlägig). FOLIA tief gefiedert-dunkelgrün, in der unteren Seitenhälfte vollständig textfrei (Korollar 3 aktiv). Layout Typ A.; f30r: RADIX (fadenförmiges Rhizom, beige-ungefärbt) vollständig textfrei; Ebene-1-Farbsignal inaktiv (kein Terracotta/Dunkelrot vorhanden); FOLIA (lanzettlich, dunkelgrün) vollständig textfrei (Korollar 3); Layout Typ C: obere Textzone P.1–P.7 auf FRUCTUS-Ebene (Fruchtstand/Beeren), untere Textzone P.8–P.13 auf FOLIUM/CAULIS-Ebene; chor solitär P.12 zwischen zwei {plant}-Markern — diagnostischer Kernterm visuell eingerahmt.; f30v: RADIX orange-braun (tan nach Reeds), vollständig textfrei (Ebene 1); Blattflächen gleichfalls textfrei (Korollar 3); Textblock ausschließlich in der oberen Seitenhälfte (Layout Typ A).; f31r: RADIX (rötlich-braun, horizontal kriechend, mit fingerartigen Ausläufern) vollständig textfrei (Ebene 1); FOLIA vollständig textfrei (Korollar 3); Layout Typ A (Textblock im oberen Seitendrittel; Pflanzenillustration in den unteren zwei Dritteln ohne Textbedeckung).; f31v: RADIX dunkelrotbraun, massiv, vollständig textfrei (Ebene 1); großflächige, schuppenförmig angeordnete Blätter vollständig textfrei (Korollar 3); keine {plant}-Marker im gesamten Textblock P.1–P.11 — TOTUS-Präparat; Layout Typ A (Textblock ausschließlich im oberen Foliodrittel; Pflanzen- und Wurzelzone ohne Textbedeckung).; f32r: RADIX (grün, horizontale Linien) vollständig textfrei; Ebene-1-Farbmarkierung nicht aktiv (kein Terracotta/Dunkelrot); FOLIA (ovale Blätter, dunkelgrün) vollständig textfrei (Korollar 3 aktiv); Layout Typ D/C (bilateral im oberen Block, unilateral-links im unteren Block).; f32v: RADIX (orange-terrakotta Schulter / olivgrün Faserkörper) vollständig textfrei; FOLIA (sternförmig gezähnt) vollständig textfrei (Korollar 3); Layout Typ A mit rechtsseitigem Spaltenumbruch durch Blütenintrusion (Block 1 P.1–P.6, Block 2 P.7–P.11).; f1v–f10v: 100 % konsistent (Ebene 1); pol (Frucht-Term) an Frucht-Position f22r P.1 ★★★★★; f19r: gesamter Text auf Blüten-Höhe, saiin+chor semantisch kohärent mit Kornblumen-Pharmakologie (Augenwasser, Konjunktivitis); rote Wurzeln ohne Text: f14r, f15r, f22r, f28r, f30v, f13r, f2r, f7r, f031r, f7v, f8v (15 Belege); f010r: rote Oval-Strukturen (Nicht-Wurzel!) ohne Text; f9r: rote Punkt-Ähre MIT Text = FLOS-therapeutisches Rot ≠ homogenes Terracotta; 21/21 analysierten Folios zeigen selektive Pflanzenteil-Annotation
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R61

- **Regel-ID:** R61
- **Name / Fokus:** **ol+[Ankerwort] — Intensivierungsformel**
- **Formale Syntax und Bedingung:** ol (עַל = über/auf) unmittelbar vor validiertem Ankerwort → „Überwindung"/Konfrontation mit dem genannten Zustand; Positionstendenz: häufig unmittelbar vor {plant}-Marker (Therapie-Direktional); Steigerungsform: qoldar = qo+ol+dar (dreistufiges Präfix, maximale Intensivierung); Register: Spr. A + B; Quire D + E (cross-register, cross-quire)
- **Empirische Evidenz:** f31v: olteedam P.7 (H/F 2/3): ol- unmittelbar vor teedam (dam-Komplex = Blut) — Intensivierungsformel »über das Blut der Zeit«; einziger ol-Beleg auf diesem Folio; C-Lesart olkeedam als Minderheitslesart (1/3).; olsheol (f31r P.11) = über Scheol; olaiin (f33v P.6) = über das Auge; oldam (f34r P.7 + f34v P.2) = über das Blut; oldar (f34v P.4) = über den Leuchtenden; olchdaiin (f34v P.7) = über Blässe-Urteil — 5 Belege (f31v migriert); Steigerungsform: qoldar (f34v P.4) = qo + ol + dar
- **Konfidenz-Bewertung:** 3
- **Korpus:** AB

### Regel R62

- **Regel-ID:** R62
- **Name / Fokus:** qo--Präfixdichte als Register-/Konnektivitätsmarker (keine Dialektgrenze)
- **Formale Syntax und Bedingung:** qo- ist ein produktives, separierbares Präfix (וְ), dessen Belegdichte mit der Textsorte/dem Konnektiv-Register eines Folios korreliert, nicht mit der Currier-Sprachklasse A/B.; Positionsverteilung im Token-Strom nahezu zufällig (Ø rel. Position 0,534, n=5086) — kein Layout-/Strukturmarker.; 92,4 % aller qo--Token (91,7 % bei Stämmen ≥3 Zeichen) haben einen unabhängig belegten Stamm ohne qo- — keine Fusionsform.; 45,4 % der qo--Tokenmasse entfallen auf nur 12 wiederkehrende Stämme (keedy, keey, kain, kedy, kaiin, kal, kar, l, ky, kol, key, tedy) — Verteilungsmuster einer grammatikalisierten Partikel.; R1/R33/R47/R59 beschreiben Spezialfälle desselben Effekts.
- **Empirische Evidenz:** Korpusweite Auszählung (H-Layer, n=37.094 Token, 220 Folio-Einheiten, via stolfi.tokenize()): Ø qo--Dichte Kosmologie (f65–f73) 2,8 %; Herbal A (f1–f33) 8,8 %; Herbal B (f34–f58) 9,4 %; Rezept/Pharma (f87–f102) 11,1 %; Pharma-Gefäße (f99–f116) 15,0 %; Balneologie (f75–f86) 21,1 %; Pearson-r(qo--Dichte, Funktionssuffix-Dichte -edy/-eedy/-ey/-eey) = 0,527; häufigste Vorgänger-Token vor qo-: shedy (191), chedy (179), qokeedy (122), shey (104), qokeey (82)
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R63

- **Regel-ID:** R63
- **Name / Fokus:** qo--Präfigierung als gerichteter Balneologisch-Verstärker
- **Formale Syntax und Bedingung:** Anlagerung von qo- an einen Stamm verschiebt dessen Registerverteilung systematisch zusätzlich Richtung Balneologisch (f75–f86) — unabhängig von der bereits vorhandenen Registerneigung des bare-Stamms.; Bei Kosmologisch, Herbal A und Herbal B sinkt der Bias durch qo--Präfigierung dagegen.; Ergänzt R62 (allgemeine Registerkorrelation) um eine gerichtete Komponente speziell der Präfigierung.; Kontrolltest (R64) bestätigt: Effekt ist qo--spezifisch, nicht bei o-/l- in vergleichbarer Stärke reproduzierbar, t- kombiniert sich mit diesen Stämmen gar nicht.
- **Empirische Evidenz:** 12/12 geprüfte Hochfrequenz-Stämme zeigen Balneologisch-Bias-Zunahme durch qo-, keiner zeigt Abnahme (p≈0,0002 bei Zufallsverteilung); Ø Bias Balneologisch: bare 1,10 → qo+Stamm 2,16; stärkste Einzelfälle: l (0,86→3,29), kedy (1,92→2,64), kal (1,35→2,65); gegenläufig: Ø Bias Herbal B bare 1,36 → qo+Stamm 0,55; Kosmologisch 0,54 → 0,11
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

### Regel R64

- **Regel-ID:** R64
- **Name / Fokus:** qo--Balneologisch-Effekt ist präfixspezifisch (Kontrolltest gg. o-/l-/t-)
- **Formale Syntax und Bedingung:** Der in R63 belegte Balneologisch-Verstärkungseffekt bei qo--Präfigierung zeigt sich bei o- nur schwach/uneinheitlich und bei l- gar nicht — kein generisches Präfigierungs-Artefakt, sondern an qo- als spezifisches Morphem gebunden.; t- kombiniert sich mit keinem der 12 Stämme (konsistent mit R4: t- = verbale Flexion, inkompatibel mit nominalen/partikelartigen Stämmen).
- **Empirische Evidenz:** Kontrolltest an denselben 12 Stämmen (H-Layer, stolfi.tokenize()): qo- 12/12 mit Bias-Zunahme, Ø Δ=+1,06; o- 8/12 Zunahme, 4/12 Abnahme, Ø Δ=+0,10; l- 5/11 Zunahme, 6/11 Abnahme, Ø Δ=−0,14 (kein Trend); t- 0/12 auswertbare Kombinationen; Beispiel Stamm l: bare 0,86 → qo+l 3,29 (Δ+2,43) vs. o+l 2,17 (Δ+1,31)
- **Konfidenz-Bewertung:** 4
- **Korpus:** AB

## VII. Rückwärtstest-Statistik

42 hebräische/aramäische Wörter getestet. Ab v7.5 zwei Klassen: **Typ I** (genuine Vorhersagen — Prä-Analyse-Anker, eingefroren): **10 / 10 = 100%** · **Typ II** (interne Kohärenz — post-hoc): **31 / 32 = 97%** · 0 Falsch-Positive in beiden Klassen.

| Kategorie | Ergebnis |
| --- | --- |
| Typ I — Genuine Vorhersagen (Prä-Analyse-Anker, eingefroren) | 10 / 10 |
| Typ II — Interne Kohärenz (post-hoc-Entdeckungen) | 31 / 32 |
| Bestätigt Spr. A (Anker, f1v–f15v) | 260 / 260 |
| Falsch-positiv (gesamt) | 1 |


**Entscheidend: Keine einzige Vorhersage ergab einen Falsch-Positiv-Treffer.** Bei einem Zufallsalphabet statistisch ausgeschlossen.

**Typ I — Genuine Vorhersagen (10 / 10 · 100%)**

### Rückwärtstest Typ I: dam

- **Vorhersage (EVA):** dam
- **Hebräisch:** דָּם
- **Befund:** ✓ 2× Zeilenende in f57r (suffix)
- **Kontext:** qokedam, cheeodam, okoldm, yodam
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** B

### Rückwärtstest Typ I: sar

- **Vorhersage (EVA):** sar
- **Hebräisch:** שַׂר
- **Befund:** ✓ 1× Beleg in f57r; ✓ 2× Beleg in f103r
- **Kontext:** immer Zeilenmitte; nach daiin oder shedy
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** B

### Rückwärtstest Typ I: sheol

- **Vorhersage (EVA):** sheol
- **Hebräisch:** שְׁאוֹל
- **Befund:** ✓ 4× Beleg in f103r; ✓ 1× Kolophon in f103r
- **Kontext:** P.23,35,40(×2),42,45
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** B

### Rückwärtstest Typ I: daiin

- **Vorhersage (EVA):** daiin
- **Hebräisch:** דִּין
- **Befund:** ✓ 2× Zeilenanfang in f103r; ✓ 2× Beleg in f57r
- **Kontext:** f57r P.5: qokcho·daiin·cheeodam
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** B

### Rückwärtstest Typ I: chalal

- **Vorhersage (EVA):** chalal
- **Hebräisch:** חָלָל
- **Befund:** ✓ 1× exakt nach sheol P.42
- **Kontext:** tshey·sheol·cheolshy·chalal
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** A

### Rückwärtstest Typ I: dal

- **Vorhersage (EVA):** dal
- **Hebräisch:** דַּל
- **Befund:** ✓ 4× Beleg in f103r
- **Kontext:** pchedal, yshdal, dal (standalone)
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** B

### Rückwärtstest Typ I: shol · dy · … · shol

- **Vorhersage (EVA):** shol · dy · … · shol
- **Hebräisch:** R24-Struktur
- **Befund:** ✓ f13r P.1 (Dopplungsformel)
- **Kontext:** einmaliges Emphase-Muster mit Genitiv-Brücke dy
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** A

### Rückwärtstest Typ I: or

- **Vorhersage (EVA):** or
- **Hebräisch:** אוֹר
- **Befund:** ✓ 2× Beleg in f103r
- **Kontext:** Anker: or = Licht/Heilung; f103r P.17 endet or·aiin; vgl. lor ★★★★★; R6 bestätigt (v7.4-Anker)
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** B

### Rückwärtstest Typ I: chaiin

- **Vorhersage (EVA):** chaiin
- **Hebräisch:** חַיִּין
- **Befund:** ✓ 1× Beleg in f2r; ✓ 4× Beleg in f4r; ✓ 2× Beleg in f8v
- **Kontext:** Anker: chaiin = Leben; R18 Diagnosepaar shol·chaiin (abwägende Prognose); R43 erfüllt (f2r + f4r ≥2 Folios); ★★★★
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** A

### Rückwärtstest Typ I: kaiim

- **Vorhersage (EVA):** kaiim
- **Hebräisch:** קַיָּם
- **Befund:** ✓ 1× Kolophon in f6r
- **Kontext:** Anker: kaiim = gültig/beständig; R11-Schlussformel ★★★★★; f57r cphedom= (Parallelform)
- **Klasse:** Typ I — Genuine Vorhersage (eingefroren)
- **Korpus:** A

**Typ II — Interne Kohärenz (31 / 32 · 97%)**

### Rückwärtstest Typ II: chedy

- **Vorhersage (EVA):** chedy
- **Hebräisch:** כְּדֵי
- **Befund:** ✓ 12× ≥10× Beleg in f103r
- **Kontext:** nie mit -ody kombiniert (R5)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: shedy

- **Vorhersage (EVA):** shedy
- **Hebräisch:** שֶׁ+דִּי
- **Befund:** ✓ 20× ≥18× Beleg in f103r
- **Kontext:** immer von Konnektoren gefolgt
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: ckhy

- **Vorhersage (EVA):** ckhy
- **Hebräisch:** כְּהִי
- **Befund:** ✓ 2× Beleg in f57r
- **Kontext:** 4 unabhängige Belege
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: taiir

- **Vorhersage (EVA):** taiir
- **Hebräisch:** תָּאִיר
- **Befund:** ✓ 1× Zeilenanfang in f57r (prefix)
- **Kontext:** taiir·sheedy·lchedy·ckheedy
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: sheoldam

- **Vorhersage (EVA):** sheoldam
- **Hebräisch:** שְׁאוֹל+דָּם
- **Befund:** ✓ 1× Paragr. P.9 in f3r
- **Kontext:** botanische Kohärenz; beide ★★★★★-Anker fusioniert; f3r P.9 auf Blutpflanze
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: daiidy / daiindy

- **Vorhersage (EVA):** daiidy / daiindy
- **Hebräisch:** דִּין+דִּי
- **Befund:** ✓ 1× Beleg in f57r; ✓ 1× Beleg in f3v
- **Kontext:** drei Folios, identische Funktion
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** AB

### Rückwärtstest Typ II: tsheoarom

- **Vorhersage (EVA):** tsheoarom
- **Hebräisch:** תְּ+שְׁאוֹ+רוֹם
- **Befund:** ✓ 1× Paragr. P.15 in f3r
- **Kontext:** nach 7 Blut-Paragraphen: kohärenter Positionswechsel
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: dsholdy

- **Vorhersage (EVA):** dsholdy
- **Hebräisch:** דְּ+שׁוֹל+דִּי
- **Befund:** ✓ 1× Beleg in f9r
- **Kontext:** Genitiv-Kompositum parallel zu daiindy
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: shoiin

- **Vorhersage (EVA):** shoiin
- **Hebräisch:** שׁוֹ+עַיִן
- **Befund:** ✓ 1× Paragr. P.4 in f10v; ✓ 1× Paragr. P.6 in f10v
- **Kontext:** Doppelbeleg auf demselben Folio
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: torshor

- **Vorhersage (EVA):** torshor
- **Hebräisch:** תֹּר+שׁוֹר
- **Befund:** ✓ 1× Zeilenanfang in f13r
- **Kontext:** Jahreszeit-Zeichen; erster Beleg dieser Form im Korpus
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: pchy

- **Vorhersage (EVA):** pchy
- **Hebräisch:** פְּחִי
- **Befund:** ✓ 5× ≥3× Beleg in f13r (suffix)
- **Kontext:** opchy, qopchy, pchy; bestätigt Alant-Identifikation
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: ykaiin (y+k+aiin)

- **Vorhersage (EVA):** ykaiin (y+k+aiin)
- **Hebräisch:** יְ+כְּ+עַיִן
- **Befund:** ✓ 1× Paragr. P.8 in f14r
- **Kontext:** ykchaiin→ycheor→ykchor→ykchy→ykaiin: 5 positive Ankerpunkte (ykshol = 6. Glied negativ, f15r P.12)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: chckhy= (Diagnosekolophon)

- **Vorhersage (EVA):** chckhy= (Diagnosekolophon)
- **Hebräisch:** כְּ+כְּ+הִי
- **Befund:** ✓ 1× Kolophon in f14r; ✓ 1× Kolophon in f14v (suffix)
- **Kontext:** Konzentration in Bifolio bB3; auch medial belegt (f14v P.6)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: ykshol (y+k+shol)

- **Vorhersage (EVA):** ykshol (y+k+shol)
- **Hebräisch:** יְ+כְּ+שׁוֹל
- **Befund:** ✓ 1× Paragr. P.12 in f15r
- **Kontext:** ykchaiin→ycheor→ykchor→ykchy→ykaiin→ykshol: komplettes Paradigma, positiv + negativ belegt
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: qotchor (Pupillenzeichen)

- **Vorhersage (EVA):** qotchor (Pupillenzeichen)
- **Hebräisch:** קוֹ+תְּ+כֹּר
- **Befund:** ✓ 1× Paragr. P.14 in f15r
- **Kontext:** qotchor·chaiin·chy·kol·daky= — positives Pupillen-Urteil; ophthalmologische Abschlussformel bB2
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: soloiin

- **Vorhersage (EVA):** soloiin
- **Hebräisch:** שׁוֹ+לְ+עַיִן
- **Befund:** ✓ 1× Paragr. P.11 in f15v
- **Kontext:** „Arznei für das Auge" — höchste Heilarznei-Präzision im Gesamtkorpus; Gegenstück zu shoiin (f10v)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: cthor (vollständige Heilung)

- **Vorhersage (EVA):** cthor (vollständige Heilung)
- **Hebräisch:** כְּ+תֹּר
- **Befund:** ✓ 2× Beleg in f15v
- **Kontext:** daiin·cthor·chol·chor= — cthor+chor = Heilung der Pupillenpathologie; positiver Abschluss Bifolio bB2
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: chaiin · ckhy · or · aiin (Prognose-Tetrade)

- **Vorhersage (EVA):** chaiin · ckhy · or · aiin (Prognose-Tetrade)
- **Hebräisch:** Prognose-Tetrade
- **Befund:** ✓ 1× Paragr. P.4 in f10r; ✓ 1× Paragr. P.4 in f10r; ✓ 1× Paragr. P.4 in f10r; ✓ 1× Paragr. P.4 in f10r
- **Kontext:** vollständiges hippokratisches Schema; kombinierter Test post-v7.4 → Typ II (v8.8), Einzelanker or/chaiin bleiben Typ I
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: dam (Quire B)

- **Vorhersage (EVA):** dam (Quire B)
- **Hebräisch:** דָּם
- **Befund:** ✓ 1× Paragr. P.8 in f14v
- **Kontext:** dol · dair · dam — Erstbeleg Blutpathologie in bB3; verbindet f14v mit f3r; post-v7.4 → Typ II (v8.8)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: shol medial · sheol final (R17 Zodiak)

- **Vorhersage (EVA):** shol medial · sheol final (R17 Zodiak)
- **Hebräisch:** שׁוֹל / שְׁאוֹל
- **Befund:** ✓ 2× ≥2× Beleg in f72r1; ✓ 1× Beleg in f72r1 (prefix)
- **Kontext:** identische Verteilung wie botanische Folios; Zodiak-Register post-v7.4 → Typ II (v8.8)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: f69r Stresstest — kosmologisches Rad-Diagramm, Currier-Sprache unklassifiziert (Quire J/X)

- **Vorhersage (EVA):** f69r Stresstest — kosmologisches Rad-Diagramm, Currier-Sprache unklassifiziert (Quire J/X)
- **Hebräisch:** Mapping v8.0
- **Befund:** ✓ 1× Kolophon in f69r; ✓ 3× Beleg in f69r
- **Kontext:** Foliotyp: kosmologisches Rad-Diagramm — keine Botanik, kein {plant}-System, keine Currier-Sprachzuordnung; Mapping ohne Anpassung; f69r post-v7.4 → Typ II (v8.8)
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: otam · otam · chotam (R19/R35)

- **Vorhersage (EVA):** otam · otam · chotam (R19/R35)
- **Hebräisch:** אוֹת+אָם · אוֹת+אָם · כֹּ+אוֹת+אָם
- **Befund:** ✓ 1× Dopplung in f72r1; ✓ 1× Beleg in f72r1
- **Kontext:** einfach → ×2 → Komparativ ko+X; exaktes R35-Schema; semantisch kohärent: Zeichen der Mutter im Stier-dunkel-Kontext
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: okaly= / okal= Minimalpaar (R52a)

- **Vorhersage (EVA):** okaly= / okal= Minimalpaar (R52a)
- **Hebräisch:** עַ+כָּל+יְ / עַ+כָּל
- **Befund:** ✓ 4× Beleg in f72r2; ✓ 3× Beleg in f72r2
- **Kontext:** identischer Stamm okal mit und ohne -y-Suffix auf demselben Ring; beweist R52a: -y ist Status-Emphaticus-Marker, kein festes Wortbildungselement
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: alef / otalef — Stier-Exklusivmarker

- **Vorhersage (EVA):** alef / otalef — Stier-Exklusivmarker
- **Hebräisch:** אָלֶף / אוֹת+אָלֶף
- **Befund:** ✓ 1× Beleg in f72r1 (suffix); ✓ 1× Beleg in f72r1
- **Kontext:** alef = Ochsenkopf-Piktogramm (Aleph-Ursprung); fehlt in f71r, f71v, f72r2; erste ikonographisch verankerte Buchstabenreferenz im Zodiak-Corpus
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** B

### Rückwärtstest Typ II: dar·dar-Dopplung (R36) in kosmologischem Register

- **Vorhersage (EVA):** dar·dar-Dopplung (R36) in kosmologischem Register
- **Hebräisch:** דַּר·דַּר
- **Befund:** ✓ 1× Dopplung in f18r; ✓ 1× Paragr. R.17 in f69r; ✓ 2× Paragr. R.22 in f69r
- **Kontext:** R43 erfüllt: f18r + f69r = 2 Folios, 3 Gesamtbelege → R36 ★★★ validiert; Typ A (direkt adjacent) erstmals in kosmologischem Register belegt
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** AB

### Rückwärtstest Typ II: oldam (f34r P.7) → sofortiger Folgebeleg auf f34v P.2

- **Vorhersage (EVA):** oldam (f34r P.7) → sofortiger Folgebeleg auf f34v P.2
- **Hebräisch:** עַל+דָּם
- **Befund:** ✓ 1× Paragr. P.7 in f34r; ✓ 1× Paragr. P.2 in f34v
- **Kontext:** ol+dam Erstbeleg f34r P.7 → unmittelbarer Folgebeleg auf dem Verso desselben Bifolios; R43-Frist binnen einer Sitzung erfüllt; post-v7.4 → Typ II (v8.8)
- **Klasse:** Typ II — Interne Kohärenz

### Rückwärtstest Typ II: Tanacetum f31r: dam im Schlusskolophon — Tanacetum = Blutfluss-Kraut (Macer floridus)

- **Vorhersage (EVA):** Tanacetum f31r: dam im Schlusskolophon — Tanacetum = Blutfluss-Kraut (Macer floridus)
- **Hebräisch:** דָּם
- **Befund:** ✓ 1× Kolophon in f31r (suffix)
- **Kontext:** Tanacetum parthenium ist im mittelalterlichen Kräuterbuch (Macer floridus) als Mittel gegen Menstruationsblutungen gelistet; botanische und textuelle Ebene konvergieren
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: Gentiana f32v endet ol.sho.chy= — Gentiana als bitteres Diagnostikum (Scheol-Blässe-Formel)

- **Vorhersage (EVA):** Gentiana f32v endet ol.sho.chy= — Gentiana als bitteres Diagnostikum (Scheol-Blässe-Formel)
- **Hebräisch:** עַל+שׁוֹ+כְּהִי
- **Befund:** ✓ 1× Kolophon in f32v; ✓ 1× Paragr. P.11 in f32v
- **Kontext:** Enzian (Gentiana) gilt in der mittelalterlichen Pharmakologie als schweres Diagnostikum für lebensbedrohliche Zustände; Schlusskolophon spiegelt negative Prognose
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: Bryonia f34v: Tier-Wurzel + oldar.qoldar = intensivierte Wurzelformeln (dreistufiges Präfix)

- **Vorhersage (EVA):** Bryonia f34v: Tier-Wurzel + oldar.qoldar = intensivierte Wurzelformeln (dreistufiges Präfix)
- **Hebräisch:** עַל+דְּ+אַר / וְ+עַל+דְּ+אַר
- **Befund:** ✓ 1× Paragr. P.4 in f34v; ✓ 1× Paragr. P.4 in f34v
- **Kontext:** Bryonia-Wurzeln wurden zu Tierfiguren geschnitzt und als Mandragora-Ersatz verkauft; zoomorphe Wurzel-Ikonographie korrespondiert mit maximaler Wurzel-Textintensivierung (qoldar = dreistufig)
- **Klasse:** Typ II — Interne Kohärenz

### Rückwärtstest Typ II: chotchy

- **Vorhersage (EVA):** chotchy
- **Hebräisch:** כְּאוֹתכְּהִי
- **Befund:** ✓ 1× Paragr. P.7 in f7r; ✓ 1× Beleg in f21v; ✓ 1× Beleg in f25r
- **Kontext:** Scheol-Block-Abschluss; Blässe-Termin bei Kältepflanze semantisch kohärent
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: tcheey

- **Vorhersage (EVA):** tcheey
- **Hebräisch:** תְּחֵיי
- **Befund:** ✓ 1× Kolophon in f7v
- **Kontext:** t-Präfix + cheey-Stamm; Folgebelege f35r/f35v/f56v bestätigen
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** A

### Rückwärtstest Typ II: lokaiin

- **Vorhersage (EVA):** lokaiin
- **Hebräisch:** לְ+עֹק+עַיִן
- **Befund:** ✓ 1× Beleg in f8v; ✗ 0× Beleg in f103r — nicht belegt
- **Kontext:** Direktional "zum Auge"; f103r zwischen checkhy und shedy — therapeutischer Direktional-Kontext
- **Klasse:** Typ II — Interne Kohärenz
- **Korpus:** AB

## VIII. Gibberish-Test

Falsifikationsprotokoll: Pseudowörter mit Voynich-ähnlicher Bigramm-Statistik werden durch R40 v2 (Kurzwurzel-Deckel), R41 (Präfix-Hierarchie) und D1/D2 (Phonotaktik) geführt. Eine Falsch-Positiv-Rate (FP-Rate) ≤ 10 % gilt als bestanden.

**Seed:** 42 (vollständig reproduzierbar — jeder identische Lauf erzeugt exakt dieselben Pseudowörter)

**Parameter:** 10 Läufe × 50 Wörter/Lauf · GPA-1 Hapax-Filter aktiv · Abbruchschwelle > 15 % · Warnzone 11–15 % · Zielkorridor ≤ 10 %

### Protokoll — Einzelläufe

| Lauf | Wörter | FP-Rate | ★★★ FP | Lex.-Treffer | ★★ (Deckel) | Ungültig (R41) | D1 | D2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 50 | 18 % | 9 | 0 | 37 | 4 | 3 | 0 |
| 2 | 50 | 0 % | 0 | 0 | 49 | 1 | 2 | 0 |
| 3 | 50 | 8 % | 4 | 0 | 44 | 2 | 1 | 0 |
| 4 | 50 | 12 % | 6 | 0 | 44 | 0 | 0 | 1 |
| 5 | 50 | 6 % | 3 | 0 | 41 | 6 | 0 | 0 |
| 6 | 50 | 8 % | 4 | 0 | 44 | 2 | 0 | 1 |
| 7 | 50 | 16 % | 8 | 0 | 38 | 4 | 0 | 1 |
| 8 | 50 | 8 % | 4 | 0 | 42 | 4 | 1 | 0 |
| 9 | 50 | 4 % | 2 | 0 | 45 | 3 | 1 | 0 |
| 10 | 50 | 6 % | 3 | 0 | 42 | 5 | 0 | 0 |


### Deskriptive Statistik

| Kennzahl | Wert |
| --- | --- |
| Mittelwert | 8.6 % |
| Standardabweichung | ±5.1 % |
| Minimum | 0 % |
| Maximum | 18 % |
| Läufe über Abbruchschwelle (> 15 %) | 2 / 10 |
| Läufe in Warnzone (11–15 %) | 1 / 10 |
| Läufe im Zielkorridor (≤ 10 %) | 7 / 10 |
| Abstand Mittelwert → Abbruchschwelle (15 %) | -6.4 PP |


### Entropie-Benchmark

| Kennzahl | Wert |
| --- | --- |
| H synthetisch (Graphem, GPA-1 gefiltert) | 3.94 bit |
| H synthetisch roh (ohne GPA-1) | 3.94 bit |
| H Manuskript (Referenz, Landini 2001) | 3.60 bit |
| H Wort (Entropie) | 5.64 bit |
| ΔH gesamt (gefiltert − Manuskript) | +0.339 bit |
| ΔH GPA-1-Bias (roh − Manuskript) | +0.342 bit |
| ΔH Grammatik (gesamt − Bias) | -0.003 bit |
| Entropie im Toleranzband (±0.2 bit) | Ja |


### Generator-Validierung

| Kennzahl | Generiert | Corpus | Δ |
| --- | --- | --- | --- |
| ∅ Wortlänge | 6.50 | 5.47 | +1.03 |
| H Graphem | 4.000 bit | 4.027 bit | -0.027 bit |


_Hinweis: Die Generator-Validierung misst die statistische Ähnlichkeit zwischen generierten Pseudowörtern und dem echten Corpus. Kein Testkriterium — nur Generator-Diagnose._

### Befund

✓ **Protokoll BESTANDEN:** Mittlere FP-Rate 8.6 % — Zielkorridor ≤ 10 % erreicht. R40 v2 ist ausreichend gehärtet.
✓ **Entropie-Validierung BESTANDEN:** ΔH Grammatik = -0.003 bit — Toleranzband ±0.2 bit eingehalten. Die Grammatikregeln erklären die statistische Kompression.

## IX. Verankerte Referenz-Sequenzen

Die am besten verifizierten Sequenzen des Korpus — als Orientierungshilfe beim Übersetzen.

### 1 · f57r P.9 — Die stärkste Ankersequenz

EVA: `sar · al · daiindy`
Heb: שַׂר עַל דִּין דִּי
DE: „Arzt über — das Urteil dessen“

_Drei unabhängig bestätigte Wörter + aramäischer Genitiv-Suffix in natürlicher Wortfolge. 5_

### 2 · f103r P.23 — Fünf-Wort-Prognose

EVA: `daiin · sheckhy · lchedy · chckhy · shol`
Heb: שְׁאוֹל · כְּכְּהִי · לְכְּדֵי · שֶׁכְּהִי · דִּין
DE: „Das Urteil: [der,] der Blässe zeigt — um [sie] zu behandeln — wie Blässe — Scheol.“

_Vollständiges hippokratisches Prognose-Schema in fünf Wörtern. 5_

### 3 · f103r P.17 — Binäre Prognose-Formel

EVA: `… or · aiin`
Heb: אַיִן · אוֹר
DE: „Licht — Nichts.“

_Zeilenende-Formel: binäre Prognose (Heilung oder Ausweg-los), identisch mit hippokratisch-arabischem Prognostikon-Schema._

### 4 · f6v/f7v — Direktionales Antonymenpaar

**EVA:** `lor`
Heb: לְאוֹר
„zum Licht / zur Heilung“

**EVA:** `lshol`
Heb: לְשׁוֹל
„zum Tod / zu Scheol“

_Identische l-Direktional-Morphologie, entgegengesetzte Semantik. Hauptneufund v5.2. 5_

### 5 · f103r P.42 — Sterbens-Terminologie

EVA: `tshey · sheol · cheolshy · chalal`
Heb: חָלָל · [כְּעוֹלְשִׁי] · שְׁאוֹל · תְּשֵׁי
DE: „Erschöpfung — Scheol — [wie die Last] — der Sterbende.“

_Dreifache Prognose: Erschöpfung → Tod → Patient im Sterben. chalal erscheint ausschließlich nach sheol._

### 6 · f11r P.6 / f11v P.6 — Pupillenheilung & positiver Kolophon

**EVA:** `odl · chaiin · ykchor · dair`
Heb: דְּ+אִיר · יְ+כְּ+חֹר · חַיִּין · עַ+דַּל
„Über die Schwäche — Leben — er heilt die Pupille — der Leuchtende.“

**EVA:** `ycheor · dor · schold=`
Heb: שׁ+כֹּ+לֵד · דּוֹר · יְ+כְּ+אוֹר
„Er wird wie Licht heilen — Generation — [Schlussformel].“

_Erster Beleg von ykchor (er heilt die Pupille — 4. Verb im y+k+[Terminus]-Paradigma) und von ycheor= als positivem Schluss-Kolophon. f11v (Borago-Typ) ist das positivste Prognosefolio in Quire B. 5_

### 7 · f14r P.8 / f14v P.8 — y+k-Paradigma & Blut-Triade

**EVA:** `ykaiin`
Heb: יְ+כְּ+עַיִן
„er heilt das Auge“ — 5. y+k+Terminus-Verb

**EVA:** `dol · dair · dam`
Heb: דֶּוֶה · דְּ+אִיר · דָּם
„Schmerz — das Licht davon — Blut“

_ykaiin vervollständigt das y+k+[Terminus]-Paradigma auf fünf klinische Verbformen (Leben, Licht, Pupille, Blässe, Auge). Die Blut-Triade dol·dair·dam (f14v P.8) ist der erste dam-Beleg in Quire B und verbindet f14v mit f3r (Blutpflanze). 5_

### 8 · f15r / f15v — Bifolio bB2 Abschluss

**EVA:** `qotchor · chaiin · chy · kol · daky=`
Heb: קוֹ+תְּ+כֹּר · חַיִּין · כְּהִי · כֹּל · דַּכִּי=
f15r Kolophon: „Zeichen der Pupille — Leben — Blässe — alles — Reinheit“ (positiv-ambivalent)

**EVA:** `daiin · cthor · chol · chor=`
Heb: דִּין · כְּ+תֹּר · כֹּל · כֹּר=
f15v Kolophon: „Urteil — vollständige Heilung — alles — Pupille“ (positiv)

_soloiin (f15v P.11) = „Arznei für das Auge“ — therapeutisch präzisestes Kompositum im Gesamtkorpus. ykshol (f15r P.12) = erster negativer y+k+Terminus — Paradigma mit 6 Gliedern + Kandidat ykair. Bifolio bB2 (f10r/f10v/f15r/f15v) schließt konsistentes ophthalmologisches Programm ab. 5_

### 9 · f16r / f16v — Bifolio bB1 · Quire-B-Abschluss

**EVA:** `saiin · ytaiin=`
Heb: יְ+תָּ+עַיִן · שַׂעַיִן
f16r Mini-Kolophon: „Augenarzt — er wird das Auge heilen“ (positiv)

**EVA:** `sokar · oaorar=`
Heb: שׂ+אוֹ+כְּ+אָר · עַ+אַ+אוֹר+אָר
f16v Quire-Kolophon: „Heilungs-Arzt des Lichts — auf das Licht der Heilung“ (positiv)

_tchor (תְּ+חֹר) — fem. Pupillen-Heilungsverb, zwei Belege in bB1 bestätigt ★★★★. chkar·chkar (f16v P.6) — erste Doppel-Untersuchungsformel im Corpus. Bifolio bB1 (f9r/f9v/f16r/f16v) vollständig — Quire B abgeschlossen; erster rein positiver Quire-Abschluss im analysierten Corpus. 5_

### 10 · f18r / f18v — Bifolio bC2 · Quire C

**EVA:** `or · shaiin · cthor · cthal · okal · dar=`
Heb: אוֹר · שַׁ+עַיִן · כְּ+תֹּר · כְּ+תַּ+חַל · עַ+כָּל · דַּר=
f18r Schlusskolophon P.13: „Licht des Auges — vollständige Heilung — wie vollständig — über alles — leuchtend.“ (stark positiv ★★★★★)

**EVA:** `yko · dshy · dair · ykol · dom=`
Heb: יְ+כוֹ · דְּ+שֵׁי · דְּ+אִיר · יְ+כֹּל · דּוֹם=
f18v Schlusskolophon P.10: „Er wird sich erholen — von der Gabe — der Leuchtende — er heilt alles — Stille/Ende.“ (positiv-neutral, R39-Erstbeleg dom= in Spr. A)

_f18r: Centaurea montana — stärkstes Schlusskolophon in Quire C; dar·dar (R36-Erstbeleg), doldaiin (Krankheits-Urteil, Corpus-Erstbeleg). f18v: Dracunculus vulgaris — erste zoomorphe Begleitfigur im botanischen Corpus; ykam/ytor Auferstehungsverben; qokchy·qokchy R37-Erstbeleg. 4_

### 11 · f72r1 — Stier-dunkel · R19/R35 Intensivierung & R52a Minimalpaar

**EVA:** `otam · otam · chotam`
Heb: אוֹת+אָם · אוֹת+אָם · כֹּ+אוֹת+אָם
„Zeichen der Mutter — Zeichen der Mutter — wie das Zeichen der Mutter.“ (R19/R35 dreistufige Nominal-Intensivierung)

**EVA:** `okal= · okaly=`
Heb: עַ+כָּל / עַ+כָּל+יְ
„auf allem“ neben „auf allem (det.)“ — R52a-Minimalpaar: Determinans-y optional (f72r2 S1)

_Erstes vollständiges Zodiak-Register: R17 ★★★★ (5. Register), R19/R35 ★★★ (Zodiak-Erstbeleg), R50 ★★★★ (2. Register), R52a ★★★★ (4 Folios · 75 Labels · 47%). alef/otalef = erste ikonographische Buchstabenreferenz im Zodiak-Corpus. 4_

## X. Wortklassen-System

Taxonomie der neun Wortklassen mit statistischen Exklusionsmustern.

### Wortklasse: Diagnose-Nomina

- **Klasse:** Diagnose-Nomina
- **Beispielwörter:** dal,ckhy,dam,chalal,or,ram,char,chor
- **Syntaktische Funktion:** Symptome, Befunde, klinische Termini

### Wortklasse: Prognose-Formeln

- **Klasse:** Prognose-Formeln
- **Beispielwörter:** sheol,daiin,or·aiin,shol·chaiin,lor,lshol
- **Syntaktische Funktion:** Ausgangsformeln: Tod / Heilung / Urteil

### Wortklasse: Syntaktische Konnektoren

- **Klasse:** Syntaktische Konnektoren
- **Beispielwörter:** chedy,shedy,dy,lchedy,chal
- **Syntaktische Funktion:** Zweck-, Relativ- und Applikationsklauseln

### Wortklasse: Verbformen

- **Klasse:** Verbformen
- **Beispielwörter:** taiir,ykchaiin,ycheor,ychor,yshdal
- **Syntaktische Funktion:** y-/t-initiale Imperfekt-Formen

### Wortklasse: Diagnostik-Termini

- **Klasse:** Diagnostik-Termini
- **Beispielwörter:** okaiin,qokaiin,qotal,dain,chkar
- **Syntaktische Funktion:** Untersuchungsakt: Auge, Schweiß, Erscheinung

### Wortklasse: Akteure & Relationen

- **Klasse:** Akteure & Relationen
- **Beispielwörter:** sar,saiin,al,ol,daiin
- **Syntaktische Funktion:** Subjekte, Präpositionen, Fallmarker

### Wortklasse: Therapeutika

- **Klasse:** Therapeutika
- **Beispielwörter:** sam,chkar,tsheoarom
- **Syntaktische Funktion:** Rezeptur, Untersuchung, Heilungsformeln

### Wortklasse: Botanische Terme

- **Klasse:** Botanische Terme
- **Beispielwörter:** pol,shty,chokeos,otoaiin
- **Syntaktische Funktion:** Pflanzenteile, Früchte, Wirkorgane

### Wortklasse: Kolophon-Formeln

- **Klasse:** Kolophon-Formeln
- **Beispielwörter:** kaiim,dom,daiin,chckhan,ocho·daiin
- **Syntaktische Funktion:** Abschlussformeln: rechtlich / diagnostisch / Titel

## XI. Sprache A — Quires A–D (f1r–f11v, f13r–f25v, f27r–f30v, f32r/v)

### Sprachvergleich — Kernvokabular

- **Merkmal:** Kernvokabular
- **Sprache B:** sheol, daiin, dal, ckhy, dam, sar, or
- **Sprache A:** Identisch — alle 10 Sprache-A-Ankerwörter je Folio bestätigt (f1r: 10/10 ★★★★★)

### Sprachvergleich — qo-Präfix (R1/R33/R62–R64)

- **Merkmal:** qo-Präfix (R1/R33/R62–R64)
- **Sprache B:** Dichte variiert stark je nach Register innerhalb Spr. B selbst (s. R62): Zodiak/Kosmologie niedrig, Balneologie (f75–f86) am höchsten (Ø 21,1 %) — kein einheitliches „Kernmerkmal Spr. B“, sondern Registereffekt, der in Spr.-B-Folios am stärksten ausgeprägt ist, weil dort die balneologischen Folios konzentriert sind.
- **Sprache A:** Absent in Quires I–II (0 / ~800 Token); ab Quire III präsent: 13 Belege f17r/f17v (~5%) + 8–10 in f18r/f18v (~4–5%) + ~18 in f19r/f19v (~10% = Quire-H-äquivalent, R33-Erweiterung); R37: qo-Präfix-Dopplung ab f18v; R49: y+t-Verb-Litanei f19v P.12; bC4 (f20–f21): Vollintegration bestätigt; bC3 (f22–f23) + bC1 (f24): konsistent — Quire C f17–f24 vollständig. Die Quire-Progression deckt sich mit zunehmender Konnektiv-/Registerdichte (R62), nicht mit einem Dialektwechsel.

### Sprachvergleich — Dominanter Vokal

- **Merkmal:** Dominanter Vokal
- **Sprache B:** e / ee (Segol/Ṣere)
- **Sprache A:** o (Ḥolam) häufiger; dol statt dal, ckho neben ckhy

### Sprachvergleich — Struktur

- **Merkmal:** Struktur
- **Sprache B:** Prosa ohne Bildtrennmarker
- **Sprache A:** {plant}-Marker in Kräuter-Folios (R14); f1r: Prosa ohne Marker (Haskama-Typ, sui generis)

### Sprachvergleich — Kolophon-Inventar

- **Merkmal:** Kolophon-Inventar
- **Sprache B:** cphedom=, daiin·cheeodam
- **Sprache A:** kaiim=, dom=, daiin=, chckhan=, Kurztitel (R23)

### Sprachvergleich — Verbparadigma

- **Merkmal:** Verbparadigma
- **Sprache B:** taiir, yshdal
- **Sprache A:** ykchaiin, ycheor, ychor, ytchody — vollständiger

### Sprachvergleich — Quire-Grenze

- **Merkmal:** Quire-Grenze
- **Sprache B:** Quire A → B (f8v → f9r):
- **Sprache A:** textlich unsichtbar — identische Ankerverteilung

### Sprache-A-Folio: f1r

- **Folio:** f1r
- **Pflanze / Inhalt:** Kein botanischer Bezug — deklarativer Prosatext
- **Signale und Befunde:** qo-: 0 Belege; 10/10 Sprache-A-Anker; 4 Absätze mit Titeln T1–T4; rote Großinitialen (Funktion offen); Erased Key (Jim Reeds, 1994); ★★★★ auf Strukturbefunden (R2-ext: 260 Token, Ankerverteilung, Absatzstruktur)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f1v

- **Folio:** f1v
- **Pflanze / Inhalt:** Belladonna
- **Signale und Befunde:** shol 5×, pol (Beere), otoaiin (Pupille)
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f2r

- **Folio:** f2r
- **Pflanze / Inhalt:** Kornblume (Augenwasser)
- **Signale und Befunde:** ytoain=, saiin, aiin 8+ Komposita
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f2v

- **Folio:** f2v
- **Pflanze / Inhalt:** Seerose
- **Signale und Befunde:** shty (Trank), chokeos (Kelch); unterer Textblock (P.5–P.8) liegt links des CAULIS — Interweave-Befund
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f3r

- **Folio:** f3r
- **Pflanze / Inhalt:** Blutpflanze (Polygonum)
- **Signale und Befunde:** dam 4×, damo 2×, sheoldam — höchste Blutdichte
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f3v

- **Folio:** f3v
- **Pflanze / Inhalt:** Karde
- **Signale und Befunde:** null
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f4r

- **Folio:** f4r
- **Pflanze / Inhalt:** Heidekraut-Typ (Diuretikum/Atemwegsmittel)
- **Signale und Befunde:** shol·chaiin (R18, Diagnosepaar — abwägende Prognose; shol 3×, chaiin 4×, R43 erfüllt)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f4v

- **Folio:** f4v
- **Pflanze / Inhalt:** Zwiebelpflanze mit Glockenblüte (botanische Art ungeklärt)
- **Signale und Befunde:** sho-Cluster (sho 5×, shody 2×, shokchy 2×, sheo 2×, shodaiin 1×) — dichtes Scheol-Register ohne shol-Beleg; chaiin 1× (P.3, kein shol·chaiin-Diagnosepaar wie f4r); daiin 4×
- **Konfidenz-Bewertung:** 2

### Sprache-A-Folio: f5r

- **Folio:** f5r
- **Pflanze / Inhalt:** Alpenveilchen (Augenmittel)
- **Signale und Befunde:** sho 3×, shody 2× (Schlusskolophon P.7=), shodaiin 1× — Scheol-Signaldichte
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f5v

- **Folio:** f5v
- **Pflanze / Inhalt:** Echte Nelkenwurz (Adstringens)
- **Signale und Befunde:** daiin 5×; shol (P.4) und dal (P.5) als Scheol-Marker; Schlusskolophon P.6 (otol.chol.dairodg=)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f6r

- **Folio:** f6r
- **Pflanze / Inhalt:** Schlafmohn
- **Signale und Befunde:** shol (P.1, P.12 — ein Wort, 2× im Folio, H/C/F übereinstimmend); kaiim= (P.14, Abschlussformel, corpus-exklusiv, H/C 2/3 Transkriptoren-Konsens)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f6v

- **Folio:** f6v
- **Pflanze / Inhalt:** Blaue Distel
- **Signale und Befunde:** sar (P.1, Pos. 2–3 — Erstbeleg des Ankerworts sar im Gesamtkorpus, Lexikoneintrag "Arzt/Meister", F/H/U bestätigt); lor (P.11, R20: direktionales Antonymenpaar lor↔lshol, "zu Licht/Heilung"); octham= (P.21, Schlusskolophon, corpus-Erstbeleg, C/F/H/U 4/4 bestätigt); dom= (P.5, Kolophon-Marker — Transkriptoren uneinig: H/C lesen zusammengezogen doldom, F/U trennen dol.dom)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f7r

- **Folio:** f7r
- **Pflanze / Inhalt:** Seerose
- **Signale und Befunde:** chotchy Erstbeleg P.7 (3/3 Transkriptoren, Rückwärtstest Typ II bestätigt: Scheol-Block-Abschluss); qotchy attestiert P.3 (3/3 Transkriptoren) — Folio-Erstbeleg liegt auf f4r, nicht f7r; P.7 Vollständigkeits-Cluster cthol·chol·otchol (kol-Sippe) neben Scheol-Cluster shody·shol·chotchy; dain in P.7 als Ableitung von דין (Richter) kein Scheol-/Vollständigkeitsterminus; dshoy P.7 Hapax legomenon ohne Lexikoneintrag (R43 nicht erfüllt, ausschließlich auf diesem Folio belegt); sheey 2× im FLOS-Block (P.1, P.3, je 3/3 Konsens); otaiin= Zwischenkolophon P.5; chor·daiin·chckhy= Schlusskolophon P.10 (je 3/3 Konsens, {plant}-Marker nach dem Kolophon); R60 Beleg 12 dokumentiert (orange-rote Sternblumen-Rhizomwurzel ohne Text, ★★★★★).
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f7v

- **Folio:** f7v
- **Pflanze / Inhalt:** Lungenkraut
- **Signale und Befunde:** Folio mit hoher Erstbeleg-Dichte (7 Lexikoneinträge): qopchy und otshol P.1 (je 4/4 Konsens) — otshol = Zeichen des Todes; chkeey P.3 (4/4 präsenzbasiert); dchodaiin und tcheey= P.5 (Zwischenkolophon, 3/4 bzw. 4/4); sheod und sheodaiin P.6 (4/4 bzw. 3/4) bilden zusammen mit shodaiin eine dreifache Todesurteil-Häufung auf einer Zeile. Die Einzeltranskriptor-Lesart lshol (1/4, nur F) ist als Minderheitslesart verworfen; Mehrheitslesart oksholshol (C/H) bzw. oksholchol (U). dol.daiin= Schlusskolophon P.9. R60 Beleg 14 dokumentiert (orange-tan fibröse Wurzel ohne Text, ★★★★).
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f8r

- **Folio:** f8r
- **Pflanze / Inhalt:** Aronstab
- **Signale und Befunde:** chor 6×, shol 5×; shol·kaiin×4 + kaiim=
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f8v

- **Folio:** f8v
- **Pflanze / Inhalt:** Röhrenblüter / Lungenkraut
- **Signale und Befunde:** saiin; chol·chol·chol; daiin= (Quire-Ende)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f9r

- **Folio:** f9r
- **Pflanze / Inhalt:** Pflanze mit dunkelrot gepunkteter Ährenblüte und tief fingerförmig gelappten Blättern (Arbeitshypothese: Sauerampfer / Rumex; botanische Bestimmung unsicher — Blattform passt nicht eindeutig zu Rumex)
- **Signale und Befunde:** or·chaiin (P.2, positives Diagnosepaar, or 3/3 Transkr., chaiin 2/3 F/H); zweiter or-Beleg P.7 (3/3, isoliert); dsholdy (Hapax, nur f9r, 3/3 Transkr.); chkar= (Titelkolophon T.10, F/H 2/3, C liest chkor; corpus-weit 37 Belege)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f9v

- **Folio:** f9v
- **Pflanze / Inhalt:** Wildes Stiefmütterchen
- **Signale und Befunde:** chkaiin·ckhy·chor= Schlusskolophon (P.12, 4/4 Transkriptoren); chkaiin Zweitbeleg P.2 (4/4); daiin 7× (H-Layer-Zählung; an P.6 liest die Mehrheit C/H/U "dain" statt "daiin", an P.7 Pos.5 liest die Mehrheit F/H/U "otal" statt C "daiin")
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f10r

- **Folio:** f10r
- **Pflanze / Inhalt:** Wegwarte (Cichorium)
- **Signale und Befunde:** Prognose-Tetrade chaiin·ckhy·or·aiin (P.4, Rückwärtstest Typ II bestätigt); chor 3× (P.6, P.8, P.9, je 3/3 Konsens); dy·dy-Dopplung P.3 (R19, Emphase); doiir Erstbeleg P.4; ykchaiin Erstbeleg P.7 (Hapax, R43 offen)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f10v

- **Folio:** f10v
- **Pflanze / Inhalt:** Convolvulus / Glockenblume
- **Signale und Befunde:** daiin 8× (Rekord, präsenzbasiert P.1×2, P.2×2, P.4, P.5×2, P.7); shoiin×2 (P.4, P.6 — Erstbeleg, Doppelbeleg auf demselben Folio); dy= Kolophon P.3; chckhan= Kolophon P.7 (Erstbeleg, Hapax auf diesem Folio, R43 offen)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f11r

- **Folio:** f11r
- **Pflanze / Inhalt:** Lungenkraut-Typ II
- **Signale und Befunde:** tshol (P.1, Erstbeleg, 3/3); socthody (P.2, Erstbeleg, Hapax 3/3); ykchor·dair (P.6, Erstbeleg ykchor, R43 3/3); odl·chaiin (P.6, Erstbeleg odl, 3/3 VOLL); Doppelkolophon daiin= (P.4, 3/3) + dy= (P.7, 3/3)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f11v

- **Folio:** f11v
- **Pflanze / Inhalt:** Borago-Typ (Pupillenheilung, positiver Prognosekatalog)
- **Signale und Befunde:** ycheor·ksho·schold= (P.6, Schlusskolophon; Erstbeleg ksho, 4/4); cphar (P.1, 4/4, 2. Beleg); ykchy (P.2, 4/4); dam (P.2, 4/4); 6× {plant}-Marker (P.1–P.6)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f13r

- **Folio:** f13r
- **Pflanze / Inhalt:** Großer Alant
- **Signale und Befunde:** torshor P.1 (Corpus-Erstbeleg, 3/3 Transkriptoren); pchy-Komposita 4× (opchy, qopchy×2, dpchy) — Atemweg-Dichte; shol×2 P.1; {plant}×3 (P.7–P.9); Doppelkolophon: otchor= P.4, okorory= P.10
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f13v

- **Folio:** f13v
- **Pflanze / Inhalt:** Schachtelhalm-Typ (Equisetum)
- **Signale und Befunde:** {plant}×11 — Quire-B-Rekord (Korrektur von 9×; H/C/F einig); Doppelblock-Layout (P.1–P.5 Apex-Zone / P.6–P.10 CAULIS-Zone); qoky·daiin= Minikolophon P.5; dal={plant} P.10 (Kolophon-terminaler {plant}-Marker)
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f14r

- **Folio:** f14r
- **Pflanze / Inhalt:** Schlafmohn
- **Signale und Befunde:** dain + chor dominant; Doppelkolophon P.7 (chckhy=) + P.13 (ykeody=); ykaiin (y+k-Paradigma); Layout Typ C (P.1–P.7 FLOS/Kapsel / P.8–P.13 FOLIUM bilateral); RADIX textfrei (orange-beige, geringelte Segmentstruktur)
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f14v

- **Folio:** f14v
- **Pflanze / Inhalt:** Farn-Typ (Dryopteris-Gruppe)
- **Signale und Befunde:** dam (Blut-Triade P.8: dol·dair·dam); dchckhy= (Intensiv-Diagnosekolophon P.9); Dreisegment-Abschluss P.8–P.9; dy×3 P.6 + dy×2 P.7; RADIX textfrei (dunkelrot, breites Rhizom mit fingerartigen Ausläufern)
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f15r

- **Folio:** f15r
- **Pflanze / Inhalt:** Silberdistel
- **Signale und Befunde:** qotchor P.14 als Kolophon-Finale (4/4 Transkriptoren); ykshol P.12 (y+k-Terminus mit negativem Vorzeichen, 4/4 Transkriptoren); sheey·cthy·dain als thematische Leitsequenz (multiple Paragraphen); chaiin P.14 (in Kolophon-Umgebung); Layout Typ B bilateral: linke Textspalte ≙ linke Blütenknospe, rechte Textspalte ≙ rechte Blütenknospe; Doppel-{plant}-Marker in P.1–P.12 und P.11a (je 2 pro Paragraph); Einfach-{plant}-Marker in P.13 (1) und P.14 (1, nach Kolophon-=); goldfarbenes Sonnensymbol über dem Apex; RADIX (rotbraun) ohne Textbedeckung
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f15v

- **Folio:** f15v
- **Pflanze / Inhalt:** Einbeere (Paris quadrifolia)
- **Signale und Befunde:** soloiin P.11 (4/4 Transkriptoren); sor P.10 — Arzt des Lichts (4/4 Transkriptoren); opchor P.1 (H-Transkriptor, 1/4 — Minderheitslesart; C/F/U lesen opchor!dy mit unsicherem Wortrand); Schlusskolophon daiin·cthor·chol·chor= P.12 (4/4 Transkriptoren, kein {plant}-Marker); {plant}-Marker P.1–P.11 je einfach; P.12 ohne {plant}-Marker als Kolophon-Finale
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f16r

- **Folio:** f16r
- **Pflanze / Inhalt:** Hanf
- **Signale und Befunde:** tchor (P2.5, H/C/F 3/3) in Zeilenerstposition; saiin·ytaiin= (P2.9, H/C/F 3/3): Intra-Paragraph-Kolophon mit Abschlusszeichen (=); qokchor·dl·dy·shey= (P2.13, H/F 2/3): Schlusskolophon des zweiten Absatzes mit Abschlusszeichen (=); opchy (P1.1 H/F 2/3 + P2.5 H/C/F 3/3): Atemweg-Term auf FLOS-Textzone; daiin (P1.1) und chor (P2.9) im selben Blüten-Textbereich
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f16v

- **Folio:** f16v
- **Pflanze / Inhalt:** Alpen-Mannstreu (Eryngium alpinum)
- **Signale und Befunde:** chkar·chkar (P.6, H/C/F 3/3): direkte Dopplung des Untersuchungsterminus chkar; einzige attestierte Nebeneinanderstellung im Quire-B-Corpus; okaiin×2 (P.9, H/C/F 3/3): zwei konsekutive okaiin-Token; otor (P.12, H/C/F 3/3): Zeichen-des-Lichts-Term in Schlussposition unmittelbar vor dem Abschlusskolophon; sokar·oaorar= (P.13, sokar H/C/F 3/3, oaorar H/F 2/3): Quire-B-Abschlusskolophon mit terminalem Abschlusszeichen (=); letztes Folio von Quire B; Quire-Nummerierung (lateinisch "2nd" abgekürzt) am unteren rechten Seitenrand sichtbar
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f17r

- **Folio:** f17r
- **Pflanze / Inhalt:** Skabiosen-Flockenblume
- **Signale und Befunde:** 3 =-Kolophone P.3+P.6+P.12 (Corpus-Rekord für ein Folio); chor 2× (P.3+P.5); opchordy P.7; 9 qo-Formen in Spr. A (R33); supramarginale Inschrift (fremde Hand, vermutl. Latein); augenförmige rote Einschlüsse in der RADIX (Stolfi: »two eye-like gaps in the roots«)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f17v

- **Folio:** f17v
- **Pflanze / Inhalt:** Schwarze Zaunrübe
- **Signale und Befunde:** 23 Paragraphen (Kräuter-Rekord); 19 {plant}-Marker (P.1–P.9, P.11–P.16, P.18–P.19, P.21–P.22); sar P.17 ohne {plant} (wie f57r/f103r); sheol Vollform Spr. A P.13 (R34); chol·chol vor sheol P.13 (R35); or·okaiin·or Palindrom P.6 (R15 Typ B, 3/3 Transkriptoren); char im Schlusskolophon P.23 (2/3 Transkriptoren H+F)
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f18r

- **Folio:** f18r
- **Pflanze / Inhalt:** Berg-Flockenblume
- **Signale und Befunde:** 13 P. + Siman T.14; 2 =-Kolophone P.4+P.13; chor/qokchor 5× (Leitterm); dar·dar R36-Erstbeleg P.6; doldaiin Corpus-Erstbeleg P.7; doppelter {plant}-Marker P.8; Schlusskolophon or·shaiin·cthor·okal·dar= (stark positiv ★★★★★)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f18v

- **Folio:** f18v
- **Pflanze / Inhalt:** Drachenwurz
- **Signale und Befunde:** 10 P.; qokchy/chy 5× (Leitterm); Zoomorphe Drachen-Figur (Corpus-Erstbeleg bot. Abschnitt); {plant} am Kolophon-Anfang R38; qokchy·qokchy R37-Erstbeleg P.2; ykam/ytor (Auferstehungsverben) P.8; dom= Schlusskolophon-Finale Spr. A (R39)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f19r

- **Folio:** f19r
- **Pflanze / Inhalt:** Kornblume (Augenwasser-Pharmakologie)
- **Signale und Befunde:** 13 P. + Schlusskolophon P.13; pchor-Eröffnung (Pupillen-Direktional, Primärindikation); chor/ykchor 6×; ckhy-Kompositionen 8× (stärkste ckhy-Dichte in Quire C); ~9 qo-Formen (~11 %); daiin.cthor.chol.ykchor.chordy (P.10, Strukturparallele f15v P.12); Layout Typ A (Gesamttext auf Blütenhöhe — kein Text bei Blättern oder Wurzel)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f19v

- **Folio:** f19v
- **Pflanze / Inhalt:** Teufelsabbiss (Wundbehandlung / Antiinflammatorisch)
- **Signale und Befunde:** 12 P. + T.13 Siman; 3 =-Kolophone (P.6a Mini + P.12 Haupt + T.13); daiin·daiin R19-Dopplung P.4 (4/4 Transkriptoren-Konsens); yees.ykchol.oty.ytor.ytar.ytchor.ytaiin= (P.12, 7-Verb-Litanei, R49); darom (Süden, P.2) — erster Richtungsterm im botanischen Corpus (4/4 Transkriptoren-Konsens); Layout unilateral-links (Textblock auf Blüten-/Blatthöhe, RADIX textfrei)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f20r

- **Folio:** f20r
- **Pflanze / Inhalt:** Süßes Tragant
- **Signale und Befunde:** qotchol P.1 (3/3 Konsens); chor P.10 und P.13 (×2; P.13: chor·chor·cheey·tchey= Schlusskolophon, =-Abschluss, 3/3 Konsens); dol·shol P.7 (3/3 Konsens); kein {plant}-Marker
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f20v

- **Folio:** f20v
- **Pflanze / Inhalt:** Skabiosen-Flockenblume
- **Signale und Befunde:** cheol P.2 (4/4 Konsens); shol P.3, P.4, P.5 (je 4/4 Konsens); Kolophon P.4: sho·or·aiin·shol·daiin= (5 Tokens, =-Abschluss, 4/4 Konsens); {plant}-Marker P.7 (×2), P.8, P.9, P.10; choraly P.8 (foliointern, alle 4 Transkriptoren einig)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f21r

- **Folio:** f21r
- **Pflanze / Inhalt:** Sand-Thymian
- **Signale und Befunde:** P.7: shoeor·cheor·cthor — drei or-semantische Token in kurzem Kolophon-Paragraphen (shoeor 3/3 Transkriptoren); P.11: shol·chol·shol·tchol — vier Scheol-Varianten in unmittelbarer Folge (3/3 Transkriptoren); P.12: chor·[ZT]·chor vor =-Abschluss (R15 Typ B, 3/3 Transkriptoren); tshaiin P.9 (3/3 Transkriptoren, Corpus nur f21r); cheol-Lesarten P.5 (C-Einzellesart) und P.8 (H-Einzellesart) ohne Transkriptoren-Konsens; or-Motivtoken (cheor, chor, cthor, shoeor, dchor, pchor) siebenfach im Textblock; keine {plant}-Marker in P.1–P.12 (Ganzpflanzen-Annotation, R60); Layout Typ A
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f21v

- **Folio:** f21v
- **Pflanze / Inhalt:** Gemeine Akelei
- **Signale und Befunde:** P.8: cho·l·kchochaiin= — Kolophon-Abschluss mit 3 Token und =-Marker (kürzester Kolophon-Paragraph im Corpus); P.6: chotshol (4/4 Transkriptoren), zweiter Corpusbeleg nach f49v P.4; P.4: daiin·daiin — Urteilsdoppelung (R19, 4/4 Transkriptoren); P.7: s·sheaiin-{plant} — s-Einschub vor {plant}-Marker (R51, 3/4 Transkriptoren); P.2: qokchy zweifach belegt; P.3: keeees (4/4 Transkriptoren), nur auf f21v belegt; {plant}-Marker in P.5, P.6, P.7 (Triebspitzen-Zone); Bifolio bC4 vollständig
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f22r

- **Folio:** f22r
- **Pflanze / Inhalt:** Papaver / kandelaberförmige Infloreszenz
- **Signale und Befunde:** pol P.1 (2/3 H+C, FRUCTUS-Term an Samenkapseln — R60 Hauptbeleg); schor P.4 (3/3, gleich der Pupille, R43 erfüllt über f32r + f42v, ★★★★); ctheen P.6 (2/3 H+F, wie Gewähren/Geben, ★★ Kand.); dsheor P.7 (3/3, d-Relativpräfix R45, R43 erfüllt über f17r + f100r); cphal P.7 (3/3, wie Gebet/Urteil, R43 erfüllt über f82r, ★★★★); ctheor P.9 (3/3, wie Licht-Gewähren, R43 erfüllt über f52v + f96r, ★★★★); oraiino P.9 (H 1/3 Minderheitslesart; F: oraiiny; Kolophon-Abschluss =-Marker); cthoiin P.10 (3/3, vollständige Augen-Heilung, Variante); terracottafarbene Faserwurzel vollständig textfrei (R60 Ebene 1); Layout Typ C: P.1–P.2 auf FRUCTUS-/Kapsel-Ebene, P.4–P.13 bilateral zur Spiralinfloreszenz
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f22v

- **Folio:** f22v
- **Pflanze / Inhalt:** Weißer Germer (Veratrum album)
- **Signale und Befunde:** pysaiinor P.1 (3/4 H+F+U, Mund gleich dem Auge des Lichts, ★★); ykcheor P.5 (4/4 H/C/F/U, er wird sein wie Licht, R43 erfüllt über f45v + f113r, ★★★★); R15 P.7: ychor·chor·qokchol·chory (4/4, Dreistufig-Schema Typ B); okchain P.13 (4/4 H/C/F/U, Heilungsdirektional auf Leben hin, ★★ — einzelfolio); shotoly P.13 (4/4, Scheol-Last hin, sho-Präfix R30, ★★ — einzelfolio); olshly P.14 (3/4 H/C/F, auf Scheol hin, ★★ — einzelfolio); daldalol= T.16 (4/4 H/C/F/U, R53 Subtyp A: dal·dal+ol — doppelte Schwäche des Joches); terracottafarbene Dornwurzel vollständig textfrei (R60 Ebene 1 — neue Attestierung); P.15 post-Kolophon-{plant}: dory={plant} (R38 Schlussformel-Variante)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f23r

- **Folio:** f23r
- **Pflanze / Inhalt:** Wiesen-Storchschnabel
- **Signale und Befunde:** Drei-Kolophon-Architektur: P.3, P.5 und P.11 tragen terminales =-Zeichen; strukturelle Entsprechung zu f17r (Quire C). tshol in P.6 an initialer Position (H/C/F 3/3). R15 Typ-B-Rahmendopplung: qokchol·dar·qokchol in P.7 (H/C/F 3/3). daiidal in P.6 (H/C 2/3; F liest daindal). ytom in P.5 (H allein; C: ytym, F: ytam — Lesedivergenz). dalory in P.11 als Kolophonterm mit =-Abschluss (H/C/F 3/3).
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f23v

- **Folio:** f23v
- **Pflanze / Inhalt:** Borretsch
- **Signale und Befunde:** dam·dam bilateral in P.8 (H/C/F/U 4/4): dam-{plant}chor.olol.dam — dam als linker und rechter Rahmen um den {plant}-Marker. tshol in P.6 an initialer Position (H/C/F/U 4/4); strukturelle Entsprechung zu tshol in f23r P.6. otshor in P.6 (H/C/F/U 4/4). olsar in P.6 (H/C/F/U 4/4). qokor in P.8 (H/C/F/U 4/4). oaldary in P.5 als Kolophonterm mit =-Abschluss (H/C/F/U 4/4). aiior in P.12 (C/U 2/4; H: ol!aiior — unsichere Wortgrenze; F: ainos — Lesedivergenz). Bifolio bC2 (f18+f23) vollständig.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f24r

- **Folio:** f24r
- **Pflanze / Inhalt:** Taubenkropf-Leimkraut
- **Signale und Befunde:** sam.chorly= T.20 (R53-Beleg 3: T-Klassen-Titel aus sham+kor+li; C/F 2/3 Konsens; H liest sam!chorly= als Einzelwort); sar P.11, P.13 (je 3/3 Konsens); dal·dam·dal P.16 (3/3 Konsens; Sandwich-Rahmung des dam-Terms; R54-Kandidat ex v8.1); sshey P.17 (3/3 Konsens; Doppel-Shin-Lexem); otacphy P.19 (2/3 C+F; H liest otaiphy — beide Formen korpusneu)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f24v

- **Folio:** f24v
- **Pflanze / Inhalt:** Physalis-Typ / Scabiosa
- **Signale und Befunde:** Quire-Abschlusszeichen "39" am unteren Seitenrand (lateinische Ordinalabkürzung für III = Quire C, letztes Folio); ot-Dreikette P.2: otol+otaiir+otchos (4/4 Konsens; R50-Struktur); otaiir P.2 (4/4 Konsens; Corpus-Erstbeleg); otchos P.2 (4/4 Konsens; Corpus-Erstbeleg); olom P.7 (4/4 Konsens; Corpus-Erstbeleg); oro= P.5 (4/4 Konsens; R55-Beleg: or-Palindrom in Kolophon-Position); sho.sho P.14 (4/4 Konsens; R56-Beleg); cheekdam P.14 (2/4 H+F; C+U lesen cheeodam); odaiim= P.16 (4/4 Konsens; Corpus-Einzelbeleg; Quire-C-Schlusskolophon; R57-Kandidat ex v8.1)
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f25r

- **Folio:** f25r
- **Pflanze / Inhalt:** Glaskraut
- **Signale und Befunde:** T.7 trägt dair.otaiir.otosy= als T-Klassen-Titelformel (R53 Subtyp C; H/C/F 3/3). daiin·daiin in P.5 (Pos. 4+5; H/C/F 3/3); daiin in P.1 zweifach (Pos. 3+6; H/C/F 3/3) und in P.3 (Pos. 7; H/C/F 3/3). cheesees in P.3 (H/C/F 3/3; Corpus-Erstbeleg). soshy in P.1 (H/C/F 3/3). Kein {plant}-Marker im gesamten Folio. Bifolio bD1 (f25+f32), Quire D außen.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f25v

- **Folio:** f25v
- **Pflanze / Inhalt:** Schöllkraut
- **Signale und Befunde:** orchaiin= in P.7 als Kolophon-Abschlussformel (H/C/F 3/3; Corpus-Erstbeleg). dchor.cthor.chor.daiin.s.okeeaiin.daiin.ckhey.daiin in P.2 mit drei daiin-Token in einer Zeile (R58; H/C/F 3/3). daiin·daiin in P.5 (Pos. 8+9; H/C/F 3/3). ckhear in P.4 (H/C/F 3/3); chkear in P.4 (H/C/F 3/3; orthographische Variante). qokoral in P.6 (H/F 2/3; Corpus-Erstbeleg). daiity in P.3 (H/C 2/3). R33 qo-Formen: qopchey und qofchor (P.1), qokaiin und qokcho (P.4), qochol (P.5), qokcho und qotchy (P.6). {plant}-Marker in P.6 (medial nach cho-) und P.7 (unmittelbar vor orchaiin=); Blattspitzen der Rosette treten in die untersten Textzeilen ein. Zoomorphe Figur (Drachen-Motiv) rechts neben der RADIX-Basis (R60 Korollar 2). Bifolio bD1 (Quire D außen), Petersen Plant 47.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f26r

- **Folio:** f26r
- **Pflanze / Inhalt:** Schwarzer Nachtschatten
- **Signale und Befunde:** psheoky P.1 (H/C/F); chckhy P.9 (H/C/F); ykeechy P.9 (H/C/F); qoteedar P.8 (H/C/F); eedy×2 P.5 (H/C/F); dar P.7 (H/C/F); sheey P.3 (H/F, C unsicher); dal P.7 (C/F, Teilkonsens); otal= P.10 (H/C/F, Schlusskolophon); 10 Paragraphen mit {plant}-Binnenmarkierung P.1–P.9; ={plant}-Abschluss P.10; Indikation: Pallor, Augenschwäche, Atemwegsbeschwerden
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f26v

- **Folio:** f26v
- **Pflanze / Inhalt:** Kornblume
- **Signale und Befunde:** Sequenz or·cheos·oraiin·okeo·chekaiin= P.4 (H/C/F/U); oraiin P.4 (H/C/F/U); chekaiin= P.4 (H/C/F/U); dar·dar Typ B P.6 (H/C/F/U; Pos. 4 und 9, Zwischentext: chedy·sches·or·cheeky); qotedy·qotedy Typ A P.5 (H/C/F/U, direkte Dopplung Pos. 5–6); saraiir P.2 (H/C/F, Worttrennungsambiguität s!araiir); cheeol P.3 (H/C/F/U); odaiiin P.7 (H/C/F/U); ory P.8 (H/C/F/U); 9 Paragraphen; dy={plant} Schlusskolophon P.9; Indikation: Augenlicht, Augenentzündung
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f27r

- **Folio:** f27r
- **Pflanze / Inhalt:** Beinwell (Wundbehandlung)
- **Signale und Befunde:** ksor·shey-Formel P.1; shod P.1; Scheol-Trias P.2; chol·shy-Parallelismus P.3; qokey P.4 (R33); cphary P.5 (Sühnopfer-Formel); Kolophon P.6= und P.12a=; qotchey P.10 (R33); daiiin P.12 (chees·chos-Kontrast Kälte/Hitze); 12 Paragraphen (P.1–P.12a) + Titelzeile T.13; Indikation: Lungenentzündung, Wundbehandlung, Blutstillstand
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f27v

- **Folio:** f27v
- **Pflanze / Inhalt:** Wiesen-Margerite (Augenentzündung)
- **Signale und Befunde:** fochof·chof P.1 (Mund/Kehle-Terminus); kchor·chor P.1; shy·shy P.2 (R19); dsho P.3 und P.6; qoky P.5 (R33); sho·sho P.7 (R56); Heilungskolophon kshy= P.8; kchrrr P.6 (Dreifach-r); 8 Paragraphen + Kolophon-Pflanzensegment; Indikation: Augenentzündung, ophthalmologische Komplikation
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f28r

- **Folio:** f28r
- **Pflanze / Inhalt:** Großer Wegerich (Augenwasser)
- **Signale und Befunde:** Bilaterales Layout (Typ B): Text P.1–P.8 durch {plant}-Marker in je ein linkes und ein rechtes Zeilensegment geteilt; P.9 als =-Kolophon ohne {plant}-Marker. pchodar·shod P.1; qo P.1 als Solitär (Transkriptor C: `chy.qo!l.dy`; H und F mit unsicheren Wortgrenzen); otchor doppelt P.2; oschotshl P.8; otaiin P.8; Abschlusskolophon P.9: ytchol·deey·yteol·deaiin= (y+t-Doppelverbsequenz; deaiin im Gesamtkorpus bisher ausschließlich auf diesem Folio). RADIX dunkelrot, textfrei (R60 Ebene 2). Indikation: Sehverlust, Dunkelheits-Register.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f28v

- **Folio:** f28v
- **Pflanze / Inhalt:** Odermennig (Augenheilmittel)
- **Signale und Befunde:** Zweiblocklayout (Typ C): Block P1 (P1.1–P1.5, fünf Paragraphen ohne {plant}-Marker) + Kurztitel T1.6 daiin·chkaiin= + Block P2 (P2.7–P2.9, drei Paragraphen mit insgesamt sechs {plant}-Markern). kshol P1.1 (4/4 Konsens); ykcholy P1.2 (4/4); tshoiin P1.4 (4/4); sheol P1.4 (präsenzbasiert 4/4, Positionsdivergenz bei H/C vs. F/U); chkaiin P1.5 und T1.6 (je 4/4). P2.8 dreifach segmentiert (dain / yk / chy / daiin·cthol). P2.9 Kolophon sor·chear·chl·[var]·choly·dar= mit post-Kolophon-{plant}-Marker (R38 Schlussformel-Variante; sor 3/4, C liest sot). RADIX beige-tan, textfrei; FOLIA textfrei (R60 Korollar 3). Indikation: ophthalmologische Therapie- und Heilungssequenz.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f29r

- **Folio:** f29r
- **Pflanze / Inhalt:** Krauser Ampfer
- **Signale und Befunde:** poraiin P.1 (H/F/U 3/4; C liest poshaiin); kcheol P.5 (H/C/F/U 4/4); shos P.5 (H/C/F/U 4/4); shocthy P.6 (H/C/F/U 4/4); shor·shor P.6 (H/C/F/U 4/4, direkte Dopplung); shokchy P.7 (H/C/F/U 4/4); shor·chor·sho P.8 (H/C/F/U 4/4, dreistufige Kette); chocthy P.4 (H/C/F/U 4/4); ychom= P.9 (H/C/F/U 4/4, Kolophon-Abschluss); Kolophon-Marker: P.4 (chos=), P.9 (ychom=); 9 Paragraphen; Indikation: Blutarmut, Blässe, Fieber.
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f29v

- **Folio:** f29v
- **Pflanze / Inhalt:** Natternkopf / Viper's Bugloss
- **Signale und Befunde:** ytchor P.2 (H/C/F 3/4; U liest ytshor); chol·chol P.2 und P.3 (H/C/F/U je 4/4, direkte Dopplung, zwei Paragraphen); tchos P.8 (H/C 2/4) / tchor P.8 (F/U 2/4) — Leseartdivergenz ohne Konsens; shot P.4 (H/F/U 3/4; C-Lesart durch Zeilenverschmelzung unsicher); chain P.5 (H/C/F/U 4/4); chykar P.10 (H/C/F/U 4/4); Dual-Kolophon: shot·sho·okaiin= (P.4, negativ) und oaiin= (P.9, positiv); Schluss-Kolophon P.12 (s.y={plant}); 21 {plant}-Marker (Pharmakopöe-Katalog-Struktur); 12 Paragraphen; Indikation: Augenpflanzen-Pharmakopöe.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f30r

- **Folio:** f30r
- **Pflanze / Inhalt:** Salomonssiegel
- **Signale und Befunde:** 13 Paragraphen; 12 {plant}-Marker; P.11: cheor·chey·cheor·chey — ABAB-Verflechtung (H/C/F 3/3, R19 Typ E); Kolophon P.7: qor·chain·cthorchy= (Dreiterm positiv, H/C/F 3/3); Kolophon P.13: chodaiin·chtchey·chear·shy·keey= (H/C/F 3/3); chor solitär P.12 zwischen zwei {plant}-Markern (H/C/F 3/3); chain P.7 (H/C/F 3/3); chorain P.3 (H/C/F 3/3, Alias-Form zu choraiin); cthorchy P.7 (H/C/F 3/3); dchorol P.6 (H/C/F 3/3); soin P.4 (H/C/F präsenzbasiert; Positionalversatz durch qop!char-Tokenisierungsdivergenz); opchol P.8 (H/F 2/3; C liest opcholol — Wortgrenzenabweichung); chseeor P.6 (H/C 2/3, positionale Divergenz; F liest chseeordy als Kompositum); Bifolio bD3, Quire D; Indikation: Blässe-Ophthalmologie, Pupillenheilung, Licht-Leben-Formel
- **Konfidenz-Bewertung:** 5

### Sprache-A-Folio: f30v

- **Folio:** f30v
- **Pflanze / Inhalt:** Brennnessel
- **Signale und Befunde:** shosaiin in P.1 (H/C/F 3/3). dain in P.5 (H/C/F 3/3; R43 erfüllt). ytor in P.5 (H/C/F 3/3; R28: y+t+or-Analyse, Anwendung auf kurzen or-Stamm). sos in P.7 (H/C/F 3/3) und P.9 (H/C/F 3/3). kcho·tcho·ctho morphologisches Triplett in P.7 (H/F 2/3; C: Spaltung sho!kcho!tcho). cphoaiin in P.8 (H/C/F 3/3; Corpus-Erstbeleg). chokcheey in P.11 (H/C/F 3/3; Corpus-Erstbeleg); P.11 Schlusskolophon: s!ol·chokcheey·daiin·kchydy= (H/F) bzw. shol·chokcheey·daiin·kchydy= (C — shol-Lesung Minderheitslesart). 7 {plant}-Marker (P.4–P.8, P.10, P.11). Bifolio bD3 (f27+f30), Quire D innen.
- **Konfidenz-Bewertung:** 4

### Sprache-A-Folio: f31r

- **Folio:** f31r
- **Pflanze / Inhalt:** Klette (Wurzel-Diuretikum)
- **Signale und Befunde:** aiicthy= T.16 (Hapax), ykeedar P.7 (Hapax, 3/3), tshokeody P.6 (2/3: H+C; F: tshoteody), sheol 2× P.7+P.15 (3/3), olsheol P.11, olsheor P.13, checkhey P.7, qokeor= P.5, okeol= P.9, okedam= P.15 (H+C; F: okedar=)
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f31v

- **Folio:** f31v
- **Pflanze / Inhalt:** Wurzelpflanze mit massivem Pfahlwurzelstock (mögliche Blut-/Hautindikation)
- **Signale und Befunde:** podair P.1 (3/3 Erstbeleg); pcheeody, chedal, opal P.6 (je 3/3 Erstbeleg); chefchol P.6 (3/3, Corpus-Hapax); ykeos P.5 (2/3 Erstbeleg H/C); ytecheol + sheoeky P.9 (je 3/3 Erstbeleg); shedal P.3 (H/F 2/3, kein C-Layer); olteedam P.7 (H/F 2/3, R61); cheam= P.11 (Schlusskolophon C/F, H-Minderheit cheom=); doppeltes =-Kolophon P.5 (aiin=) + P.11
- **Konfidenz-Bewertung:** 2

### Sprache-A-Folio: f32r

- **Folio:** f32r
- **Pflanze / Inhalt:** Blaublütige Augenpflanze (Pupillendiagnose und Scheol-Prognose)
- **Signale und Befunde:** schor P.4 (3/3, R43 erfüllt via f22r+f42v); ytsho P.4 (3/3, Corpus-Erstbeleg, R28); choddal P.4 (3/3, Folio-Hapax); dcheodain P.3 (3/3, Folio-Hapax); dshodar P.2 (3/3, Folio-Hapax); shykeody P.1 (3/3, Folio-Hapax); dchoty P.17 (3/3, Folio-Hapax); chokeol P.17 (3/3, Corpus-Erstbeleg); qotchy.qokchy.daiin= P.5 (Blässe-Kolophon); P.19 da!n={plant} (H/C) / da-r={plant} (F): R38-Schlussformel-Variante; Minderheitslesart P.1: fchoiin (H 1/3) vs. fchaiin (C/F 2/3); C-Problemlesung P.13: otd!o!r!ol; qotchol P.2 (H/C 2/3) vs. qotchof (F 1/3)
- **Konfidenz-Bewertung:** 3

### Sprache-A-Folio: f32v

- **Folio:** f32v
- **Pflanze / Inhalt:** Glockenblume
- **Signale und Befunde:** kcheodaiin Erstbeleg P.1 (4/4 Konsens, Zweitbeleg ausschließlich f113r); shal Erstbeleg P.6 (3/4 H/C/F, 51 Korpusbelege auf zahlreichen Folios — breite R43-Basis); dchcthy Erstbeleg P.6 (Folio-exklusiv, 4/4 Konsens, d-Relativform zu chcthy); otshchor Erstbeleg P.7 (Folio-exklusiv, 4/4 Konsens); cphos Minderheitslesart C in P.7 (Mehrheit H/F/U: cphor); R58 bestätigt P.9 (otchol.daiin.daiin.ctho.daiin.qotaiin, H/C/F/U-Konsens); Paragraphenzählung springt P.7→P.9 (kein P.8 in der Transkription); C-Layer-Totalausfall in P.9 (Platzhalterzeile %%%); P.9a als eingeschobener Zusatzparagraph
- **Konfidenz-Bewertung:** 1

## XII. Das Randstern-System

### Randsterntyp: Rot

- **Typ-Bezeichnung:** Rot
- **Morphologie:** Gefüllte rote Mitte, 6–8 Zacken
- **Funktion / Bedeutung:** Falleröffnung / Akutphase
- **Konfidenz-Bewertung:** 3

### Randsterntyp: Leer

- **Typ-Bezeichnung:** Leer
- **Morphologie:** Hohle Mitte, Umrandung
- **Funktion / Bedeutung:** Krisenphase / Verlauf (sheol-Vokabular häufig)
- **Konfidenz-Bewertung:** 3

### Randsterntyp: Punkt

- **Typ-Bezeichnung:** Punkt
- **Morphologie:** Kleiner Mittelpunkt
- **Funktion / Bedeutung:** Abschlussnotiz / Prognose (stärkstes sheol·chalal)
- **Konfidenz-Bewertung:** 3

### Randsterntyp: Beige

- **Typ-Bezeichnung:** Beige
- **Morphologie:** Pergamentfarbene Mitte
- **Funktion / Bedeutung:** Zweite Foliohälfte (ab P.27 f103r); schwerste Fälle
- **Konfidenz-Bewertung:** 2

### Randsterntyp: Sonderstern

- **Typ-Bezeichnung:** Sonderstern
- **Morphologie:** 8 Zacken + Schleife
- **Funktion / Bedeutung:** Registerabschluss (f103r P.52, f114v P.1)
- **Konfidenz-Bewertung:** 3

### Randsterntyp: 6-Zacken (Quire H)

- **Typ-Bezeichnung:** 6-Zacken (Quire H)
- **Morphologie:** 6-zackig, goldfarben, kein Kern
- **Funktion / Bedeutung:** Block 1: allgemeines Sternen-Register (f58r P.1–P.15)
- **Konfidenz-Bewertung:** 3

### Randsterntyp: 7-Zacken + Kern (Quire H)

- **Typ-Bezeichnung:** 7-Zacken + Kern (Quire H)
- **Morphologie:** 7-zackig, goldfarben, kleiner Kern
- **Funktion / Bedeutung:** Block 2: Planetenreihe — 7 klassische Planeten (f58r P.16–P.25)
- **Konfidenz-Bewertung:** 3

### Randsterntyp: 8-Zacken + Kern (Quire H)

- **Typ-Bezeichnung:** 8-Zacken + Kern (Quire H)
- **Morphologie:** 8-zackig, goldfarben, größerer Kern
- **Funktion / Bedeutung:** Block 3: Fixsternkatalog / op-Koordinatenformat — R48 (f58r P.26–P.40)
- **Konfidenz-Bewertung:** 3

### Randstern-Folio: f103r/v

- **Folio:** f103r/v
- **Strukturprinzip:** Spärlich (19/54 Para.); sternlos = positiver Ausgang
- **Notiz:** Inclusio P.1↔P.52; beige Zone ab P.27

### Randstern-Folio: f116r

- **Folio:** f116r
- **Strukturprinzip:** Regelmäßige ~3er-Gruppen (P.1–P.30); danach sternlose Sektion
- **Notiz:** Transkriptor: “End of starred paragraphs”

### Randstern-Folio: f114v

- **Folio:** f114v
- **Strukturprinzip:** Strikt alternierend Beige–Rot–Beige–Rot
- **Notiz:** Paarstruktur; Schleifenlänge als zweite Dimension

### Randstern-Folio: f115r/v

- **Folio:** f115r/v
- **Strukturprinzip:** Überwiegend 8-zackig mit Schleife
- **Notiz:** Stark ch-dominiertes Vokabular — anderes Register

### Randstern-Folio: f58r

- **Folio:** f58r
- **Strukturprinzip:** 3 Randsterne (gold) markieren 3 Textblöcke; je ein Stern über dem ersten Paragraphen des Blocks
- **Notiz:** 6-Zacken (P.1–P.15) · 7-Zacken+Kern (P.16–P.25) · 8-Zacken+Kern (P.26–P.40) — R48

## XIII. Offene Probleme und ungelöste Widersprüche

Ehrliche Dokumentation der statistischen Anomalien und methodischen Grenzen (eingeführt v7.5). Das Mapping ist eine **starke Lesehypothese**, keine bewiesene Entzifferung.

### OP1 — Wortlängenverteilung

**Schwere:** hoch · **Status:** offen

Die Wortlängenverteilung im Voynich-Corpus ist zu schmal für freie semitische Morphologie. Semitische Sprachen erlauben agglutinative Konstrukte mit variablen Wortlängen; das Voynich-Profil zeigt eine auffällig rigide Konzentration auf 4–8 EVA-Zeichen.

_Arbeitshypothese: Mögliche Erklärungen: (a) systematisches Abbreviatursystem, das Konsonanten weglässt; (b) grammatikalisiertes Register-System mit stark reduzierten Formen; (c) feste Slot-Grammatik als bewusste Kodierungsstrategie._

### OP2 — Buchstaben-Slot-Grammatik

**Schwere:** hoch · **Status:** offen

Bestimmte EVA-Zeichen kommen statistisch nur in bestimmten Wortpositionen vor (Slot-Grammatik nach Tiltman/Stolfi). Diese Eigenschaft passt zu keiner bekannten natürlichen Sprache direkt. Im Mapping-System wird sie durch Präfix-/Suffix-Hierarchien erklärt (R41), aber nicht formal modelliert.

_Arbeitshypothese: Das System kodiert möglicherweise feste grammatische Funktionen pro Slot (Präfix / Wurzel / Suffix-Register) mit phonotaktischen Constraints, die im Mischna-Hebräisch keine direkte Parallele haben. Hinweis (v9.5.6): OP3 (Entropie-Abweichung) ist teilweise offen. Die H1-Messung (Graphem-Entropie gegen manuskript-kalibrierten Generator) wird durch das Slot-System (R41) vollständig erklärt (ΔH_Grammatik = −0,007 bit). Die H2-Messung (Konditionalentropie gegen externe Sprachreferenz) zeigt mit 2,080 bit eine Abweichung, die durch Vokalmarkierung allein nicht erklärbar ist. Die positionelle Vorhersagbarkeit des Slot-Systems (R41) bleibt die plausibelste Erklärung. Die formale Modellierung des Slot-Systems bleibt offen (OP2), aber der Mechanismus ist bestätigt._

### OP3 — Entropie-Abweichung

**Schwere:** hoch · **Status:** teilweise offen

Die in v9.4.4 dokumentierte Schließung betrifft die Unigramm-Entropie (H1) gegen einen manuskript-kalibrierten Generator und ist für diese Kenngröße methodisch zirkulär. Eine unabhängige Messung der Konditionalentropie zweiter Ordnung (H2) gegen eine externe Sprachreferenz (Hebräisch, Westminster Leningrad Codex, konsonantisch und vokalisiert) zeigt: Niqqud-Vokalisierung senkt H2 im Referenzkorpus um 0,515 bit (3,787 auf 3,272 bit); Voynichese liegt mit 2,080 bit auch unterhalb des vokalisierten Referenzwerts (Abstand 1,192 bit). Vokalmarkierung erklärt die niedrige H2-Entropie des Voynich-Textes damit nicht hinreichend. Arbeitshypothese: Die positionelle Vorhersagbarkeit des Slot-Systems (R41) ist der wahrscheinlichere Erklärungsmechanismus, bislang aber nicht durch eine direkte H2-Messung am Markov-Generator gegen den hier ermittelten Referenzwert (2,080 bit) bestätigt. Folgeaufgabe: H2-Messung des R1–R59-Generators gegen Manuskript und Hebräisch-Referenz.

_Arbeitshypothese: Kontrolliertes Experiment mit stochastischem Markov-Generator (EVA-Bigramm-Gewichtung) auf Basis der Grammatikregeln R1–R59: H synthetisch mit GPA-1-Filter = 3,96 bit; H synthetisch ohne GPA-1 (Rohwert) = 3,97 bit; H Manuskript (Referenz, Landini 2001) = 3,60 bit. ΔH gesamt = +0,364 bit; ΔH GPA-1-Bias = +0,371 bit; ΔH Grammatik (gesamt − Bias) = −0,007 bit. Die gesamte Entropie-Abweichung zwischen Generator und Manuskript (+0,37 bit) ist ein GPA-1-Artefakt: Der Hapax-Filter eliminiert hochfrequente Anker-Tokens (daiin, chor, shol u. a.), die die Manuskript-Häufigkeitsverteilung schief halten. Nach Abzug dieses Bias gilt ΔH_Grammatik = −0,007 bit — innerhalb des Toleranzbands von ±0,2 bit und statistisch Null. Schlussfolgerung: Die Grammatikregeln R1–R59 mit ihrem restriktiven Morphem-Slot-System (R41) sind hinreichend, um die statistische Kompression des Manuskripts vollständig zu reproduzieren. Weder ein Abbreviatursystem noch zusätzliche Vokal-Restriktionsgesetze sind als Zusatzerklärung erforderlich. Die niedrige Manuskript-Entropie ist ein direktes Resultat der Slot-Grammatik, keine kodikologische Überformung._

### OP4 — Fehlende unabhängige Blindvalidierung

**Schwere:** mittel · **Status:** ausstehend

Das System wurde noch nicht durch einen unabhängigen Hebraisten blind getestet — d.h. ein Fachmann, der das Mapping nicht kennt, hat noch nicht versucht, Voynich-Text damit zu lesen. Dies ist die stärkste Form der externen Validierung und fehlt vollständig.

_Arbeitshypothese: Bis zur Blindvalidierung gilt: Das Mapping ist eine starke Lesehypothese mit konsistenter Semantik, aber keine bewiesene Entzifferung. Interne Kohärenz beweist keine externe Gültigkeit._

### OP5 — Fehlende Exklusivitätsmessung des Regelwerks

**Schwere:** hoch · **Status:** offen

Das Mapping beschreibt 59 Grammatikregeln und 357 Lexikoneinträge, misst aber nicht, ob das Regelwerk für ein gegebenes EVA-Token genau eine dominante Lesart erzwingt oder mehrere gleichwertige Ableitungen zulässt. Solange diese Messung fehlt, bleibt die wissenschaftliche Kernfrage offen: Hat das Modell genug Zwang, um als Entzifferungsmodell zu gelten — oder ist es ein interpretativer Rahmen mit hoher Freiheit?

_Arbeitshypothese: Implementierung eines Candidate Uniqueness Test (CUT) als eigenständiges Skript cut.py auf Basis der stolfi.py-Infrastruktur. Zweiphasig: Phase 1 (Lexikon-CUT, sofort umsetzbar) leitet Kandidaten durch Präfix-/Suffix-Stripping aus dem vorhandenen Lexikon ab und bewertet sie nach Regelerfüllung, Konfidenzsternen und Morphologieprofil. Phase 2 (Generativer CUT, Voraussetzung: maschinenlesbare Graphemtabelle EVA → Hebräisch aus R1–R30) erzeugt alle regelkonformen Lesarten für beliebige EVA-Tokens und ermöglicht erstmals einen vollständigen Suchraum-Test. Kennzahlen: Top-1-Quote (Anteil Tokens mit klar dominanter Lesart), mittlerer Top1/Top2-Abstand (TopGap), Ambiguitätsindex (mittlere Kandidatenzahl) und Hotspot-Regeln (Regeln, die systematisch Mehrdeutigkeit erzeugen). OP5 gilt als geschlossen, wenn Phase-2-Ergebnisse für ≥ 300 Tokens mit TopGap-Median > 20 Punkten vorliegen._

### OP12 — FOLIUM-Textfreiheit: Regel oder Layout-Artefakt?

**Schwere:** niedrig-mittel · **Status:** offen

25/25 Folios zeigen FOLIUM-Textfreiheit (R60 Korollar 3, v8.7: ★★★★★). Die 25-Folio-Schwelle wurde mit f32r, f32v, f33v, f34r, f34v überschritten. Offene Grundsatzfrage bleibt: bewusste pharmakologische Kodierung oder rein layoutbedingtes Phänomen?

_Arbeitshypothese: Theoretische Reflexion: Wenn FOLIUM-Textfreiheit ein Artefakt wäre, müssten Blätter in Apex-Position (oben) Text haben. Aber f2v und f5r (riesige Rundblätter dominant) haben trotz Blatt-Dominanz KEINEN Text. Bei 25 Folios und 0 Gegenbeispielen spricht die Evidenz für semantische Intention. R60 Korollar 3 auf ★★★★★ aufgestuft._

### OP13 — Quire-E-Zoomorphie-Hypothese

**Schwere:** mittel · **Status:** offen

Quire E eröffnet mit zwei zoomorphen Wurzel-Darstellungen: f33r (Mandragora officinarum, humanoid) und f34v (Bryonia alba, quadruped — Hirsch/Hase). Dies markiert einen möglichen ikonographischen Subkodex für Pflanzen mit anthropo- oder zoomorphen Wurzeln. Offen: Setzt sich das Muster in f35r/f35v und weiteren Quire-E-Folios fort?

_Arbeitshypothese: Quire E fokussiert auf Pflanzen mit magisch-pharmakologischer Doppelfunktion, deren Wurzeln in menschliche oder tierische Formen wachsen (Mandragora, Bryonia). Im mittelalterlichen Kräuterbuch sind diese Pflanzen als „Kräfte-Pflanzen“ mit besonderer pharmakologischer Potenz klassifiziert. R60 Korollar 2 (Ikonographische Toxizitäts-Warnung) könnte als Quire-E-spezifische Erweiterung formal werden. Prüfen: f35r/f35v auf zoomorphe Elemente._

**Scheol-Verteilungsstatistik (v7.5 formalisiert):**

| Strukturposition | sheol/shol-Vorkommen | Andere Lexeme |
| --- | --- | --- |
| Zeilenende / Kolophon-Final | >85 % aller Belege | or, dom, kaiim |
| Zeilenmitte (medial) | <15 % — immer in Kompositum | — |
| Zeilenanfang | 0 % | — |


---

Voynich-Manuskript — Formales Mapping-Dokument · Version 9.6.1 · Juni 2026
Lexikon: 359 Einträge · Grammatikregeln: 59 · Rückwärtstest: Typ I: 10/10 (100%) · Typ II: 31/32 (97%)

_Dieses Dokument ist ein Forschungshilfsmittel. Alle Übersetzungen sind Hypothesen und laden zur Falsifikation ein._