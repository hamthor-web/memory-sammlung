# Der verrückte Garten – Gestaltungsprototyp

Stand: 21.12.2026. Teekannen, Schnecke, Gießkannen-Blume Kopfstand-Blumen Maulwurf, Frosch, Zuckerstangenhaus, Zwerge Papierdrachen und Würstchen von Heike freigegeben.
Keine Integration in die Memory-App und keine Veröffentlichung beauftragt.

## Vorschauen

- `teekannen.html`: freigegebene Einzelvorschau mit Knospen; ersetzt die ursprüngliche Wachstumsanimation.
- `index.html`: freigegebene gemeinsame Vorschau mit zehn Motiven.
- `assets/`: lokale Originalgarten- und Animationsdateien. Beide Schneckenfilme
  sind Versionen desselben von Heike bereitgestellten Google-Flow-Videos
  (8 s, 24 fps, H.264, stumm) mit weichgezeichneter Gartenkulisse, je nach
  Freischaltstand mit oder ohne Gießkannen-Blume. Die Schnecke öffnet ein
  Türschloss statt des Vorhängeschlosses; diese Abweichung ist akzeptiert.
  Der ältere Schnecken-Animationsbogen bleibt als Archiv im Zweig.
- Die Blume ist eine geschichtete CSS-Animation: Vordergrundzoom, unscharfer
  Hintergrund, Gießkanne kippt und drei farbige Schmetterlinge fliegen heraus.

Die Vorschauen laufen ohne Netz. Erstes Tippen demonstriert eine Freischaltung;
„Nächstes Element“ demonstriert die folgenden Freischaltungen. Diese Teststeuerung
ist später durch die vorhandene Fortschrittslogik zu ersetzen.

## Verbindlicher Ablauf

Freischaltung: Motiv einzeln animieren; danach bleibt es an seinem festen Platz.
Bereits freigeschaltete Motive bleiben statisch. Nur gezieltes Antippen des
betreffenden Elements wiederholt dessen Animation; freie Gartenfläche bleibt
inaktiv. Während der Wiedergabe keine zweite Animation. Alle Medien offline
verfügbar, Fortschritt pro Profil dauerhaft speichern. Bestehende Spiellogik,
Spielstände und andere Fortschrittsbilder bewahren. Waldlichtung vorerst behalten.
Malerisch-märchenhafte Illustration passend zur Waldlichtung, keine Knetoptik.

## Motive

1. **Freigegeben:** Drei Kannen (rot, weiß/blau und lila) wachsen nacheinander an
   bestehenden Ästen des Baumes. Jede passende Blütenknospe wächst heran,
   öffnet sich und gibt die jeweilige Teekanne frei (je 3 s); danach schaukeln
   die drei Kannen gemeinsam. Kein zusätzlicher Ast. Diese Fassung ersetzt
   die ursprüngliche Animation in beiden Vorschauen.
2. **Freigegeben:** Schnecke findet Schlüssel, öffnet Tür und freut sich.
3. **Freigegeben:** Blume gießt sich selbst – Schmetterlinge fliegen heraus.
4. **Freigegeben:** Zwei Blumen (orange-gelb, blau-violett) machen nacheinander
   einen Kopfstand. Vordergrundzoom und 60 berechnete Zwischenpositionen pro
   Sekunde für den Überschlag (2,7 s je Blume) und die Rückkehr in die
   Ausgangsposition bei Wiederholung. Beide bleiben kopfüber im Garten.
5. **Freigegeben:** Maulwurf putzt mit einem übergroßen Schrubber seine Zähne.
   Vordergrundzoom, beide Pfoten und Schrubber als gemeinsame bewegte Ebene,
   zwei Fellarm-Ebenen, die über alle berechneten Zwischenpositionen fest
   mit Schultern und Pfoten verbunden bleiben,
   weiche Putzbewegung mit 60 berechneten Zwischenpositionen pro Sekunde,
   Zahnpastaschaum und aufsteigende Seifenblasen; danach zurück in den Garten.
6. **Freigegeben:** Frosch mit gelben Gummistiefeln liest im Liegestuhl,
   spannt einen besonders großen, höher positionierten Regenschirm auf.
   21 Regenbahnen steigen von unten nach oben zum Schirm, während der
   Frosch zweimal umblättert. Danach bleibt er lesend im Garten.
7. **Freigegeben:** Gartenhaus aus Zuckerstangen. Fundament, acht
   Wandabschnitte, Dach und abschließendes Glitzern; Position rechts hinten
   bleibt für die anschließende Zwergen-Räuberleiter fest.
8. **Freigegeben:** Drei Zwerge bilden nacheinander eine Räuberleiter.
   Einheitliche Proportionen (gemeinsamer Maßstab 1,28); Gelenke, Arme, Beine
   und Fußkontakte werden kontinuierlich berechnet. Der dritte balanciert
   auf dem Rücken des zweiten, klettert erst dann aufs Dach und nascht
   von einer überdimensionalen Zuckerstange quer im Mund. Alle drei
   Zwerge können dieselbe Animation gezielt wiederholen.
9. **Freigegeben:** Papierdrachen und Frosch werden im Vordergrund farbig
   vergrößert, der übrige Garten verblasst grau. Der brennende Schleifenschwanz
   wird durch den aufwärts steigenden Regen des Frosches gelöscht, dessen
   Schirm schräg zur Seite schwenkt. Zwei freudige Luftsprünge, dann fliegt
   der Drachen zurück. Keine Gießkanne. Gezielte Wiederholung über Drachenkörper
   oder Schleifenschwanz; die eigene Froschanimation bleibt unverändert.
10. **Freigegeben:** Würstchen läuft im rechten Dreiviertelprofil mit beiden
    Händen vor den Augen hinein (acht Laufposen), hält an, nimmt die Hände
    weg und schaut zum Drachen hinauf und zu den Blumen hinunter. Es freut
    sich dem Garten zugewandt und bleibt dort stehen. Gezielte Wiederholung
    durch Antippen der Figur.

## Prüfstatus

- Gestaltung 1–10 einschließlich neuer Knospen-Animation durch Nutzerin anhand der Vorschau bestätigt.
- Standalone-Logik (Freischaltung, getrennte Wiederholung, Rücksetzen,
  Fehlerbehandlung): JavaScript-Zustandstest bestanden. Beide Filme vollständig
  dekodiert, jeweils 192 Frames. Originalbewegung des Flow-Videos erhalten.
  Einzelne Farbreste an der Kontur sind akzeptiert.
- Zwergenfilm als 30-fps-Referenz gerendert; Zustands-/Klicktest einschließlich
  drei unabhängiger Trefferflächen, Freischaltung, Wiederholung und Reset bestanden.
- Papierdrachen: gerenderte Zwischenbilder und Zustands-/Klicktest einschließlich
  gemeinsamer Vordergrundszene, Rückkehr und unabhängiger Wiederholung bestanden.
- Würstchen: gerenderte Zwischenbilder und Zustands-/Klicktest einschließlich
  zehnter Freischaltung, Wiederholung und Reset bestanden.
- Vollständige Browser-/Geräte-, Offline- und Integrationstests noch offen.
- Produktivspiel / App nicht geändert oder veröffentlicht.
