# Android-Testversion

Die Test-App heißt „Lesespiele: Paare finden – Test“ und verwendet `de.heikeamthor.memoriesammlung.test`. Die spätere Store-Fassung hat eine eigene Kennung (`de.heikeamthor.memoriesammlung`). Beide können nebeneinander installiert werden; ihre Daten werden nicht automatisch geteilt. Fortschritte lassen sich über die Sicherungsdatei übertragen.

## Aktueller Testbuild vom 30.12.2026

- Quellstand `a520a35fdf2cec07cd9b93aabc62d4debc03c181`, Produkt `v76-9c2c621352215113` (PR #86); Android `0.2.12-test`, versionCode 14, Testpaket `de.heikeamthor.memoriesammlung.test`. Bewusst keine Versions-/Produktänderung für die erneute Bereitstellung dieses exakten Builds.
- [CI-Build 52794752034](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794752034): assembleDebug, lintDebug, bundleRelease und Paketidentität bestanden; die manuelle Auslieferung war übersprungen. [Artefakt 18257739928](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794752034/artifacts/18257739928) enthält die signierte Test-APK und das nicht für den Store freigegebene AAB.
- CI hat 457 Produktionsdateien in APK/AAB byteidentisch verglichen und das dauerhafte Testzertifikat gegen `android/test-signing-certificate.sha256` bestätigt. Das heruntergeladene ZIP stimmt mit dem GitHub-Digest überein; alle 457 Manifest-Prüfsummen wurden zusätzlich in beiden Paketen abgeglichen. APK SHA-256: `c334af10f7a87b80abdf2d37389fc680cce241576e73a99c3653edf51a156aeb`; Größe 111.943.115 Bytes; AAB DEX-Dateien unkomprimiert zusammen 7.119.660 Bytes (kein Play-Optimierungs- oder Speicherabnahmenachweis).
- [Main-Regressionsjob](https://github.com/hamthor-web/memory-sammlung/actions/runs/52794752079/job/163416888816) bestätigt simulierte native Bridge: lokale Sicherung/Abbruch/Import/Merge, keine Web-Updatebuttons, keine Service Worker, externe Links, Zurück/Minimieren und Hintergrund-Checkpoints der ersten drei Spiele. Echte Android-Systemdialoge und Prozessabbruch aller vier Spiele sind noch nicht nachgewiesen.
- Bei vorhandener Test-App zuerst eine private Sicherung außerhalb der App speichern, dann die APK **über** die vorhandene Test-App installieren, nicht deinstallieren und keine App-/Browserdaten löschen. Wenn Android die Aktualisierung nicht akzeptiert, stoppen und Ursache prüfen; keine Umgehung durch Neuinstallation. Web/PWA, Testpaket und spätere Store-Fassung bleiben getrennt. Noch keine Play-Veröffentlichung.

## Technischer Aufbau

- Capacitor 8, Android ab API 24 (Android 7), Ziel-API 36, Java 21. Android System WebView muss mindestens Version 105 haben; bei älteren Versionen ist vor dem Spielen ein WebView-Update nötig.
- `dist/` wird vollständig in die APK kopiert. Keine externe Startadresse und kein Internetdownload zum ersten Spielen nötig.
- Die native Fassung registriert keinen Web-Service-Worker und zeigt keine Browser-Installations-/Updatebuttons. Updates erfolgen über eine neue APK beziehungsweise später den Play Store.
- Android-Zurück verwendet den vorhandenen Navigationsablauf. Auf der Startseite wird zunächst das oberste Fenster geschlossen, danach die App minimiert. Hintergrundwechsel sichern den Fortschritt; WebView-Timer werden während einer unterbrochenen Activity pausiert.
- `MemoryDocuments` öffnet `ACTION_CREATE_DOCUMENT` und `ACTION_OPEN_DOCUMENT`. Es werden keine pauschalen Dateisystem- oder Cloud-Zugriffsrechte verlangt. Android bietet die auf dem Gerät eingebundenen Dokumentanbieter an, z. B. lokale Ordner oder OneDrive. Die Auswahl und gegebenenfalls Anmeldung übernimmt der jeweilige Anbieter.
- Speichern meldet Erfolg erst nach geschlossenem Ausgabestrom; Abbruch verändert die Spieldaten nicht. Inhalte werden auf 32 MB begrenzt. Der Import verwendet dieselbe Prüfsumme, Inhaltsprüfung und wahlweise zusammenführende, ergänzende oder ersetzende Wiederherstellung wie die Website.
- Externe Website-Links öffnen den Browser, E-Mail öffnet den eingerichteten E-Mail-Client. Nur die in der App verwendete Website und Kontaktadresse sind für die native Linkfunktion freigegeben.
- Automatische Cloud-/Geräteübertragung der App-Daten ist deaktiviert. Sicherungen werden vom Nutzer ausdrücklich über den Dateidialog veranlasst.

## Lokaler Build

Voraussetzungen: Node ab 22, JDK 21 mit `javac`, Android-SDK mit Plattform 36 und Build-Tools 35.0.0. `ANDROID_HOME` oder `android/local.properties` verweist auf das eigene SDK.

```sh
npm ci
npm run android:apk
```

Ergebnis: `android/app/build/outputs/apk/debug/app-debug.apk`. Die GitHub-Action „Android test APK“ baut und prüft dieselbe Variante. Für fortlaufende Handy-Tests ausschließlich ein Artefakt mit nachgewiesener dauerhafter Test-Signierung verwenden (siehe aktueller Build unten).

Für fortlaufend installierbare Test-Updates muss dieselbe Test-Signierung verwendet werden. Lokal kann `MEMORY_TEST_KEYSTORE` auf einen aufbewahrten Debug-Keystore zeigen (Standard-Debug-Alias und -Passwörter). Keine privaten Signierschlüssel einchecken. Ohne Vorgabe verwendet Gradle den Debug-Keystore der jeweiligen Build-Umgebung; APKs aus unterschiedlichen Umgebungen sind daher nicht automatisch untereinander updatefähig. Vor Wechsel der Signierung Fortschritte als Datei sichern.

Die Test-APK ist keine signierte Play-Store-Fassung. Produktionssignierung und ein AAB für den Store werden gesondert eingerichtet.

## Auf dem Handy prüfen

1. APK herunterladen und installieren; die Installation aus dieser Quelle bei Bedarf in Android erlauben.
2. Ersten Start im Flugmodus durchführen, ein Testprofil anlegen und alle vier Spiele starten.
3. Eine Runde unterbrechen, die App in den Hintergrund legen und erneut öffnen. Danach auch nach vollständigem Beenden erneut öffnen und fortsetzen.
4. Eine Sicherung lokal speichern, anschließend bei Bedarf OneDrive oder einen anderen eingebundenen Anbieter wählen. Den erfolgreichen Upload im Anbieter prüfen.
5. Datei wieder auswählen, Vorschau und Abbruch testen; danach Profile ergänzend und bei Namensgleichheit zusammenführend sowie nach Bestätigung ersetzend wiederherstellen und Bilder/Runden prüfen.
6. Browser-/E-Mail-Links, Zurückgeste, Bildschirmdrehung und Schriftgröße testen.
7. Ein späteres Test-Update mit derselben Signierung installieren und prüfen, dass alle Daten erhalten bleiben.

Die Browserprüfung der nativen Schnittstelle verwendet einen simulierten Android-Bridge. Sie ersetzt die oben genannten Geräte-/Anbietertests nicht. Ein echter OneDrive-Speicherort kann nur auf einem Gerät mit entsprechendem Anbieter geprüft werden.

## Frühere Bereitstellungsabläufe / historischer Kontext

Historischer Ablauf (die aktuelle CI-Signierung ist inzwischen nachweislich eingerichtet): Der manuell gestartete Workflow „Android test APK“ baut zunächst unabhängig eine Vergleichs-APK und prüft sie. Für die eigentliche Bereitstellung kann er eine bereits lokal signierte APK über einen geprüften Transfer übernehmen. Dabei werden nur APK-Daten, Prüfsummen und Referenzen auf temporäre Repository-Objekte übertragen, keine Signierschlüssel. Die enthaltenen Web-Dateien und die Capacitor-Konfiguration müssen bytegleich zum unabhängigen Build sein.

Alternativ kann die Kontoinhaberin den Repository-Secret `ANDROID_TEST_KEYSTORE` für eine dauerhafte Test-Signierung hinterlegen. Die derzeitige GitHub-Anbindung darf diesen Secret nicht selbst schreiben. Ohne vorbereitete, lokal signierte APK oder eingerichteten Testschlüssel erfolgt keine Auslieferung einer kurzlebig signierten CI-APK.

Nach erfolgreicher Prüfung lädt der Workflow APK, Prüfsumme und Installationshilfe in den privaten Release-Entwurf `android-test-<Paketversion>`. Es erfolgt keine automatische öffentliche Freigabe und kein Play-Store-Upload. Der Signierschlüssel selbst gehört weder in den Quellcode noch in die Release-Dateien. Die bereitgestellten ersten Handy-APKs verwenden den außerhalb des Repositories aufbewahrten lokalen Testschlüssel.

## Fortsetzung vom 10.11.2026

Version 0.2.0, versionCode 2; Paketkennungen bleiben erhalten. Auslieferungsdateien und Release-Entwurf werden aus der Paketversion benannt. Frühere Release-Dateien werden nicht überschrieben. Der Schlüssel der ersten Testfassung ist in dieser Arbeitsumgebung nicht vorhanden; ein reguläres Update mit Erhalt der installierten Daten erfordert diesen Schlüssel. Ein neu erzeugter lokaler Debug-Schlüssel ist kein Ersatz dafür.

## Eigene App-Identität vom 11.11.2026

Auf ausdrücklichen Namenswunsch heißt die App jetzt `memoriesammlung`, auch auf der Startseite, im gemeinsamen Webmanifest und im Infofenster. Version 0.2.1 / versionCode 3 verwendet die eigene Android-Anwendungskennung `de.heikeamthor.memoriesammlung`, die Testfassung `.test`. Die vorherige Anwendungskennung `de.heikeamthor.lesespiele` wird nicht weiterverwendet. Die interne Java-Namespace bleibt aus Kompatibilitätsgründen erhalten; sie ist nicht die Play-Store-Identität.

Eine Android-Installation mit neuer Kennung liegt neben älteren Apps und greift nicht auf deren App-Speicher zu. Bestehende Apps und Daten werden nicht geändert. Fortschritte lassen sich mit der bestehenden exportierbaren Sicherung ergänzend übernehmen. Web-Adresse, Manifest-ID, Kinder-IDs und Speicherkennungen bleiben erhalten.

Abgleich der bestehenden App: Die README des historischen Repositorys `Lesen-entdecken-erzaehlen` verweist auf das aktuelle Android-Projekt in `Spielesammlung-fuer-Lesefreude-/android-app`. Dessen `android/app/build.gradle` und `capacitor.config.json` verwenden beide `de.heikeamthor.lesespiele` für „Lesen, entdecken, erzählen“. Damit verwendete auch unser früheres AAB 0.2.0 dieselbe Kennung. **AAB 0.2.0 nicht für eine neue App in Google Play verwenden.**

Die neue Kennung `de.heikeamthor.memoriesammlung` ist ausdrücklich davon verschieden; Bundletool bestätigt sie im kompilierten AAB 0.2.1. Die Paketprüfung verhindert eine Rückkehr zur Kennung der bestehenden Play-App. Das andere Repository wurde ausschließlich gelesen und nicht geändert. Dies legt noch keinen App-Eintrag in der Google Play Console an. Keine Play-Store-Veröffentlichung.
