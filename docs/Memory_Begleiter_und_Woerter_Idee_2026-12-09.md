# Viertes Memory-Spiel – Begleiter und passende Wörter

Stand: 09.12.2026  
Status: **Idee / Konzeptentwurf, nicht zur Umsetzung freigegeben.** Die bestehende Sammlung mit drei Spielen bleibt unverändert.

## Ausgangsidee
Ein vierter Spieltyp für „Lesen mit Memories“: Ein Suchwort (z. B. ein Artikel oder Personalpronomen) wird angezeigt. Sechs Wortkarten liegen verdeckt. Das Kind deckt eine Karte auf und prüft, ob das Wort zum Suchauftrag passt. Es merkt sich die Positionen auch der unpassenden Karten für spätere Suchaufträge.

Das Gesprächsbeispiel enthielt Baum, Haus, Kind, Frau, Ball und „steht“. Bei „er“ sollte „steht“ gefunden werden („er steht“). Damit ist neben der Artikelzuordnung auch eine Zuordnung von Pronomen zu Verben angesprochen; die genaue Abgrenzung beider Aufgabenarten ist noch offen.

Beispiel für die Artikelvariante: „der“ → Baum oder Ball; „das“ → Haus oder Kind. Alle grammatisch passenden Karten müssen als richtige Lösungen zählen, sofern der Suchauftrag nicht weiter eingeschränkt ist.

## Lernziele
- Lesefertigkeit, Wortverständnis und räumliches Gedächtnis verbinden.
- Artikel und grammatisches Geschlecht üben; besonders geeignet für Grundschulkinder und Deutsch als Zweitsprache.
- Je nach Variante auch passende Wortverbindungen bzw. einfache Subjekt-Verb-Verbindungen erkennen.

## Vorschläge von Aven (noch nicht beschlossen)
- Ohne Zeitlimit; die Lese- und Gedächtnisleistung steht im Vordergrund.
- Wechselnde Suchaufträge auf demselben Kartenfeld. Unpassende Karten nach dem Lesen wieder verdecken, damit ihre Position für spätere Aufgaben nutzbar bleibt.
- Mögliche Stufen: der/die/das; ein/eine; er/sie/es; mein/meine/dein/deine; gemischte Aufgaben. Personalpronomen sind keine Artikel; bei Pronomen muss die konkrete Aufgabe eindeutig machen, ob ein Nomen ersetzt oder ein Verb ergänzt werden soll. Mehrzahl als spätere Erweiterung.
- Arbeitstitel: „Finde den Partner“ (nicht festgelegt).
- Noch zu entscheiden: Karten vorab ansehen oder direkt verdeckt starten, genaue Treffer-/Rundenregeln, Wortpool und eindeutige Aufgabenstellung, Schwierigkeitsstufen, Gestaltung, Fortschritt und Zweispielermodus.

## Abgrenzung
Nur Ideendokumentation. Keine Änderung an Spielcode, Menü, Spielständen, Offline-Paket, Android-Build oder Veröffentlichung. Keine Umsetzungsfreigabe. Zentraler Ideeneintrag: [Arbeitszentrale – IDEEN.md](https://github.com/hamthor-web/Arbeitszentrale/blob/main/IDEEN.md).

## Konzeptfortschreibung – 09.12.2026, abends

Dieser Abschnitt hat Vorrang vor den historischen Vorschlägen oben. Die folgenden Entscheidungen sind konzeptionell vereinbart; die Umsetzung und Veröffentlichung der Sammlung bleiben gesondert freizugeben.

### Spielregeln und Inhalte
- Grundprinzip wie „Eigenschaften merken und finden“: Karten zunächst offen betrachten, mit „Ich bin bereit!“ verdecken, Suchauftrag anzeigen. Falsche Karte nach dem Lesen durch erneutes Antippen schließen. Richtige Karte bleibt bis „Weiter“ sichtbar und wird dann ausgegraut. Positionen bleiben unverändert. Runde endet, sobald alle Karten richtig gefunden sind; keine Wiederholung bereits erledigter Karten. Kein Zeitlimit als bisheriger Konzeptvorschlag.
- Beide Suchrichtungen: Artikel/Pronomen → passendes Nomen/gebeugtes Verb sowie Nomen/gebeugtes Verb → passender Artikel/Pronomen. Je Karte nur ein einzelnes Pronomen, niemals „er / sie / es“ zusammen. Die Aufgabengenerierung muss Mehrdeutigkeiten vermeiden und alle Karten lösbar machen (z. B. „liest“ passt zu du, er, sie, es; bei Rückwärtssuche nur eines davon im Feld). Keine grammatisch richtige Antwort als falsch bewerten. „Bunt gemixt“ ist der vereinbarte Name für die gemischte Variante, auch für die Rückwärtssuche mit Artikeln und Pronomen auf einem Feld von sechs Karten. Separate Richtungswahl, größere Felder, weitere Begleiter und genaue Stufen bleiben offen.
- Vorhandene Bilder der drei Memories für Nomen wiederverwenden, Beschriftungen getrennt hinterlegen; Artikel nicht auf den gesuchten Nomenkarten anzeigen. Bei Synonymen mit unterschiedlichem Genus muss die Wortbeschriftung eindeutig sein. Verben zunächst als Textkarten im Präsens, keine zusätzlichen Bilder erforderlich (Vorschlag).
- Verbenpool von Heike (30, Originalwortlaut): lesen, sehen, machen, werden, laufen, kaufen, rennen, sein, wachen, bauen, mögen, sägen, sagen, schreiben, haben, geben, leben, heben, kennen, können, werfen, dürfen, loben, lieben, spielen, tanzen, waschen, naschen, bewegen, legen. Regelmäßige und unregelmäßige Präsensformen berücksichtigen. Keine stillschweigende Ersetzung von „wachen“; „steht“ war ein zusätzliches Beispiel, nicht Teil der Liste. Keine Zeitformen über das Präsens hinaus für den ersten Entwurf.

### Erfolgsbild: Die verrückte Maschine (vereinbart)
- Ausgangsbild: pastellfarbener Aquarell-Kessel mit Dampfrohr, Messingdetails und viel freier Fläche für die Bauteile. Optik passend zum vorhandenen Seifenblasen-Abschlussvideo. Kein leeres Ziergestell. Keine neue Unterwasserwelt.
- Zehn abgeschlossene Spielrunden, je eine neue Stufe bzw. ein Bauteil. Jedes erspielte Bauteil ist durch Antippen einzeln animierbar, auch bevor die Maschine fertig ist. Bei zehn Stufen ist die vollständige Kettenreaktion verfügbar, die per Startknopf erneut ausgelöst werden kann. Fertige Maschine und Zwischenstand profilbezogen speichern; spätere Integration in Erfolgsbilder. Weitere Maschinen sind eine optionale spätere Idee, nicht Teil des Piloten.

| Stufe | Bauteil / Farbe | Programmierte Bewegung und benötigte Ebenen |
| --- | --- | --- |
| 1 | Großer Startknopf, Korallenrot | Knopf eindrücken, aufleuchten; Knopf und Gehäuse getrennt |
| 2 | Drei Zahnräder, Mint/Rosa/Gold | Einzeln freigestellte Zahnräder um ihre Achsen drehen, benachbarte Räder gegenläufig |
| 3 | Hüpffeder, Hellblau | Sockel, Spirale, goldener Teller getrennt; Spirale stauchen, Teller folgt, nachschwingen |
| 4 | Geschwungener Trichter, Lavendel | Trichter wackelt, separate goldene Kugel fällt hinein |
| 5 | Kugelbahn, Pastellblau/Gold | Leere Bahn und separate Kugel; Kugel entlang der Bahn bewegen |
| 6 | Kleine Wippe, Rosa/Creme | Ständer und Wippbalken getrennt; Kugel bringt Wippe zum Kippen |
| 7 | Blasebalg, Mint/Rosa | Faltenbalg und Endplatten getrennt; zusammendrücken und ausdehnen |
| 8 | Verschlungene, teilweise durchsichtige Rohre, schillernde Pastellfarben | Luftblasen bewegen sich entlang des Rohrverlaufs |
| 9 | Kurbel mit Glöckchen, Gold | Kurbel und Glöckchen getrennt beweglich; drehen und schwingen |
| 10 | Geheimnisvolle Klappe, Lavendel mit goldenen Sternchen | Klappe separat öffnen, Licht erscheint |

- Abschluss: nach der zusammenhängenden Kettenreaktion Übergang zum vorhandenen Video, in dem das Würstchen in einer einzelnen Seifenblase davonschwebt. Video nicht neu generieren. Dezente Geräusche (Klick, Rattern, Boing, Kugelrollen, Pusten, Klingeln) sind Gestaltungsvorschläge; Ton ausschaltbar, Rechte und Lautstärke prüfen.
- Technikentscheidung: freigestellte Rastergrafiken (PNG bzw. WebP mit Alpha) plus programmierte Bewegungen (CSS/JS/SVG je nach Bauteil). Keine generierten Videos der einzelnen Bauteile als Spielassets verwenden; Freistellversuche der Feder zeigten Artefakte. Vorhandene Zahnrad- und Feder-MP4s dienen höchstens als Bewegungsreferenz. Nur Abschlussvideo bleibt Video. Alle Elemente proportional platzieren, gemeinsame Koordinaten und feste Schichten; keine Neugenerierung des Gesamtbildes pro Stufe.
- Bereitgestellte Materialien aus dem Chat (noch nicht als GitHub-Assets bestätigt): Kesselbild „a_whimsical_watercolor_illustration_on_a_light_te.png“, „Maschinenbauteile_10_PNG.zip“, „maschinenbauteile_vorschau.png“, „Würstchen fliegt in einer Seifenblase(1).mp4“ (alternativ ursprüngliche gleichnamige Datei ohne (1)); optional „Zahnräder.mp4“, „Feder.mp4“ als Referenzen. Bewegliche Ebenen sind noch aufzubereiten; tatsächliche Transparenz und Kanten prüfen. Keine Dateien oder fertigen Animationen im Repo voraussetzen.

### Nächster Schritt: separater Prototyp
Vor der Integration eigenständige HTML/CSS/JS-Vorschau der Maschine entwickeln. Manuelle Teststeuerung für Stufen 0–10, jedes sichtbare Element einzeln antippbar, kompletter Ablauf nur bei Stufe 10, wiederholbar; kein Eingriff in Spielmenü, Profile oder bestehende Spielstände. Mobile Hoch-/Querformat sowie Tablet und Desktop prüfen; keine abgeschnittenen Bauteile, keine Hintergrundreste, keine Positionssprünge, keine mehrfach parallel gestarteten Animationen. Fehlende Originalassets melden, keine eigenmächtigen Ersatzbilder. Änderungen auf separatem Branch/PR, mit Testnachweisen; keine Übernahme in main und keine Veröffentlichung ohne gesonderte Freigabe. Die aktuelle Dokumentation allein ist keine Freigabe der Implementierung.
