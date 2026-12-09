# Die verrückte Maschine

Eigenständige Testfassung zur [Konzeptakte](../../docs/Memory_Begleiter_und_Woerter_Idee_2026-12-09.md). Zum lokalen Testen `index.html` in einem Browser öffnen. Die Vorschau startet mit allen zehn Bauteilen. Der rote Knopf im Bild und „Maschine starten“ starten die Kette vom Kessel aus. Ein Tipp auf ein Bauteil im Bild oder auf seinen Namen startet die Kette ab diesem Bauteil. Sie läuft bis zum letzten sichtbaren Bauteil. Sobald alle zehn Bauteile vorhanden sind, endet jeder Durchlauf mit dem Flug des Würstchens. Die Teststeuerung wechselt zwischen 0 und 10 sichtbaren Bauteilen. Die Vertonung beginnt mit dem Start der Maschine. „Ton aus“ schaltet Geräusche und Video stumm. „Stopp“ oder Escape bricht den Ablauf ab, „Noch einmal“ wiederholt nach dem Video die Kette ab dem gewählten Startpunkt.

## Anschluss an das vierte Memory

Das Memory öffnet die Animation mit der Stufe, die das aktive Profil erspielt hat. Der Aufruf aus der Wurzel der Sammlung lautet beispielsweise `prototypen/verrueckte-maschine/index.html?stufe=6`. Gültig sind die ganzen Zahlen 0 bis 10. Bei Stufe 0 steht nur der Kessel. Ein ungültiger Stufenwert wird ebenfalls als 0 behandelt. Mit Stufenparameter ist die Teststeuerung ausgeblendet. Ohne Parameter startet die eigenständige Testfassung mit allen zehn Bauteilen und dem Regler.

Das Memory ermittelt und speichert die Stufe profilbezogen aus seinen abgeschlossenen Runden. Zehn abgeschlossene Runden vervollständigen die Maschine. Beim nächsten Aufruf übergibt das Spiel den aktuellen Stand. Die Animation liest die übergebene Stufe und schreibt keinen Spielstand. Beim späteren Anschluss an Spielmenü und Erfolgsbilder gehört der Ordner mit seinen Medien auch in das Offline- und Android-Paket.

## Ablauf

Der Kessel setzt die Zahnräder in Gang. Die Feder wirft die goldene Kugel in den Trichter. Über die Kugelbahn landet sie auf der Wippe, die den Blasebalg betätigt. Der Blasebalg pustet die goldene Kugel durch die Wirbelrohre zur Kurbel. Die Rohrwand wölbt sich dort, wo die Kugel vorbeisaust, und federt hinter ihr zurück. Das Glöckchen bimmelt, der Verschluss öffnet sich, und das Würstchen fliegt aus der Sternentür nach links über die Maschine.

In Stufe 3 liegt die Kugel auf dem Federteller und kann senkrecht hüpfen. Sobald der Trichter hinzukommt, drückt sich die Feder zusammen und wirft die Kugel in einem Bogen in die Trichteröffnung. In Stufe 4 wartet die Kugel dort, bis die Kugelbahn hinzukommt. Am Ende der Bahn wartet sie auf die Wippe. In Stufe 6 kommt die Wippe mit der Kugel am abgesenkten Ende zur Ruhe. Sobald der Blasebalg hinzukommt, rollt die Kugel weiter. Die nächsten Haltepunkte sind der Blasebalg und das Ende der Wirbelrohre. Beim Hinzufügen des passenden Folgeteils kann die Kugel weiterrollen.

## Bild- und Tonmaterial

- Der Aquarellkessel stammt aus „Verspielte Dampfmaschine im Aquarellstil.png“. Das ist der gespeicherte Bildtitel. Den in der Konzeptakte notierten ursprünglichen Dateinamen konnte ich nicht auffinden.
- Die beweglichen Ebenen stammen aus „Maschinenbauteile_10_PNG.zip“. Verdeckte oder mit der Kugel übermalte Stellen wurden mit Bildmaterial aus den Originalen ergänzt. Die Grafik für die Kugel wird für den ganzen Ablauf wiederverwendet.
- Das SVG legt Positionen, Achsen, Verbindungen und Bewegungsbahnen in einem gemeinsamen Koordinatensystem fest. Bewegung und Geräusch verwenden dieselbe Zeitbasis. Die Vertonung entsteht per Web Audio. Kurze metallische Resonanzen, Luftgeräusche und gleitende Töne unterscheiden Kessel, Zahnräder, Feder, Trichter, Kugelbahn, Wippe, Blasebalg, Rohre, Glocke und Verschluss. Ein kurzer Klang begleitet den Abflug, während der Originalton des Videos erhalten bleibt.
- `wuerstchen.mp4` ist bytegleich mit „Würstchen fliegt in einer Seifenblase(1).mp4“. Die Vorschau zeichnet die Seifenblase aus den Originalframes auf die Bühne. Das Originalbild des Kessels bleibt im Hintergrund sichtbar. Wenn der Browser den automatischen Videostart mit Ton blockiert, startet das Video stumm. Falls der Browser auch das blockiert, erscheint „Video abspielen“.

## Geprüft

- Chromium 143 mit Desktop (1440 × 900), Smartphone hoch und quer (360 × 800 und 844 × 390) sowie Tablet hoch und quer (768 × 1024 und 1024 × 768). Screenshots und Anklickbereiche geprüft. Mobilgrößen sind emuliert.
- Stufen 0–10, alle Startpunkte bis zum jeweils letzten vorhandenen Bauteil, Startsperre während einer Bewegung, Reihenfolge der Kettenreaktion, Stummschaltung, Videowiedergabe bis zum Ende, Wiederholung, Abbruch und Rückkehr. Die getrennt bereitgestellte HTML-Vorschau lief im Browser auch ohne HTTP-Zugriff vollständig.

- Die Haltepunkte im Trichter, am Ende der Bahn und auf der Wippe sowie die Übergabe beim Erscheinen des Folgeteils geprüft. Den Flug aus der offenen Klappe anhand von Bühnenbildern und Positionen der Blase kontrolliert.
- Den Lauf der sichtbaren Kugel, die wandernde Rohrwölbung und das Rückfedern nach Ablauf oder Abbruch im Desktop- und Handy-Layout geprüft.
- Aufruf mit den Stufen 0, 1, 6 und 10, ungültigen Werten und ohne Stufenparameter geprüft. In der Fortschrittsansicht lassen sich nur freigeschaltete Teile starten.
- Audioausgabe für alle zehn Bauteile im Gesamtablauf gemessen. Abflugklang, Originalvideo, Tonschalter, Abbruch und den stummen Autoplay-Fallback im Handyformat geprüft.
