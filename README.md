# Oops! Wrong Wire

Die Key-Art-Sequenz für das Browserspiel Oops! Wrong Wire.

## Ansehen

Öffne `index.html` im Browser. Die ersten drei Key Arts erscheinen je zwei Sekunden, das vierte eine Sekunde. Danach erscheint der gezeichnete Startbildschirm. Klicke auf **Start** und bewege die Figur mit den Pfeiltasten zum Kabelkasten. Wähle eine nummerierte Kombination oder verdrahte die Kreise selbst. Ein Kabel muss einen oberen mit einem unteren Kreis verbinden. Bei einer Verbindung in derselben Reihe oder einer Kette aus drei Kreisen erscheint drei Sekunden lang das Stromschlagbild. Anschließend kehrst du zum Kabelkasten zurück. Mit drei gültigen Verbindungen kannst du die Kombination bestätigen.

Die vier normalen Räume werden beim ersten Bestätigen einer neuen Kombination zufällig und ohne Wiederholung vergeben. Das erste Zimmer außerhalb des Kellers zeigt ein Infobild. Kombination 1 führt in den Keller, solange sie vor der letzten Auswahl bestätigt wird. Die sechste verschiedene Kombination öffnet immer das dunkle Wohnzimmer mit dem Lichtschalter.

## Entwicklung

Das Spiel verwendet HTML, CSS und JavaScript ohne zusätzliche Abhängigkeiten oder Build-Schritt.

- `index.html` enthält die Bildfolge.
- `style.css` enthält das Layout.
- `game.js` wechselt die Bilder.
- `assets/Key_art/` enthält die vier Originalzeichnungen.

Zum Prüfen von Änderungen lade die Seite im Browser neu. Mit Node.js kannst du die Syntax über `node --check game.js` prüfen.
