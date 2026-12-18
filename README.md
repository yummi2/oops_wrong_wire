# Oops! Wrong Wire

Die Key-Art-Sequenz für das Browserspiel Oops! Wrong Wire.

## Ansehen

Öffne `index.html` im Browser. Die ersten drei Key Arts erscheinen je zwei Sekunden, das vierte eine Sekunde. Danach erscheint der Startbildschirm im Schlafzimmer. Klicke auf **Start** und geh mit den Pfeiltasten zum Kabelkasten. Verbinde dort jeweils einen oberen mit einem unteren Kreis. Bei einer Verbindung in derselben Reihe oder einer Kette aus drei Kreisen erscheint drei Sekunden lang das Stromschlagbild. Anschließend kehrst du zum Kabelkasten zurück. Mit drei gültigen Verbindungen kannst du die Kombination bestätigen.

Die vier normalen Räume und die Ausgangslage werden beim Bestätigen neuer Kombinationen zufällig und ohne Wiederholung vergeben. Jeder Raum hat einen Kabelkasten. Das erste Zimmer zeigt ein Infobild. Die letzte ungetestete Kombination schaltet das Licht im Schlafzimmer ein und führt zum Endbild.

## Entwicklung

Das Spiel verwendet HTML, CSS und JavaScript ohne zusätzliche Abhängigkeiten oder Build-Schritt.

- `index.html` enthält die Bildfolge.
- `style.css` enthält das Layout.
- `game.js` wechselt die Bilder.
- `assets/Key_art/` enthält die vier Originalzeichnungen.

Zum Prüfen von Änderungen lade die Seite im Browser neu. Mit Node.js kannst du die Syntax über `node --check game.js` prüfen.
