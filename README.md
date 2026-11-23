# Oops! Wrong Wire

Die Key-Art-Sequenz für das Browserspiel Oops! Wrong Wire.

## Ansehen

Öffne `index.html` im Browser. Die ersten drei Key Arts erscheinen je drei Sekunden, das vierte eine Sekunde. Danach erscheint der gezeichnete Startbildschirm. Klicke auf **Start** und bewege die Figur mit den Pfeiltasten. Am Kabelkasten ist Kombination 1 voreingestellt. Wähle einen oberen und einen unteren Kreis, um die Verbindung zu ändern. Mit **Bestätigen** kehrst du ins Labor zurück, sobald alle drei Kabel verbunden sind.

## Entwicklung

Das Spiel verwendet HTML, CSS und JavaScript ohne zusätzliche Abhängigkeiten oder Build-Schritt.

- `index.html` enthält die Bildfolge.
- `style.css` enthält das Layout.
- `game.js` wechselt die Bilder.
- `assets/Key_art/` enthält die vier Originalzeichnungen.

Zum Prüfen von Änderungen lade die Seite im Browser neu. Mit Node.js kannst du die Syntax über `node --check game.js` prüfen.
