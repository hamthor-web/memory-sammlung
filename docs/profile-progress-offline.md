# Kinderprofile, Spielerwechsel und Offlinebetrieb

**Aktueller technischer Stand: 30.12.2026 · PR #86 · Produktversion `v76-9c2c621352215113`.** Geprüfter Quellstand: [a520a35](https://github.com/hamthor-web/memory-sammlung/commit/a520a35fdf2cec07cd9b93aabc62d4debc03c181).

## Umfang und Spielstände

Die Sammlung enthält vier Spiele: Eigenschaften merken und finden, Ein Wort, zwei Bilder, Zwei Wörter, eine Sache sowie Wörter und ihre Begleiter. Der historische Begleiter-Pfad bleibt erhalten. „Verrückt gesucht!“ ist ein eigenständiges Spiel und nicht Bestandteil der aktuellen Memory-Sicherung.

- Jede Runde gehört zum ausgewählten Kinderprofil (feste Profil-ID). Namen sind keine Speicherschlüssel. Teilnehmer einer Zweispielerrunde sind nicht automatisch zusätzliche Profile.
- Laufende Runden, Punkte und verdiente Belohnungen bleiben bei Navigation, erneutem Öffnen und Profilwechsel erhalten. Ein mehrfach ausgeführter Rundenabschluss darf keine doppelte Gutschrift erzeugen. Eine bewusst gewählte neue Runde ist von Wiederaufnahme zu unterscheiden.
- Richtige Treffer geben einen weiteren Zug; eine erforderliche Spielerübergabe wartet auf Bestätigung. Korrekturen in Leseaufgaben dürfen ohne zusätzlichen Punktabzug erfolgen.
- Profile: `fuehlmemory-profiles-v1`; Fortschritte: `memory-progress-v1:<profil-id>`. Diese Schlüssel und bestehende Profil-IDs wurden durch PR #86 nicht geändert.
- Puzzle, vier Bäume, Garten/Lichtung, Maschine/Orchester sowie gewonnene Sterne sind profilbezogen. Wiederholungen und eindeutige Abschlussbelege werden getrennt von laufenden Runden gespeichert.
- Lokale Speicherung ist weder eine Benutzeranmeldung noch eine Cloud-Synchronisation. Browser-/Website-Daten löschen oder deinstallieren kann Daten verlieren; PWA und native App haben getrennte Speicher. Manuelle Übertragung über [Sicherung und Wiederherstellung](backups.md), bevorzugt Zusammenführen bei Namensgleichheit.

## Web-Offline-Paket und Aktualisierung

Der gemeinsame Service Worker deckt alle vier Spiele einschließlich Bilder, lokalem Andika, Videos und Audio ab. Der geprüfte Produktionsstand hat 457 Dateieinträge und rund 109,1 MB unkomprimierte Daten. Erst nach vollständiger Prüfung des Pakets meldet die Oberfläche „Offline bereit – alle vier Spiele“. Bei der ersten Installation wird ausreichend lokaler Browserspeicher benötigt.

- PR #86 lagert 145 unveränderte Begleiter-Bild-/Videodateien und 13 unveränderte Musikaufnahmen aus dem HTML aus. Medieninhalt und Spielstände bleiben gleich.
- Bei inkrementellen Updates werden unveränderte, hashgeprüfte Dateien wiederverwendet; nur neue oder geänderte Inhalte benötigen zusätzlichen Speicher. Die neue Version wird erst nach Vollständigkeitsprüfung und bewusster Update-Aktivierung verwendet. Bei Quota-/Netzfehler bleibt eine bereits vollständige bisherige Version offline nutzbar; kein Löschen von Kinderprofilen durch das Update. Diagnose/Wiederaufnahme sind über die vorhandenen Aktualisierungsseiten möglich.
- Browser-Schätzungen für freien Speicher sind nicht gleichbedeutend mit der tatsächlich verfügbaren CacheStorage-Schreibquote. In einem kontrollierten Chromium-Test trat ein nativer Quota-Fehler bei 64 MiB trotz rund 10 GiB Schätzung auf. Bei 160 MiB gelang vollständige Installation. Die konkrete Cloud-Vorschau-Grenze wurde nicht unabhängig vermessen.
- Manifest und Fingerabdruck werden mit `node scripts/build-offline.cjs` erzeugt; `node scripts/build-production.cjs` erstellt `dist/`. Dokumentation und Tests gehören nicht in das Produktionspaket. MP4-Teilabrufe funktionieren auch offline.
- Native Android-Variante: lokaler Produktionsbestand in der APK, kein zusätzlicher Web-Service-Worker und keine Browser-Updatefunktion; Installation/Update über APK bzw. später Store. Siehe [Android-Testversion](android-test.md).

## Nachweise / Testgrenzen

[PR #86](https://github.com/hamthor-web/memory-sammlung/pull/86) und Main-Regression [52794752079](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794752079) erfolgreich. Der [Migrationsjob](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794752079/job/163416888975) prüft exakte historische Releases, Quota-Fehler und Wiederaufnahme aller vier Spiele zweier Profile, Folgeupdate mit unveränderten Medien sowie 156 tatsächlich ausgelieferte öffentliche HTTP-Dateien. Der [Regressionsjob](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794752079/job/163416888816) prüft Erststart aller vier Spiele offline, Wiederaufnahme, Sicherung/Import/Zusammenführung, belohnungsbezogene Doppelvergabevermeidung und zehn Video-Byte-Ranges. [Pages](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794749693) ist erfolgreich.

Automatisierte Browsertests ersetzen keine native Android-Prozess-, Datei- oder Hörabnahme. Der aktuelle Android-Abnahmestand befindet sich in [android-readiness.md](android-readiness.md).

## Historische Dokumentation

Die folgenden früheren Erläuterungen bleiben als Archiv erhalten. Angaben über drei Spiele, „Verrückt gesucht!“, 74 MB Paketgröße, frühere Update-Strategie und frühere Testbefehle **sind nicht der aktuelle Stand**. Maßgeblich ist die obige Fassung.

<details>
<summary>Frühere technische Spielakte (vor PR #86)</summary>


## Verhalten

„Verrückt gesucht!“ ist als Einzelspiel ausgegliedert. Hinweise zu seinen alten Speicherständen gelten für vorhandene Sicherungen.

Alle drei Spiele verwenden die feste ID des im Menü ausgewählten Kinderprofils.
Eine Runde gehört zu diesem Profil, auch im Zweispielermodus. Die beiden
Teilnehmernamen einer Zweispielerrunde dienen der Punkteanzeige; sie erzeugen
keine weiteren Profile. „Verrückt gesucht!“ bleibt ein Einzelspiel.

- Richtige Bilder bzw. Paare geben einen Punkt und einen weiteren Zug.
- Nach einem falschen Bild oder Fehlpaar übernimmt das andere Kind erst mit
  „Ich bin bereit“. Es gibt keinen automatischen Übergabetimer.
- Die Satzaufgabe beim Wortmemory und die Ja-/Nein-Frage beim Synonymmemory
  dürfen ohne zusätzlichen Punktabzug korrigiert werden.
- Beim Eigenschaften-Spiel bleibt dieselbe Frage nach einem Fehler bestehen.
- Laufende Runden werden unter dem aktiven Profil gespeichert. Nach erneutem
  Öffnen kann das Kind zwischen „Weiterspielen“ und „Neue Runde“ wählen.
- Bereits verdiente Treffer überstehen eine unterbrochene Animation. Beim
  Fortsetzen wird die Animation übersprungen, ohne den Punkt erneut zu vergeben.
- Die Galerie und der Überraschungszyklus von „Verrückt gesucht!“ gehören
  ausschließlich zum aktiven Kind. Neue Bilder speichern einen Aufbauplan;
  Bilddateien bzw. eingebettete Grafiken werden nicht pro Zwischenbild dupliziert.

## Gemeinsame Bedienung

Die Spielauswahl zeigt auf dem Handy eine Karte pro Zeile, auf Tablets zwei.
Alle Karten verwenden „Spielen“. Die sichtbaren Namen sind „Eigenschaften merken und finden“,
„Ein Wort, zwei Bilder“, „Zwei Wörter, eine Sache“ und „Verrückt gesucht!“.
Profil-IDs und Speicherzuordnungen bleiben erhalten. Der gepflegte Einstieg ist
`wortmemory/index.html`; die frühere datierte Testadresse leitet dorthin weiter.

Die Einstellungen folgen der Reihenfolge Spielmodus, Schwierigkeit (wo
vorhanden), Kartenanzahl und beim Suchspiel Geschichte. Die Stufen heißen
„Leicht“, „Knifflig“ und „Sehr knifflig“; Paarzahlen nennen auch die Kartenanzahl.
Der Startbutton heißt überall „Spiel starten“, die Wiederholung „Noch einmal
spielen“. App-Verwaltung liegt in einem eigenen Fenster, auch aus der
Namensauswahl erreichbar. „Kind wechseln“ öffnet die gemeinsame Namensauswahl.
Schriftgrößen- und vorhandene Kartenzoom-Regler öffnen überall über „Aa“.

Jedes Spiel hat eine sichtbare gemeinsame Navigationsleiste: „Alle Spiele“
führt zur Sammlung, „Einstellungen“ zur Einrichtung dieses Spiels. Laufende
Runden werden vor dem Wechsel gesichert. Browser-Zurück und die native
Android-Zurückgeste schließen zunächst ein Fenster, gehen dann zu den
Einstellungen und schließlich zur Sammlung. Es gibt keinen zusätzlichen
Touch-Handler, der dieselbe Android-Geste doppelt als Zurück ausführen könnte.

Geschlossene Leseaufgaben bleiben über „Weiterlesen“ erreichbar, geschlossene
Belohnungsbilder über „Bild ansehen“. Das Schließen überspringt keine Aufgabe
und vergibt keinen zusätzlichen Punkt. Timer öffnen ein bewusst geschlossenes
Lesefenster nicht erneut. Eine verpflichtende Spielerübergabe bleibt bis zur
Bestätigung bestehen. Die gemeinsame Browser-History ersetzt die früher
getrennte History des Suchspiels.

## Mehrfach abgeschlossene Fortschrittsgeschichten

Pfau und Baum bewahren jeden vollständig abgeschlossenen Durchgang als eigene
Version mit dem genauen Aufbauplan auf. Die Übersicht zeigt einen Bilderstapel
mit der Anzahl. Antippen öffnet eine Auswahl mit allen Vorschaubildern, neueste
Version zuerst. Von der Wiedergabe führt „Andere Version wählen“ zurück zur
Auswahl. Neue Durchgänge verändern keine älteren Bilder.

Die neun Geschichten mit festem Bildablauf behalten eine Vorschau und zeigen
„2-mal geschafft“ usw. Jede Geschichte lässt sich weiterhin beliebig erneut
spielen und ansehen. Abgebrochene Runden erhöhen den Zähler nicht.

Ein bereits vorhandenes einzelnes Sammelbild zählt als ein bekannter Abschluss.
Frühere Wiederholungen, deren Bilder überschrieben wurden, können nicht
nachträglich rekonstruiert werden. Alte HTML-/Frame-Schnappschüsse bleiben auch
als erste Version abspielbar. Zugeordnete gemeinsame Altbilder werden weiterhin
aus ihrer unveränderten Sicherung gelesen und nicht in jede Version kopiert.

Jede neue Runde bekommt eine feste Abschlusskennung im Checkpoint. Ein nach
Unterbrechung erneut ausgeführter Abschluss wird dadurch nur einmal gezählt.
Schlägt das Speichern fehl, bleiben vorherige Bilder erhalten und ein erneuter
Versuch mit derselben Kennung zählt genau einmal. Die Speicherung bleibt pro
Kinderprofil getrennt. Variable Bilder liegen unter `finished.<geschichte>.versions`
(neueste zuerst); feste Geschichten behalten einen Aufbauplan mit `count` und
den gespeicherten Abschlusskennungen.

## Bestehende gemeinsame Bilder

Das Menü fragt ausdrücklich, wem die bisherigen Bilder gehören. Es gibt keine
vorbelegte Auswahl. „Später entscheiden“ lässt die Daten unzugeordnet stehen.
Die Zuordnung geschieht einmalig über die Profil-ID. Der ursprüngliche Schlüssel
`verrueckt-gesucht-rewards-v1` bleibt unverändert als Sicherung erhalten; auch
bei der Zuordnung werden die großen Bilddaten nicht kopiert. Nur das gewählte
Kind erbt diese Bilder. Seine neuen Fortschritte werden separat gespeichert.

## Speicherformat

- Profile: `fuehlmemory-profiles-v1` (unverändert).
- Fortschritt: `memory-progress-v1:<profil-id>` mit `rounds` und `rewards`.
- Alte Bilder zugeordnet an: `memory-legacy-rewards-owner-v1` mit `ownerId`.
- Checkpoints sind versioniert. Namen sind keine Speicherschlüssel.
- Fehlgeschlagene Schreibzugriffe zeigen eine sichtbare Warnung; bei einer
  fehlgeschlagenen Zuordnung bleiben die alten Daten unzugeordnet.

Die Speicherung ist lokal. Gelöschte Website-Daten löschen auch diese Daten;
Browser-Profile und eine spätere Android-App teilen ihren Speicher nicht
automatisch. Browser-Tabs reagieren auf einen Profilwechsel in einem anderen Tab:
Sie sichern unter dem bisherigen Besitzer und laden die neue Auswahl.

## Offline und Aktualisierungen

Ein gemeinsamer Service Worker verwaltet alle drei Spiele, Karten,
Fortschrittsgeschichten, Eingangsvideos und Jubelanimationen. Die frühere
Unterregistrierung von „Verrückt gesucht!“ wird beim Laden des neuen Clients
abgemeldet. Alte Nutzerdaten und Kinderprofile werden dabei nicht gelöscht.

Die vollständige Dateiliste und ein Fingerabdruck aller Anwendungsdateien werden
erzeugt mit:

```sh
node scripts/build-offline.cjs
```

Diesen Befehl nach jeder Änderung an Anwendungsdateien ausführen und
`offline-files.js` mit einchecken. Eine neue Version installiert in einen eigenen
Cache. Scheitert eine Datei, wird nur der unvollständige neue Cache verworfen.
Die bisherige Version bleibt erhalten. Eine wartende Version wird nur über den
Aktualisierungsbutton im Menü aktiviert, nicht mitten in einer Runde.
„Offline bereit – alle drei Spiele“ setzt die Prüfung aller Dateieinträge voraus.
Videos unterstützen Byte-Range-Anfragen auch aus dem Offline-Cache.

Das Produktionspaket umfasst nach der Bereinigung etwa 74 MB unkomprimierte Dateien.
Der erste Download und Updates können deshalb dauern und freien Speicher
benötigen. Für eine spätere Android-App sollen diese Dateien lokal mitgeliefert
werden; ein Android-Projekt/AAB ist nicht Teil dieser Änderung. Der Befehl
`node scripts/build-production.cjs` erstellt dafür den Ordner `dist/`.
Details: [Produktionsbestand](production-assets.md).

## Prüfen

Mit lokalem Server im Repository auf Port 8765 und installiertem Playwright:

```sh
node verify.cjs
node verify-pwa.cjs
node tests/progress-store.cjs
node tests/reward-history.cjs
node tests/service-worker-update.cjs
CHROME_BIN=/usr/bin/chromium node tests/browser-memory-games.cjs
CHROME_BIN=/usr/bin/chromium node tests/browser-navigation.cjs
CHROME_BIN=/usr/bin/chromium node tests/browser-reading-back.cjs
CHROME_BIN=/usr/bin/chromium node tests/browser-progress.cjs
CHROME_BIN=/usr/bin/chromium node tests/browser-offline.cjs
```

Die Browsertests prüfen Profiltrennung und die ausdrückliche Altbildzuordnung,
Übergabe und Wiederaufnahme, offene Leseaufgaben, vollständige Runden und den
allerersten Aufruf aller drei Spiele ohne Netzwerk. Das ersetzt keinen Test auf
einem physischen Android-Gerät oder einen Beobachtungstest mit Kindern.


</details>
