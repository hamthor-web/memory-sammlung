# Der verrückte Garten – Gestaltungsprototyp

Stand: 21.12.2026. Teekannen und Schnecke gestalterisch freigegeben. Keine
Integration in die Memory-App und keine Veröffentlichung beauftragt.

## Zweck

Das bisherige Märchenhaus durch einen Garten mit direkt erkennbaren absurden
Szenen ersetzen: keine Märchenkenntnisse nötig. Waldlichtung vorerst unverändert.
Malerisch-märchenhafte Illustration passend zur Waldlichtung, keine Knetoptik.

## Vorschauen

- `teekannen.html`: freigegebene Einzelvorschau, Revision 3.
- `index.html`: gemeinsame Vorschau mit Teekannen und Schnecke.
- `assets/`: Originalgarten, freigestellte Kannen (CSS-Ausschnitt der
  Vorlage), vierteiliger Schnecken-Animationsbogen. Die Bilddaten sind gegenüber
  den freigegebenen HTML-Vorschauen unverändert; für das Repository wurden sie
  lediglich aus den eingebetteten Daten in separate Dateien ausgelagert.

Die Vorschauen funktionieren lokal ohne Netz. Erstes Tippen demonstriert eine
Freischaltung; „Nächstes Element“ demonstriert die zweite Freischaltung.
Diese Teststeuerung ist später durch die vorhandene Fortschrittslogik zu ersetzen.

## Verbindlicher Ablauf

Freischaltung: Kamerazoom zum Element an seiner festen Position, Animation am
Platz, Rückzoom zur Gesamtansicht. Bereits freigeschaltete Motive bleiben statisch.
Nur gezieltes Antippen des betreffenden Elements wiederholt dessen Animation;
freie Gartenfläche bleibt inaktiv. Während der Wiedergabe keine zweite Animation.
Alle Medien offline verfügbar, Fortschritt pro Profil dauerhaft speichern.
Bestehende Spiellogik, Spielstände und andere Fortschrittsbilder bewahren.

## Motive

1. **Freigegeben:** Drei Kannen (rot, weiß/blau und lila) wachsen nacheinander an
   bestehenden Ästen des Baumes. Jede ist sichtbar mit ihrem Ast verbunden.
   Anschließend schaukeln sie kurz gemeinsam. Kein zusätzlicher Ast.
2. **Freigegeben:** Schnecke mit durch Vorhängeschloss verschlossener Tür im Haus.
   Sie versucht zweimal, die Tür zu öffnen, wundert sich und bleibt im Garten.
3. Blume gießt sich selbst – Schmetterlinge fliegen aus der Gießkanne.
4. Blumen machen Kopfstand.
5. Maulwurf schrubbt sich die Zähne.
6. Frosch mit Schirm und Gummistiefeln liest im Liegestuhl.
7. Gartenhaus aus Zuckerstangen.
8. Zwerge machen Räuberleiter zum Dach.
9. Papierdrachen löscht brennenden Schwanz mit Gießkanne.
10. Würstchen kommt mit den Händen vor den Augen herein, bleibt stehen, nimmt
    sie weg, blickt erstaunt um sich und freut sich (Originalfigur, zuletzt).

## Prüfstatus

- Gestaltung 1 und 2 durch Nutzerin anhand der Vorschauen bestätigt.
- Standalone-Logik: Freischalten, getrenntes Wiederholen, Zurücksetzen per
  JavaScript-Zustandstest geprüft; statische Bildkomposition visuell geprüft.
- Vollständige Browser-/Geräte-, Offline- und Integrationstests noch offen.
- Produktivspiel / App nicht geändert oder veröffentlicht.
