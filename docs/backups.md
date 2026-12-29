# Sicherung und Wiederherstellung

## Bedienung

1. „App verwalten“ öffnen. Das funktioniert auch vor der Auswahl eines Kindes.
2. „Sicherung speichern“ wählen und den Download oder Speicherdialog abschließen. Prüfen, ob die Datei tatsächlich gespeichert wurde. Für Schutz bei Geräteverlust eine Kopie außerhalb des Geräts aufbewahren.
3. Zum Wiederherstellen „Sicherung auswählen“ öffnen. Die Datei wird vollständig lokal geprüft; die Vorschau zeigt Datum, Namen, gespeicherte Spielstände und Belohnungsfortschritte getrennt nach allen vier Spielen.
4. Bei einem abweichenden gleichnamigen Profil „Spielfortschritte zusammenführen (empfohlen)“ (ergänzende Belohnungen, lokale laufende Runden bei Konflikten behalten), „Vorhandenes Profil ersetzen“ (vollständige Übernahme nach ausdrücklicher Überschreibwarnung), „Als zusätzliches Profil übernehmen“ (gleiche Namen erhalten „(Sicherung)“ beziehungsweise eine Nummer) oder „Abbrechen“ wählen. Neue Namen werden übernommen und andere Profile bleiben erhalten. Die Vorschau zeigt auch das Ergebnis der Zusammenführung; vollständig ersetzen ist weiterhin eine gesonderte bewusste Entscheidung. Nach erfolgreichem Import „Zu den Spielen“ wählen.

Die Datei enthält Namen und Bilder im Klartext. Sie wird nicht automatisch hochgeladen oder geteilt und ist nicht passwortverschlüsselt. Speichere sie privat. Die großen Spielgrafiken und Videos sind nicht enthalten, da die App sie selbst bereitstellt.

## Inhalt und Kompatibilität

Dateityp: JSON, Formatkennung `memory-lesespiele-backup`, Version 1, höchstens 32 MiB. Ein SHA-256-Prüfwert erkennt versehentliche Änderungen. Er ist keine Echtheits-Signatur; importierte Inhalte werden zusätzlich geprüft und bereinigt.

Gesichert werden alle registrierten Kinderprofile mit Schwierigkeit und Kartenanzahl, gespeicherte Runden aller vier aktuellen Spiele und die jeweiligen Belohnungsstände: Puzzle-Teile und Ablagen, vier Bäume, Garten und Lichtung, Maschine und Tierorchester einschließlich Auswahl, Wiederholungszählern und gespeicherten Gutschriften. Gewonnene Sterne werden mit eindeutiger Rundenkennung je Belohnungswelt gespeichert und beim Zusammenführen vereinigt. Ältere Sicherungsdateien können weiterhin die Daten der vier aktuellen Spiele liefern; nicht mehr zur Sammlung gehörende Spielstände und Galerien werden nicht übernommen.


Importierte Profile erhalten neue interne Kennungen. Bestehende gleichnamige Kinder werden nicht automatisch überschrieben oder zusammengeführt. Bei eindeutiger Namenszuordnung ist die bestätigte Zusammenführung möglich. Beim zusätzlichen Import bleiben vorhandene Daten erhalten und bereits importierte Dateistände werden erkannt. Beim ausdrücklich bestätigten Ersetzen wird der alte Stand vollständig durch die Sicherung ersetzt; auch ein schon früher importierter Stand lässt sich erneut einspielen. Bei uneindeutiger Namenszuordnung werden weder Ersetzen noch Zusammenführen angeboten. Bereits vorhandene zusätzliche Sicherungsprofile werden nicht automatisch entfernt.

Neu erstellte Wortmemory-Spielstände speichern auch die Zuordnung bereits gesammelter Paare zu den beiden Kindern. Ältere Spielstände ohne diese Angabe behalten Punkte und Kartenstand; die damals nicht gespeicherte Zuordnung kann nicht nachträglich rekonstruiert werden.

Globale gerätespezifische Schriftvorlieben werden nicht als eigenständige Geräteeinstellungen übertragen. In einer gespeicherten Runde vorhandene Schrift-/Spielfeldwerte bleiben Teil dieser Runde.

## Zusammenführung beim Gerätewechsel

- Lokale Runden und Profileinstellungen behalten, fehlende Spielrunden ergänzen. Zwei unterschiedliche Kartenbelegungen werden nicht gemischt. Bei Begleiter wird ein bereits gutgeschriebener identischer alter Checkpoint nicht erneut als offene Runde angeboten.
- Puzzle/Bäume: pro Bild höchsten Wiederholungsstand und weiter fortgeschrittene Stufe behalten; vollständige gespeicherte Anordnung aus einem Stand nutzen. Die gleich nummerierten Belohnungsteile auf zwei Geräten werden nicht addiert. Beide Gutschriftenhistorien bleiben erhalten.
- Garten/Lichtung und Maschine/Orchester: eindeutig unterschiedliche Gutschriften-IDs im selben Durchlauf vereinigen, höchstens bis zum vollständigen Bild; Wiederholungszähler nicht addieren, neue Wiederholungszyklen nicht durch ältere Sicherungen zurücksetzen. Ältere und überschüssige IDs in der Historie verhindern erneute Gutschriften. Nicht eindeutig unterscheidbare Teilpunkte werden nicht summiert.
- Wenn die gespeicherte Zuordnung widersprüchlich ist, gibt es keine sichere Zusammenführung. Die anderen Importauswahlen bleiben möglich. Der ursprüngliche Sicherungsstand bleibt als Datei erhalten. Keine Cloud-Synchronisation.

## Schutz vorhandener Daten

- Der Import prüft Formatversion, Größen-/Verschachtelungsgrenzen, Profile und Rundendaten vor der Bestätigung.
- Falls unterstützte Spielfortschrittsdaten HTML enthalten, wird es mit lokal mitgeliefertem DOMPurify bereinigt. Aktive Inhalte werden entfernt, Bildadressen auf lokale App-Grafiken normalisiert und SVG-interne Verweise erhalten. Ein fremdes Bild wird nicht aus dem Internet geladen.
- Neue Fortschrittsdaten werden zuerst unter neuen Kennungen geschrieben. Erst danach wird die vollständige Profilliste mit einem einzelnen Speichervorgang sichtbar gemacht. Beim Ersetzen wird der bisherige Profileintrag erst nach erfolgreicher Speicherung aller neuen Daten durch einen Eintrag mit neuer ID ersetzt; seine alte Fortschritts-ID wird anschließend bereinigt. Andere Profile bleiben unverändert.
- Bei Speicherfehlern werden die neu geschriebenen Daten entfernt. Ein kleines Wiederherstellungsjournal ermöglicht die Bereinigung nach einem Prozessabbruch. Bereits vollständig übernommene Profile bleiben erhalten.
- Änderungen der Profilliste oder zu ersetzender Spielstände nach der Vorschau führen zum Abbruch mit erneuter Dateiauswahl. Sicherungserstellung, Vorschau, Import und Wiederherstellungsjournal werden bei verfügbarer Web-Locks-API serialisiert; vor dem Registerwechsel wird zusätzlich geprüft, ob alle vorbereiteten Daten noch vorliegen.
- Ein voller lokaler App-Speicher kann den Import verhindern; eine Datei allein vergrößert das Speicherkontingent nicht. Die bisher gespeicherten Daten bleiben erhalten.

Bereits geöffnete Fenster lesen Änderungen an der Profilliste vor dem Speichern erneut ein. So bleiben hinzugefügte Profile auch erhalten, wenn ein älteres Fenster später Spieleinstellungen speichert. Hat zwischenzeitlich das aktive Kind gewechselt, werden alte Spieleinstellungen nicht auf das neue Kind übertragen.

## Prüfung

`node tests/backup-store.cjs` prüft alle vier Spielstände und Belohnungsfortschritte, die Nichtübernahme ausgeschiedener Spiele, wiederholte Sicherungen, unveränderte bestehende Daten, Namenskonflikte, additive und ersetzende Wiederherstellung, Dateibeschädigung, Speicherfehler an jedem Schreibschritt und Prozessabbruch vor/nach dem Übernehmen der Profilliste.

`tests/browser-backup.cjs` prüft den echten Dateidownload und Dateiimport einschließlich Vorschau/Abbruch, Wiederaufnahme aller vier Spiele, Belohnungsfortschritte und Wiederholungszähler, tatsächliche wiederhergestellte Bildansichten (Puzzle einschließlich Teilepositionen, vier Bäume, Garten/Lichtung, Maschine/Orchester), Zweispieler-Paarzuordnung und absichtlich manipulierte Fragetexte. Der Offline-Browsertest lädt außerdem eine Sicherungsdatei ohne Netz herunter.

Android: Die Kernfunktion ist unabhängig von der Website-Adresse und damit für die manuelle Übernahme in die künftige App geeignet. Die native Hülle braucht funktionierende Datei-Downloads und Dateiauswahl; diese Funktionen und das Wiederherstellen müssen mit dem tatsächlichen Android-Paket geprüft werden. Noch keine automatische Cloud-Synchronisation oder Android-Gerätesicherung eingerichtet.
