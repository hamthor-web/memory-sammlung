# Wer gehört dazu? – Viertes Memory-Spiel

Stand 10.12.2026

**Historischer Status (09.12.2026)** · Spielbarer Prototyp auf `prototyp/begleiter-memory-karten`. Veröffentlichung damals nur mit gesonderter Freigabe.

**Aktualisierung 27.12.2026:** Das inzwischen veröffentlichte Begleiter-Memory gehört verbindlich als reguläres viertes Spiel zum vorgesehenen Paket „Lesen mit Memories“. Aktueller Menüname: „Wörter und ihre Begleiter“. Der bisherige URL-Pfad bleibt erhalten; Änderungen am Speicher- und Offline-Aufbau sind nicht Bestandteil dieser Festlegung. Sie ersetzt die damalige Prototyp-/Umfangssperre, aber nicht die technischen Prüfungen oder die Freigabe der erstmaligen Play-Store-Veröffentlichung. Siehe [Gestaltungsfestlegungen](Memory_Gestaltung_2026-12-27.md).

## Verbindliche Spiellogik vom 10.12.2026

Jedes Spielfeld hat sechs Karten. In „Der, die, das“, „Ich, du und die anderen“ und „Bunt gemixt“ zählt in beiden Suchrichtungen jede grammatisch passende, noch offene Karte. In der Rückwärtssuche darf ein Auftrag mehrere richtige Antworten haben. Die Karte „sie“ steht für Einzahl und Mehrzahl.

Die [Testfassung](../prototypen/begleiter-memory/index.html) enthält alle sechs Präsensformen je Verb in einer zentralen Tabelle. Die Testfassung verwendet 30 Infinitive und den aktualisierten Pool mit 117 Nomen (43 der, 39 die, 35 das). Nomen erscheinen als Wort mit Illustration: auf aufgedeckten Wortkarten und bei der Rückwärtssuche im Suchauftrag. Nach jedem Treffer wird genau eine Karte erledigt. Der nächste Auftrag entsteht aus allen passenden Suchwörtern zu den verbleibenden Karten. Jede verbleibende Karte bringt mindestens einen möglichen Auftrag mit. Damit bleibt die Runde nach jeder richtigen Wahl lösbar, auch wenn eine andere Karte zum gleichen Auftrag gepasst hätte.

Die Kartenanzahl ist im bestehenden Menü als feste Angabe sichtbar. Gespeicherte Sechserrunden können fortgesetzt werden, sofern alle Nomen noch im Pool sind. Enthält eine alte Sechserrunde „Flügel“ oder „Gummibärchen“ als Karte oder Suchwort, führt ein Hinweis zu einer neuen Runde. Das Profil und die erspielten Fortschrittsbilder bleiben erhalten. Angefangene Runden mit vier oder acht Karten aus früheren Testfassungen werden weiterhin nicht zur Fortsetzung angeboten. Die Profil- und Fortschrittsdaten verwenden ihre bisherigen Schlüssel.

### Prüfung der Präsensformen

| Suchwort | Passende Pronomen |
| --- | --- |
| liest | du, er, sie (Einzahl), es |
| kann | ich, er, sie (Einzahl), es |
| mag | ich, er, sie (Einzahl), es |
| darf | ich, er, sie (Einzahl), es |
| tanzt | du, er, sie (Einzahl), es, ihr |
| sind | wir, sie (Mehrzahl) |
| lesen | wir, sie (Mehrzahl) |

### Testergebnisse

Der [automatisierte Logiktest](../tests/begleiter-memory.cjs) hat je 100 Spielfelder pro Kombination erzeugt. Er hat auf jedem Feld alle 63 nicht leeren Teilmengen der sechs Karten geprüft und jeden zulässigen Treffer weiterverfolgt. Die Tabelle zählt Spielfelder, auf denen mindestens ein Suchauftrag mehrere richtige Karten hatte.

| Spielvariante | Passendes Wort finden | Passenden Begleiter finden |
| --- | ---: | ---: |
| Der, die, das | 100 von 100 | 100 von 100 |
| Ich, du und die anderen | 100 von 100 | 100 von 100 |
| Bunt gemixt | 83 von 100 | 93 von 100 |

Der [Chromium-Test](../tests/begleiter-memory-browser.cjs) hat alle sechs Kombinationen bis zum Rundenende über die Spieloberfläche gespielt. In jeder Kombination hat er bei einem Auftrag mit mehreren Treffern eine passende Karte gewählt. Er hat auch falsches Aufdecken, den Wechsel im Zweispielermodus, das Fortsetzen nach Neuladen und die Fortschrittszähler von Maschine und Tierorchester geprüft.

Tests aus dem Repository-Stammverzeichnis starten.

```sh
node tests/begleiter-memory.cjs
node tests/begleiter-memory-browser.cjs
```

Der Browser-Test verwendet Playwright mit installiertem Chromium. Über `CHROMIUM_PATH` kann alternativ ein vorhandenes Chromium angegeben werden.

## Namensentscheidung – 10.12.2026
Der vereinbarte Spieltitel lautet **„Wer gehört dazu?“**. Dieser Wortlaut einschließlich Fragezeichen ist für das Startmenü der Memory-Sammlung und den zugehörigen Bildbutton vorgesehen. „Bunt gemixt“ bleibt der Name der gemischten Spielvariante. Die Namensentscheidung ist keine Umsetzungs- oder Veröffentlichungsfreigabe.

## Namen der Spielvarianten und Suchrichtungen – 10.12.2026

Die folgenden Bezeichnungen sind mit Heike vereinbart und gelten für das vierte Memory „Wer gehört dazu?“. Kindgerechte Bezeichnungen statt grammatischer Fachbegriffe im Auswahlmenü verwenden.

| Spielvariante | Inhalt | Beispiel |
| --- | --- | --- |
| Der, die, das | Bestimmte Artikel und Nomen | die – Blume |
| Ich, du und die anderen | Personalpronomen und gebeugte Verben | wir – spielen |
| Bunt gemixt | Beide Aufgabentypen gemischt | der – Baum; du – liest |

Einheitliche Bezeichnungen für beide Suchrichtungen in allen drei Varianten:
- **Finde das passende Wort** – Artikel/Pronomen vorgegeben, Nomen/gebeugtes Verb gesucht (der → Baum; wir → spielen).
- **Finde den passenden Begleiter** – Nomen/gebeugtes Verb vorgegeben, Artikel/Pronomen gesucht (Baum → der; spielen → wir).

Die konkrete Anordnung und Bedienung der Richtungswahl bleibt offen. Die vereinbarten Spielregeln und verbindlichen Wortpools bleiben unverändert; die Beispiele illustrieren lediglich die Zuordnungen. „Mein, dein, sein“ ist eine mögliche spätere Erweiterung, keine beschlossene zusätzliche Spielvariante. Keine Umsetzungs- oder Veröffentlichungsfreigabe.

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
- Früherer Arbeitstitel: „Finde den Partner“ (am 10.12.2026 durch „Wer gehört dazu?“ ersetzt).
- Noch zu entscheiden: Karten vorab ansehen oder direkt verdeckt starten, genaue Treffer-/Rundenregeln, Wortpool und eindeutige Aufgabenstellung, Schwierigkeitsstufen, Gestaltung, Fortschritt und Zweispielermodus.

## Abgrenzung
Nur Ideendokumentation. Keine Änderung an Spielcode, Menü, Spielständen, Offline-Paket, Android-Build oder Veröffentlichung. Keine Umsetzungsfreigabe. Zentraler Ideeneintrag: [Arbeitszentrale – IDEEN.md](https://github.com/hamthor-web/Arbeitszentrale/blob/main/IDEEN.md).

## Konzeptfortschreibung – 09.12.2026, abends

Dieser Abschnitt hat Vorrang vor den historischen Vorschlägen oben. Die folgenden Entscheidungen sind konzeptionell vereinbart; die Umsetzung und Veröffentlichung der Sammlung bleiben gesondert freizugeben.

### Spielregeln und Inhalte
- Grundprinzip wie „Eigenschaften merken und finden“: Karten zunächst offen betrachten, mit „Ich bin bereit!“ verdecken, Suchauftrag anzeigen. Falsche Karte nach dem Lesen durch erneutes Antippen schließen. Richtige Karte bleibt bis „Weiter“ sichtbar und wird dann ausgegraut. Positionen bleiben unverändert. Runde endet, sobald alle Karten richtig gefunden sind; keine Wiederholung bereits erledigter Karten. Kein Zeitlimit als bisheriger Konzeptvorschlag.
- Beide Suchrichtungen: Artikel/Pronomen → passendes Nomen/gebeugtes Verb sowie Nomen/gebeugtes Verb → passender Artikel/Pronomen. Je Karte nur ein einzelnes Pronomen, niemals „er / sie / es“ zusammen. Die Kartengenerierung und Trefferwertung folgen der verbindlichen Spiellogik vom 10.12.2026. „Bunt gemixt“ ist der vereinbarte Name für die gemischte Variante, auch für die Rückwärtssuche mit Artikeln und Pronomen auf einem Feld von sechs Karten. Separate Richtungswahl, größere Felder, weitere Begleiter und genaue Stufen bleiben offen.
- Vorhandene Bilder der drei Memories für Nomen wiederverwenden, Beschriftungen getrennt hinterlegen; Artikel nicht auf den gesuchten Nomenkarten anzeigen. Bei Synonymen mit unterschiedlichem Genus muss die Wortbeschriftung eindeutig sein. Verben zunächst als Textkarten im Präsens, keine zusätzlichen Bilder erforderlich (Vorschlag).
- Verbenpool von Heike (30, Originalwortlaut): lesen, sehen, machen, werden, laufen, kaufen, rennen, sein, wachen, bauen, mögen, sägen, sagen, schreiben, haben, geben, leben, heben, kennen, können, werfen, dürfen, loben, lieben, spielen, tanzen, waschen, naschen, bewegen, legen. Regelmäßige und unregelmäßige Präsensformen berücksichtigen. Keine stillschweigende Ersetzung von „wachen“; „steht“ war ein zusätzliches Beispiel, nicht Teil der Liste. Keine Zeitformen über das Präsens hinaus für den ersten Entwurf.

### Erfolgsbild: Die verrückte Maschine (vereinbart)
- Ausgangsbild: pastellfarbener Aquarell-Kessel mit Dampfrohr, Messingdetails und viel freier Fläche für die Bauteile. Optik passend zum vorhandenen Seifenblasen-Abschlussvideo. Kein leeres Ziergestell. Keine neue Unterwasserwelt.
- Zehn abgeschlossene Spielrunden, je eine neue Stufe bzw. ein Bauteil. Ein Tipp auf ein erspieltes Bauteil startet die Kette ab diesem Teil bis zum letzten vorhandenen Teil. Ab dem ersten Bauteil startet der Startknopf die Kette vom Kessel aus. Bei zehn Stufen endet jeder Durchlauf mit dem Flug des Würstchens. Fertige Maschine und Zwischenstand profilbezogen speichern; spätere Integration in Erfolgsbilder. Weitere Maschinen sind eine optionale spätere Idee, nicht Teil des Piloten.

| Stufe | Bauteil / Farbe | Programmierte Bewegung und benötigte Ebenen |
| --- | --- | --- |
| 1 | Großer Startknopf, Korallenrot | Knopf eindrücken, aufleuchten; Knopf und Gehäuse getrennt |
| 2 | Drei Zahnräder, Mint/Rosa/Gold | Einzeln freigestellte Zahnräder um ihre Achsen drehen, benachbarte Räder gegenläufig |
| 3 | Hüpffeder, Hellblau | Sockel, Spirale, goldener Teller getrennt; Spirale stauchen, Teller folgt, nachschwingen |
| 4 | Geschwungener Trichter, Lavendel | Trichter wackelt, separate goldene Kugel fällt hinein |
| 5 | Kugelbahn, Pastellblau/Gold | Leere Bahn und separate Kugel; Kugel entlang der Bahn bewegen |
| 6 | Kleine Wippe, Rosa/Creme | Ständer und Wippbalken getrennt; Kugel bringt Wippe zum Kippen |
| 7 | Blasebalg, Mint/Rosa | Faltenbalg und Endplatten getrennt; zusammendrücken und ausdehnen |
| 8 | Verschlungene, teilweise durchsichtige Rohre, schillernde Pastellfarben | Die goldene Kugel folgt dem Rohrverlauf. Die Rohrwand wölbt sich an ihr entlang und federt zurück. |
| 9 | Kurbel mit Glöckchen, Gold | Kurbel und Glöckchen getrennt beweglich; drehen und schwingen |
| 10 | Geheimnisvolle Klappe, Lavendel mit goldenen Sternchen | Klappe separat öffnen, Licht erscheint |

- Abschluss: nach der zusammenhängenden Kettenreaktion Übergang zum vorhandenen Video, in dem das Würstchen in einer einzelnen Seifenblase davonschwebt. Video nicht neu generieren. Dezente Geräusche (Klick, Rattern, Boing, Kugelrollen, Pusten, Klingeln) sind Gestaltungsvorschläge; Ton ausschaltbar, Rechte und Lautstärke prüfen.
- Technikentscheidung: freigestellte Rastergrafiken (PNG bzw. WebP mit Alpha) plus programmierte Bewegungen (CSS/JS/SVG je nach Bauteil). Keine generierten Videos der einzelnen Bauteile als Spielassets verwenden; Freistellversuche der Feder zeigten Artefakte. Vorhandene Zahnrad- und Feder-MP4s dienen höchstens als Bewegungsreferenz. Nur Abschlussvideo bleibt Video. Alle Elemente proportional platzieren, gemeinsame Koordinaten und feste Schichten; keine Neugenerierung des Gesamtbildes pro Stufe.
- Bereitgestellte Materialien aus dem Chat (noch nicht als GitHub-Assets bestätigt): Kesselbild „a_whimsical_watercolor_illustration_on_a_light_te.png“, „Maschinenbauteile_10_PNG.zip“, „maschinenbauteile_vorschau.png“, „Würstchen fliegt in einer Seifenblase(1).mp4“ (alternativ ursprüngliche gleichnamige Datei ohne (1)); optional „Zahnräder.mp4“, „Feder.mp4“ als Referenzen. Bewegliche Ebenen sind noch aufzubereiten; tatsächliche Transparenz und Kanten prüfen. Keine Dateien oder fertigen Animationen im Repo voraussetzen.

### Stand der Fortschrittsanimation

Die vertonte Maschine mit Grafiken, Kugelbahn, Wirbelrohren und dem vorhandenen Abschlussvideo liegt als eigenständige Animation im Repository. Der [Anschluss für das vierte Memory](../prototypen/verrueckte-maschine/README.md#anschluss-an-das-vierte-memory) nimmt die erspielte Stufe von 0 bis 10 entgegen. Die Testfassung mit Regler bleibt separat aufrufbar. Die Verknüpfung mit Spielrunde, Profil und Erfolgsbildern gehört zur späteren Umsetzung des vierten Memorys.

## Verbindliche Nomen- und Bildentscheidung – 10.12.2026

Von Heike bestätigt: „der Flügel“ und „das Gummibärchen“ entfallen ausschließlich aus dem vierten Memory „Wer gehört dazu?“. Grund: Die vorhandenen Bilder zeigen zwei Vogelflügel bzw. viele Gummibärchen und können eine Mehrzahlzuordnung nahelegen. Keine Ersatzmotive, keine Ersatzwörter. Der verbindliche Pool umfasst nun 117 Nomen (43 der, 39 die, 35 das) sowie unverändert 30 Verben.

- Nomen werden in beiden Suchrichtungen und auch in „Bunt gemixt“ ausschließlich in der Einzahl (Nominativ) verwendet. „die“ ist bei Nomen der Artikel der weiblichen Einzahl; die Mehrzahl bleibt eine mögliche spätere Erweiterung, nicht Bestandteil des aktuellen Pools.
- Nomen sind immer mit passender Illustration und Wortbeschriftung anzuzeigen, auch als Suchauftrag bei „Finde den passenden Begleiter“. Das Bild muss die beabsichtigte Einzahl eindeutig zeigen. Bei identischer Singular- und Pluralform (z. B. Pflaster, Fenster, Igel, Brötchen) ist die Bildinformation für die Zuordnung entscheidend. Keine eingebrannten Lösungsartikel oder Lösungssätze anzeigen. Beispiel: ein Heftpflaster → das Pflaster.
- Die Mehrzahl der Personalpronomen und die beiden Bedeutungen von „sie“ sowie alle grammatisch passenden Treffer bei Verben bleiben unverändert gültig.
- Bestehende Bilder und Wortbestände der anderen drei Memories bleiben unverändert. Kein Löschen der Bilddateien. Nur im Testzweig umgesetzt. Nicht in die Sammlung integriert oder veröffentlicht.

### Nachprüfung der Singularregel

- Logiktest: 600 Spielfelder in allen drei Varianten und beiden Suchrichtungen, alle korrekten Kartenwahlen bis zum Ende geprüft. Die 30 Verben und ihre Mehrfachlösungen bleiben unverändert.
- Chromium (412 × 915): alle sechs Kombinationen bis zum Ende gespielt. „Pflaster“ mit geladenem Bild in beiden Suchrichtungen geprüft. In der Rückwärtssuche ist „die“ falsch, „das“ richtig.
- Mit fiktiven gespeicherten Runden geprüft: gültige Runden werden fortgesetzt; eine alte Karte „Flügel“ und der alte Suchauftrag „Gummibärchen“ führen mit Hinweis zu einer neuen Runde. Profil, ausgewähltes Fortschrittsbild und beide Fortschrittsstände bleiben erhalten.

## Verbindlicher Wörterpool – 09.12.2026, aktualisiert am 10.12.2026

**Von Heike vereinbarter Wortbestand für das vierte Memory-Spiel:** 117 Nomen (43 der, 39 die, 35 das) und 30 Verben. Diese Liste ersetzt frühere Wortpool-Entwürfe und Beispiele. Die bisherigen drei Memory-Spiele bleiben unverändert. Die Wortauswahl ist verbindlich; dies ist keine Freigabe zur Integration oder Veröffentlichung.

### Nomen nach Artikeln

† = eines der 21 neu beauftragten Bildmotive. Heike berichtet, dass Work die Bilder inzwischen erstellt hat. Dateipfade, Qualität und Zuordnung der neuen Assets sind bei der Integration anhand der tatsächlich von Work bereitgestellten Dateien zu prüfen; dieser Dokumentationscommit enthält keine Bilddateien.

| der (43) | die (39) | das (35) |
| --- | --- | --- |
| Arzt | Apfelsine | Auto |
| Aufzug | Baumkrone | Baby † |
| Berggipfel | Birne | Bad |
| Bernhardiner | Blaubeere | Bett † |
| Beutel | Couch | Blatt |
| Bleistift | Decke | Brot † |
| Blumenstrauß | Eisenbahn | Brötchen |
| Eimer | Feder | Buch † |
| Eiswürfel | Fensterscheibe | Ei † |
| Fernseher | Fliese | Fahrrad |
| Gehweg | Glühbirne | Fenster † |
| Hahn | Großmutter | Feuerzeug † |
| Igel | Heidelbeere | Flugzeug |
| Junge | Kartoffel † | Gartentor |
| Kaktus | Kastanienschale | Geschenk † |
| Keks | Krone | Geschäft |
| Koffer | Kuscheldecke | Glas † |
| Laden | Leiter † | Handtuch † |
| Lampenschirm | Linse | Haus † |
| Luftballon | Lok | Hemd † |
| Lutscher | Mama | Kleid † |
| Müll | Möhre | Klo |
| Mülleimer | Musiknote | Paar |
| Nadelzweig | Mutter | Pferd † |
| Nagel | Mütze | Pflaster |
| Opa | Nähnadel | Plätzchen |
| Papa | Note | Rad † |
| Pfannkuchen | Oma | Schaf † |
| Postbote | Orange | Schloss |
| Rucksack | Pfütze | Sofa |
| Schal | Puppe † | Speiseeis |
| Schirm | Schale | Streichholz |
| Schneeball | Schaufel | Telefon † |
| Schulranzen | Schlange | Tor |
| Schwamm | Schultasche | Türschloss |
| Stein | Semmel |  |
| Strauß | Straßenbahn † |  |
| Strom | Toilette |  |
| Teddy | Tüte |  |
| Topf |  |  |
| Wasserhahn |  |  |
| Wattebausch |  |  |
| Zug |  |  |

### Verbindliche Änderungen und Bildzuordnung

- „das Kind“ entfällt; ausschließlich „das Baby“ mit eindeutig erkennbarem Säugling. „der Junge“ bleibt.
- „das Fahrrad“ = ganzes Fahrrad; „das Rad“ = einzelnes Autorad mit Felge, nicht ein Fahrrad. Beide dürfen gleichzeitig erscheinen, sofern die Bilder unterschiedlich sind.
- „die Decke“ = Zimmerdecke (vorhandenes Motiv aus „Ein Wort, zwei Bedeutungen“, dort als Zimmerdecke bezeichnet); „die Zimmerdecke“ entfällt als eigener Listeneintrag. „die Kuscheldecke“ bleibt.
- Kuscheltier, Stofftier, Plüschtier entfallen; neu „die Puppe“. „der Teddy“ bleibt.
- Schippe entfällt; Schaufel bleibt, Leiter neu.
- Lokomotive entfällt; Lok bleibt, Straßenbahn neu.
- Karotte entfällt; Möhre bleibt, Kartoffel neu.
- Zündholz entfällt; Streichholz bleibt, Feuerzeug neu.
- Bereits vereinbarte Kürzung bei „der“: Lift, Doktor, Kübel, Fußweg, Lolli, Abfall, Abfalleimer, Metallnagel, Großvater, Vater, Eierkuchen, Briefträger, Teddybär, Kochtopf, Wagen und Flieger entfallen als eigene Einträge. Keine weiteren Streichungen bei „die“ oder „das“ außer den oben genannten.
- Weitere früher diskutierte Umbenennungen (z. B. Fluss, Fingernagel, Badezimmer, Warteschlange) sind nicht beschlossen und gehören nicht in diesen Pool. Bei mehreren vorhandenen Bildern zu einem Wort ist ein eindeutig passendes Motiv auszuwählen. Identische Bildmotive (z. B. bei verbliebenen Synonymen mit unterschiedlichen Artikeln) nicht gleichzeitig ausspielen. Bestehende eingebrannte Artikel oder Lösungssätze dürfen die Antwort nicht verraten; für das neue Spiel die reine Illustration verwenden und Beschriftung getrennt rendern.
- Alle drei Artikel bei der Rundengenerierung ausgewogen berücksichtigen, unabhängig von der Größe der Teilpools. Die sechs Karten pro Runde bleiben der Ausgangspunkt; größere Felder sind noch nicht beschlossen.

### Verbindlicher Verbenpool (30, Infinitive)

lesen, sehen, machen, werden, laufen, kaufen, rennen, sein, wachen, bauen, mögen, sägen, sagen, schreiben, haben, geben, leben, heben, kennen, können, werfen, dürfen, loben, lieben, spielen, tanzen, waschen, naschen, bewegen, legen.

Präsensformen und Zuordnung zu allen passenden Personalpronomen gemäß der verbindlichen Spiellogik vom 10.12.2026. Der Wortlaut „wachen“ bleibt erhalten; nicht eigenmächtig durch „aufwachen“ oder „waschen“ ersetzen. Keine zusätzlichen Verben ohne Abstimmung.
