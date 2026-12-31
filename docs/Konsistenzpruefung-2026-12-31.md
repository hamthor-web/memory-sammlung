# Sammlung: gemeinsame Bildschirmgestaltung (#88)

Auftrag: gleiche Bedienlogik, Buttons und Inhaltsstruktur über alle vier Spiele; keine Änderung von Spielregeln, Profilen, Spielständen oder Belohnungslogik, kein Play-Release. Grundlage PR #87 auf main, v76-d609d8990f7ac39a. Referenz: Arbeitszentrale #22 / #88 und Memory_Gestaltung_2026-12-27.md.

## Implementierung im Prüfzweig

- K01/K03: gemeinsames Raster der Einstiege, Titel, Moduswahl und Anleitung; individuelle Erklärungen und Illustrationen bleiben erhalten. Keine Startbeschreibung über dem Wortmemory-Spielfeld.
- K02/K05/K06/K07: zentrale semantische Rolle `memory-primary`; gleiche Schrift, Formlogik, Maße und Zeilenhöhen für gleichrangige Aktionen. Spielmotiv aus den vorhandenen Produktionsassets, nie neue Kunst. Explizite Zuordnung nach ID, keine Karten, Zoom- oder Tonregler als Hauptaktionen. Keine Löschung oder Neuanlage von Bedienelementen außer fehlender Modusüberschrift in zwei Spielen. Keine Änderung der Fehlerbehandlung.
- K04/K09/K11: gemeinsame Spielnavigation und Profilzeile, flexible Abstände, einheitliche Ergebnisaktionen unten, einheitlicher Galeriekopf. Bei schmalen Geräten wird der Profilname oberhalb der Aktionen angezeigt. Für kurze Querformate kompaktere Funktionsgruppen; Scrollen bei notwendiger großer Schrift bleibt möglich.
- K08: erster Baum: Größenregler in derselben Inhaltsreihenfolge wie drei andere Bäume; eigenes Motiv, Zählung und Fortschritt bleiben erhalten.
- K10: gemeinsame neutrale System-/Profilaktionsgruppen, gleichrangige Buttons gleiche Maße. Erwachsenen-/Kinderbereiche bleiben getrennt.
- Android-Testversion 0.2.14-test / versionCode 16 vorbereitet. Paketkennung und bestehende Testsignierung bleiben unverändert; kein Play-Upload.
- Die CSS-Schicht wird aus dem gemeinsamen Sitzungsskript geladen und vom Produktionsmanifest erfasst. Der alte Begleiter-HTML-Quelltext und alle Medien sind byte-identisch. Keine Speicher-/Versionsschemaänderung.

## Nachweise / Abnahme

Lokale statische Prüfung: JavaScript-Syntax; Produktionsbuild; exakte Rekonstruktion des bisherigen Begleiter-HTML samt 145 Bild-/Videoassets und 13 Tonaufnahmen; vorherige v84/v85-Release-Fixtures bei 2 MiB sicherer Abbruch, 8 MiB Migration und 512 KiB Folge-Update (lokale Simulation). Der ursprüngliche Stern, alle Bilder und Musik bleiben unangetastet.

Erweiterte Screenshot-Erfassung in bestehenden Regressionen statt unnötiger separater Volltests: alle Setup-Menüs/Anleitungen/2-Spieler-Auswahl, Eigenschaften-Frage/Fehler/Lesen/Abschluss, Wortmemory-Vergleich/Quiz/Ergebnis, Synonymmemory-Entscheidung/Fehler/Ergebnis, Begleiter-Abschluss, Garten/Lichtung, Puzzle, Intro, native Bridge-Import/-Verwaltung. Die bisherige Testmatrix (Hoch/Quer, Aa normal/groß, Online/Offline, Profile/Belohnungsstände) bleibt bestehen. Alte starre 124-px-Startbutton-Prüfung durch inhaltsbezogene Mindestbedienbarkeit, signierte Spielmotivprüfung und gleiche Maße der Modusgruppe ersetzt; neue Screenshots sind **noch keine** optische Abnahme.

Offen vor Merge/Veröffentlichung: CI des exakten PR-Heads, vollständiger Vergleich der resultierenden Bildschirmzustände einschließlich aller verbleibenden Q-Zustände aus #88, isolierte private Browservorschau, native Bridge sowie signaturkompatibler Android-Testbuild. Auf realen Geräten tatsächliche Systemleisten, Wischgesten, Touch, Ton und Anzeige separat prüfen. Web erst nach bestandenen erforderlichen Prüfungen; kein Play-Release.

### Erste CI-Rückmeldung
Der erste PR-Head 45b74ee09066fbc2379a00583d1fb6a82ad838ec zeigt im Job puzzle-touch (163880758431) einen tatsächlichen Fehler: „first image is visible“. Die gleichhohen Rasterzeilen bezogen die dynamisch zwischen Einstellungen eingeschobene Puzzle-/Baumauswahl ein. Korrektur: ausschließlich die vier Buttonzeilen gleich hoch, der eingefügte Galeriebereich erhält eine eigene Auto-Zeile. Dies ist keine Testabschwächung. Außerdem gemeinsames Menü mit gleichbreiten Systembuttons nebeneinander, bei sehr schmalen Geräten untereinander, und Begrenzung der visuellen Klassifikation auf die vier produktiven Spiele. Neue CI des korrigierten Heads erforderlich.

### Weitere Befunde aus tatsächlicher Vorschau und CI
Die lokale isolierte Vorschau zeigte auch in der aktiven Synonym-Auswahl einen weißen Startbutton: ältere spezifische `#syn-start::before {content:none!important}`-Regel trotz neuer Motivzuordnung. Gemeinsames Motiv explizit priorisiert, zusätzlich Test der tatsächlich vorhandenen Pseudofläche statt nur des Border-Image-Werts. Begleiter-Navigation war trotz gemeinsamer Regel 1180px breit, statt 42rem wie die anderen drei (gemessener Desktop-Screenshot). Einheitliche Achse erzwungen. CI 163880758740: viele Offline-/Karten-/Text-/Profilansichtsprüfungen erfolgreich; Branding-Test scheiterte beim Wortmemory an anfänglichen 346px statt stabilen 370px nach Moduswahl. Alter Übergang der Innenabstände beim Start erzeugte die instabile Breite; die neue statische Ausrichtung verhindert dies, keine Toleranzerweiterung. Persistenter privater Vorschauhost: Git-Zugriff über den Sites-Helper scheiterte an TLS-Zertifikatskette; keine Sicherheitsprüfung deaktiviert, keine Änderung der bisherigen privaten Site. Die lokale Vorschau ist nicht die vollständige Freigabe.
