# Kostenlose Kennenlernversion

Diese Edition wird aus derselben Quelle wie die Vollversion erzeugt. Die Generierung ändert keine Dateien der bezahlten Anwendung. Jede geprüfte Ersetzung muss genau einmal vorkommen; nach Änderungen an den betroffenen Vollversionsquellen bricht der Build bei einem unpassenden Anker ab, statt still eine Begrenzung zu verlieren.

| Spiel | Kennenlernen | Vollständig ausbaubare Belohnung |
|---|---|---|
| Eigenschaften merken und finden | 6 Bildkarten, Stufe 1, Einzelspiel | Erstes vorhandenes Puzzle, alle 6 Teile und Zusammensetzen |
| Ein Wort, zwei Bilder | 3 Paare / 6 Karten, Einzelspiel | Herbstbaum, alle 10 Elemente |
| Zwei Wörter, eine Sache | 3 Paare / 6 Karten, Einzelspiel | Wunderwesen-Lichtung, alle 10 Wesen |
| Wörter und ihre Begleiter | 4 verdeckte Karten, Artikel, Wortsuche, Einzelspiel | Verrückte Maschine, alle 10 Elemente |

Die Motive werden für jede Runde aus dem vorhandenen Kartenpool neu gewählt. Alle übrigen Einstellungen und Belohnungsmotive bleiben sichtbar und ausgegraut. Ein kurzer Hinweis nennt die Vollversion. Der künftige Vollversionslink steht ausschließlich im Erwachsenenbereich. Die zentrale Konstante `FULL_VERSION_URL` in `kennenlernen.js` bleibt bis zur bestätigten Store-Verfügbarkeit leer. Ohne URL wird nur ein Hinweis angezeigt; es gibt keinen erfundenen oder vorläufigen Store-Link. Am Spielabschluss stehen Erfolg, Belohnung und Wiederholung; dort gibt es keine Kaufaufforderung. Es gibt keine Spielzeitbegrenzung.

## Web

`node scripts/build-kennenlernen.cjs` erstellt `dist-kennenlernen/` und regeneriert dessen eigenes Offline-Verzeichnis mit Inhaltsprüfsummen. Der Build ist ein vollständiges Offline-Paket, kein einzelnes HTML-Dokument. `dist/` bleibt die Vollversion. Der generierte Zwischenstand `.kennenlernen-build/` ist nicht einzuchecken.

Für die Kennenlernversion gelten eigene Profil-, Fortschritts- und Sicherungsjournal-Schlüssel mit Präfix `kennenlernen-`. Service Worker und Caches sind durch ihren URL-Pfad getrennt. Die Ausgabe muss daher unter einer eigenen URL bzw. einem eigenen Pfad bereitgestellt werden. Nicht über die vorhandene Vollversion kopieren. Die Profil-Sicherungsdateien behalten das bestehende portable Format, um Fortschritte später übertragen zu können. Importierte nicht freigegebene Runden werden nicht fortgesetzt; die Daten der Vollversion werden nicht überschrieben.

## Android

`node scripts/sync-kennenlernen-android.cjs` erstellt das eigenständige Android-Projekt `.kennenlernen-android/`. Der vorhandene Quellcode, die Dateidialoge, Insets und der native Startschutz werden übernommen.

- Eigenes Paket: `de.heikeamthor.memoriesammlung.kennenlernen`.
- Testpaket: `de.heikeamthor.memoriesammlung.kennenlernen.test`.
- Erste Testversion: `0.1.0-test`, versionCode `1`.
- Launchername: `Paare finden – Kennenlernen – Test`.
- Vollversion und bestehende Test-App bleiben separat installiert; keine Deinstallation notwendig.

Das generierte Projekt wird mit `./gradlew assembleDebug assembleDebugAndroidTest lintDebug` gebaut. Es enthält keine Play-Anmeldung und keinen Uploadschritt. Die Workflow-Testsignierung verwendet den vorhandenen Testschlüssel, falls konfiguriert; andernfalls entsteht nur eine temporär signierte Prüfdatei. Ein späterer Store-Build benötigt eine eigene Freigabe und konsistente Produktionssignierung.

## Prüfungen

Der Workflow `Kennenlernen Web and Android` prüft die exakten generierten Pakete:

- Alle Offline-Prüfsummen und getrennte Identitäten, keine Änderungen am Vollversionsruntime.
- Alle vier Spiele ohne Netzwerk, gesperrte Alternativen, Handy/Tablet hoch/quer und große Schrift.
- Tatsächliche Eigenschaftenrunden bis zu allen sechs Puzzleteilen; Wortspiel mit Satzaufgaben und Wiederaufnahme; zehnstufiger Herbstbaum einschließlich vollständiger Darstellung.
- Tatsächliche Synonymrunde und zehnstufiger Lichtungsfortschritt; zehn echte Begleiterrunden mit allen zehn Maschinenteilen.
- Profilsicherung und Profiltrennung, unveränderte Vollversionsspeicher, Erwachseneninformation.
- Android-Build und Lint, bytegleiche lokale Webdateien im APK, tatsächliche WebView-Instrumentierung im API-35-Emulator ohne Netzwerk, alle vier Spielstarts, Wiederaufnahme und Begleiterabschluss.

Ergänzend laufen die vorhandenen Vollversionsregressionen. Erfolgreiche Tests, noch offene Grenzen und genaue Lauf-/Commitkennungen werden im PR und in der privaten Arbeitszentrale dokumentiert. Ein grüner Build allein ist weder ein physischer Gerätetest noch eine Web- oder Play-Veröffentlichung.
