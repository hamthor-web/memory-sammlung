# Android-Abnahme – aktueller Stand und historische Nachweise

**30.12.2026 · Produkt `v76-9c2c621352215113` · PR #86 · Android 0.2.12-test / 14.**

Der gemeinsame Webbestand ist veröffentlicht und technisch bestätigt. Die Android-Test-APK aus dem identischen Stand wurde signiert und erfolgreich gebaut; sie ist keine Store-Fassung. Siehe [Android-Testversion](android-test.md) für Build, APK-Prüfsumme und Installationsweg.

| Prüfung | Stand |
|---|---|
| Web-Gesamtregression, Offline, Profile, Medien und Live-Dateien | bestanden |
| Android-CI, Build, Lint, App-Identität, 457 byteidentische Produktionsdateien und Testzertifikat | bestanden |
| Native Bridge im Browser (simulierte Datei-, Zurück-, Hintergrund- und Linkfunktionen) | bestanden; keine echte Android-Geräteprüfung |
| Start im Flugmodus, tatsächliche Android-Dateidialoge, Prozessabbruch, Sperre/Rückkehr, Ton und native Navigation | echte Geräteabnahme offen |
| Speicherprofiling auf Android, insbesondere längere Runden/Medien/Hintergrund, Geräte-RAM und Prozesszustände | offen; Webtests sind kein Messnachweis |
| DEX-Größe des CI-Release-Bundles | 7.119.660 Bytes unkomprimiert; R8 im Release-Build derzeit deaktiviert; anwendbare Store-Anforderungen und finaler Release-Build separat prüfen |
| Store-Signierung, Datenschutz-/Zielgruppenangaben, Store-Freigabe | separat offen, kein Play-Release |

## Gezielte Android-Geräteabnahme

- Installations-/Updateweg mit vorhandenen Testprofilen: zuvor Sicherung außerhalb der App; ohne Deinstallation aktualisieren, anschließend Fortschritt abgleichen.
- Im Flugmodus Start aller vier Spiele, Runden bei Treffer/Lesedialog unterbrechen; App in den Hintergrund legen, sperren, vollständig beenden und fortsetzen. Zwei Testprofile mit unterschiedlichen Belohnungen; keine Doppelgutschrift.
- Native Zurückgeste, Bildschirmdrehung, Systemschrift, Bild-/Tonwiedergabe und Tonstopp beim Verlassen prüfen.
- Lokaler Dateidialog: sichern, Auswahl abbrechen, Sicherung auswählen, Vorschau, ergänzende Zusammenführung an Testprofilen prüfen. Externer Dokumentanbieter (z. B. OneDrive) separat; ersetzt keine Offline-Prüfung. Keine realen Testfortschritte überschreiben.
- Reale Speicher-/Bitmapmessung am release-nahen Build über wiederholte Medien-/Spielwechsel und Hintergrundzustände; RAM-Klasse und Messwerte dokumentieren. Physische Hörbarkeit und Prozessabbruch lassen sich nicht aus Chromium ableiten.

## Historische Prüfungen

Die nachfolgenden ursprünglichen Aussagen sind ein Archiv der früheren Web-/Android-Etappen. Historische Spielumfänge, Paketgrößen und damalige Store-Anforderungen sind **nicht** der aktuelle Nachweis oder eine Freigabe. Aktuelle Vorgaben vor einer späteren Store-Freigabe gesondert prüfen.

<details>
<summary>Früherer Android-Bau und Abnahmestand (November 2026)</summary>


Stand: 8. November 2026. Inzwischen ist ein Android-Projekt mit einer kompilierten Test-APK vorhanden. Build, Android-Lint und die Browserprüfungen der nativen Schnittstelle sind geprüft; echte Geräte-/Speicheranbietertests stehen noch aus. Aktuelle Anleitung: [Android-Testversion](android-test.md). Die folgenden Abschnitte dokumentieren außerdem die vorangegangenen Webprüfungen.

## Behobene und geprüfte Punkte

- Alle vier Spiele funktionieren mit einem gemeinsamen Offline-Paket.
- Kinderprofile trennen laufende Runden und Fortschrittsgeschichten. Die Zuordnung älterer Bilder erfolgt ausdrücklich und bewahrt die Originaldaten.
- Pfau und Baum speichern wiederholte Abschlüsse als getrennte Versionen; unveränderte Geschichten zählen Wiederholungen.
- Alte Suchspiel-Seiten starten mit dem aktuellen Code ohne den früheren Fehler beim Registrieren von Klickaktionen.
- Zurück schließt zunächst Fenster, öffnet danach die Einstellungen und führt schließlich zur Spielauswahl. Unterbrochene Lesefenster lassen sich wieder öffnen.
- Wortmemory verwendet den regulären Einstieg `wortmemory/index.html`; frühere URLs bleiben erreichbar.
- Produktionspaket mit dem neuen Icon etwa 114 MB statt zuvor etwa 199 MB; 80 verlustfreie Bildkonvertierungen und 48 entfernte ungenutzte Dateien.
- Zusätzlich korrigiert: Alle fünf Einstiegsseiten verweisen auf dasselbe App-Manifest und dieselben gemeinsamen Icons. Wortmemory hatte bisher kein Manifest, das Suchspiel ein eigenes mit abweichender App-Identität. Alte Manifest- und Icon-Adressen bleiben für zwischengespeicherte Seiten im Offline-Paket.
- Einstellungen und Spielauswahl wurden zusätzlich bei 320, 360, 390 und 768 Pixel Breite auf horizontalen Überlauf kontrolliert.

Automatische Prüfungen: Daten-/Fragenlogik, Profiltrennung, Speicherfehler, Wiederaufnahme, Rückwege, Galerieversionen, alle elf Geschichten, alte HTML-/Bildadressen, Offline-Erststarts, Video-Teilabrufe, vollständige Updates und Rückfall bei fehlgeschlagenen Updates. `tests/app-identity.cjs` sichert den gemeinsamen Installationseinstieg ab.

## Icon

Das gewünschte Originalmotiv `App Icon Fröhlicher Memory-Karten-Kronenheld.png` wurde aus dem Repository übernommen und ohne Zuschnitt oder Nachzeichnung auf 192, 512 und für ältere Apple-Verweise 180 Pixel skaliert. Alle aktuellen Seiten und das App-Manifest verwenden das gemeinsame Motiv; frühere Icon-Adressen wurden ebenfalls aktualisiert. Versionierte Icon-Adressen ermöglichen das Aktualisieren zwischengespeicherter Icons. Das Original bleibt unverändert und wird nicht zusätzlich ins Produktions-/Offline-Paket aufgenommen.

Erneute Erzeugung: `node scripts/prepare-app-icons.cjs 'App Icon Fröhlicher Memory-Karten-Kronenheld.png'` (benötigt Sharp), danach `node scripts/build-production.cjs`.

Das 512-Pixel-Icon dient als Grundlage für den Play-Store-Eintrag. Ein adaptives Android-Icon braucht zusätzlich eine passende Vordergrund-/Hintergrundaufteilung und Prüfung der Sicherheitszone. Das vollständige Motiv wird deshalb als `any`, nicht ungeprüft als `maskable` angeboten.

## Vor dem ersten Android-Testpaket

1. Native Hülle anlegen, zum Beispiel mit Capacitor und `dist/` als lokalem `webDir`. Eine Verpackung, die nur die Website lädt, erfüllt den gewünschten vollständigen Offlinebetrieb ab dem ersten Start nicht.
2. Im nativen Paket die Web-Service-Worker-Registrierung überspringen: Die Dateien werden bereits lokal mitgeliefert. Ein zweiter vollständiger Offline-Cache würde Platz belegen und eine zusätzliche Update-Ebene schaffen. Die Website behält ihren Service Worker.
3. Android-Zurücktaste an die vorhandene Navigation anbinden; in Fenstern, Einstellungen, Übergaben und auf der Startseite prüfen. Ein Browser-History-Test ersetzt diesen nativen Test nicht.
4. Hintergrundwechsel, Bildschirmsperre, Prozessabbruch und Neustart prüfen: Runden, Punkte und Fortschrittsgeschichten müssen für das richtige Kind erhalten bleiben.
5. Systemleisten, Aussparungen, Tastatur, kleine Displays, Querformat und vergrößerte Systemschrift auf echten Android-Geräten prüfen.
6. Aus dem Originalmotiv Launcher-/adaptive Icons und Store-Icon erzeugen und auf verschiedenen Launcher-Masken prüfen.

## Vor einer Play-Store-Veröffentlichung

- Paketkennung, Anzeigename, Versionsfolge, Signierung/Upload-Schlüssel und sichere Schlüsselaufbewahrung festlegen; ein signiertes AAB erstellen. Das dann geltende Target-SDK erfüllen.
- Über internen Play-Test eine echte Neuinstallation ohne Netz sowie ein Update mit vorhandenen Kinderprofilen, Bildern und unterbrochenen Runden prüfen.
- Entscheiden, ob vorhandene Web-Spielstände übertragen werden sollen. Browser und native App haben getrennte Speicher. Dafür gibt es jetzt die manuelle Export-/Importfunktion unter „App verwalten“; eine automatische Übernahme findet weiterhin nicht statt.
- Die Sicherungs-/Wiederherstellungsfunktion ist ergänzt. Das Speichern und Auswählen der Dateien muss in der nativen App auf echten Geräten geprüft werden. Eine außerhalb der App gespeicherte Datei schützt vor Verlust der lokalen App-Daten.
- Datenschutzerklärung, Daten-Sicherheitsangaben, Zielgruppe/Kinderangaben, Altersfreigabe und Store-Bilder passend zur tatsächlichen App ausfüllen. Derzeitige Laufzeitressourcen sind lokal; künftig eingebaute SDKs gesondert berücksichtigen.
- Kurzen Beobachtungstest mit Kindern der zweiten Klasse durchführen: Einstieg, Regelverständnis, Spielerwechsel, Fehlerkorrektur, Weiterlesen und Rückkehr zur Sammlung. Automatische Tests beurteilen nicht, ob die Begriffe und Aufgaben für jedes Kind verständlich sind.

Der Webbestand ist für den Bau eines Android-Testpakets vorbereitet. Eine Veröffentlichung im Play Store sollte erst nach den nativen Geräte- und Updateprüfungen erfolgen.

## Erneute Gesamtprüfung am 8. November 2026

Ergebnis: bereit für die Vorbereitung eines lokal installierten Android-Testpakets; noch keine Freigabe für die öffentliche Store-Veröffentlichung.

Der aktuelle Produktionsbau besteht die Daten-/Fragen-, Profil-, Galerie- und Updateprüfungen sowie alle zehn Browserprüfungen gegen `dist/`: Spielstarts auf Handy/Tablet, Navigation, Info-Fenster vor der Anmeldung und in allen Spielen, Lesefenster, Spielerwechsel, Rundenwiederaufnahme, ältere HTML-Versionen, wiederholte Bilder, alle elf Geschichten, ältere Bildadressen und vollständige Offline-Erststarts einschließlich Animationen. Paketgröße: etwa 114,4 MB, 447 Offline-Einträge.

Zusätzlich wurde maximale App-Schriftgröße bei 320 Pixel Bildschirmbreite geprüft. Dabei entstand im Eigenschaftenspiel seitlicher Überlauf durch die vergrößerte Legende der Schwierigkeitsauswahl. Begrenzung und Wortumbruch der Legenden und Beschriftungen wurden korrigiert. Danach bleibt der Inhalt innerhalb der Bildschirmbreite und die Schwierigkeitswahl bedienbar. Die anderen drei Spiele zeigten im entsprechenden Einstellungstest keinen seitlichen Überlauf.

Offen für den Android-Bau:

- Android-Projekt, Paketkennung, lokales `webDir`, aktuelle Build-Werkzeuge und Signierung anlegen. Noch keine APK/AAB vorhanden. Eine bloße Verlinkung auf die Website erfüllt das Ziel nicht.
- Web-Installation und Web-Updateoberfläche im nativen Paket durch den passenden App-Status ersetzen; dort keinen zweiten vollständigen Service-Worker-Cache aufbauen.
- Native Zurücktaste, Hintergrund-/Prozesswechsel und Updates mit erhaltenem Fortschritt auf echten Android-Geräten testen. Ebenso externe Weblinks, `mailto:`, Dateienexport und gegebenenfalls Android-Sicherungen bewusst konfigurieren.
- Adaptive Launcher-Icons mit sicherem Motivbereich ergänzen.

Vor öffentlicher Veröffentlichung besonders wichtig:

- Sicherung und Wiederherstellung sind inzwischen implementiert: manueller JSON-Export und geprüfter, ergänzender Import ohne Überschreiben bestehender Profile. Die Datei kann künftig auch für die manuelle Übernahme vom Browser in die native App verwendet werden. Die nativen Datei- und Freigabedialoge bleiben zu testen. Details: [Sicherungsdateien](backups.md).
- Öffentliche Datenschutzerklärung finalisieren und Erreichbarkeit prüfen. Ihr Inhalt konnte beim automatischen Abruf nicht verifiziert werden. Der hier im Chat bearbeitete Entwurf enthielt noch eine offene Entscheidung zu Canva Website Insights. Store-Datensicherheitsangaben und tatsächliche App-/SDK-Funktionen müssen zusammenpassen.
- Die Angaben zur Kinderzielgruppe und zur Altersfreigabe ausfüllen und die Familienrichtlinie berücksichtigen. Das vorhandene Spiel benötigt für seine Kernfunktionen keine Werbung, Tracking- oder Cloud-Konten.
- Der veraltete Entwurfshinweis zu Mädchenkarten ist entfernt. Der technische Fragenmatrix-Download bleibt auf der Website verfügbar und ist in der nativen Oberfläche ausgeblendet.
- Beobachtungstest mit Kindern und Geräte-/Update-Abnahme durchführen.

Offiziell abgeglichene Store-Vorgaben:

- Neue Smartphone-Apps müssen derzeit Android 16 / Ziel-API 36 oder höher verwenden: [Android Developers](https://developer.android.com/google/play/requirements/target-sdk).
- Bei persönlichen Entwicklerkonten, die nach dem 13. November 2023 erstellt wurden, gilt vor dem Antrag auf Produktionszugriff ein geschlossener Test mit mindestens zwölf durchgehend angemeldeten Testpersonen über mindestens 14 aufeinanderfolgende Tage. Ein interner Test ersetzt ihn nicht: [Play Console-Hilfe](https://support.google.com/googleplay/android-developer/answer/14151465?hl=de).
- Kinderzielgruppe und Datenpraktiken korrekt angeben: [Familienrichtlinie](https://support.google.com/googleplay/android-developer/answer/9893335?hl=de). Eine öffentlich erreichbare, zur App passende Datenschutzerklärung und zutreffende Datensicherheitsangaben sind erforderlich: [Nutzerdatenrichtlinie](https://support.google.com/googleplay/android-developer/answer/10144311?hl=de).
- Bei eingebundenem nativem Code die 16-KB-Seitengrößen-Kompatibilität berücksichtigen: [Android Developers](https://developer.android.com/guide/practices/page-sizes).

Es wurde bei dieser Prüfung noch kein Android-Projekt erstellt und nichts an die Play Console übermittelt.

## Ergänzung: Sicherung und Wiederherstellung

„App verwalten“ bietet jetzt Sicherungsdownload und Importvorschau. Alle Profile, vier laufende Spielrunden, elf Geschichten, Bildversionen, Abschlusszähler und ältere zugeordnete oder noch nicht zugeordnete Bilder sind enthalten. Bestehende Profile werden nicht ersetzt; wiederholter Import desselben Inhalts erzeugt keine zusätzlichen Kopien. Prüfsumme, Strukturprüfung, HTML-Bereinigung, Speicherfehler-Rücknahme und Bereinigung unterbrochener Importe sind getestet. Wortmemory speichert jetzt auch die Zuordnung bereits gesammelter Paare zu den beiden Kindern.

Die Funktion ist für Browser/PWA geprüft. Beim Android-Bau müssen Downloads, Datei-Auswahl, lokale App-Updates und die Wiederherstellung auf einem zweiten echten Gerät geprüft und bei Bedarf über native Datei-APIs angebunden werden.

## Android-Testpaket umgesetzt

Capacitor-Projekt mit lokalem Webbestand, Ziel-API 36, gesonderter Test-Kennung, Android-Dateidialogen, nativer Zurück-/Hintergrundanbindung und Launcher-Icons ist ergänzt. Keine Play-Store-Veröffentlichung erfolgt. Die endgültige Abnahme auf echten Geräten, OneDrive/anderen Dokumentanbietern und mit späteren Updates bleibt offen.


</details>
