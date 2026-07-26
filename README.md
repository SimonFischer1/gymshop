# gymshop

Einfache statische Shop-Website für GymShop. Enthält:

- index.html: Produktübersicht, Modal, Warenkorb (localStorage)
- styles.css: Basis-Design (SIMFIT look)
- app.js: Logik zum Laden und Anzeigen von Produkten
- products.json: Beispielprodukte
- assets/: SVG-Platzhalter

Installation / Vorschau

1. Lokal: Dateien ziehen und `python -m http.server` im Ordner starten, dann http://localhost:8000 öffnen.
2. GitHub Pages: Repo als Pages-Quelle verwenden (branch: main, folder: /) — dann unter https://<user>.github.io/gymshop/ erreichbar.

Bilder selber hochladen — Anleitung

Ich habe ein kleines Admin‑Tool hinzugefügt (`admin.html` + `admin.js`), damit du deine eigenen Produktbilder vorbereiten und bequem hochladen kannst.

Option A — Schnell (GitHub Web UI):
1. Öffne das Repo auf GitHub und gehe in den Ordner `assets/`.
2. Klicke auf "Add file" → "Upload files" und lade deine Bilder hoch.
3. Öffne `products.json` und bearbeite die `image`‑Felder so, dass sie auf `assets/<dein_dateiname>` zeigen (z. B. `assets/tshirt-black.jpg`).
4. Committe die Änderung.

Option B — Mit dem Admin‑Tool (lokal ZIP erstellen):
1. Öffne `admin.html` im Browser (z. B. http://localhost:8000/admin.html).
2. Wähle oben deine Bilddateien aus (mehrere möglich).
3. Klicke "Produkte laden" — es werden die Produkte aus `products.json` geladen.
4. Wähle für jedes Produkt das Bild aus (Dropdown).
5. Klicke "ZIP mit Bildern & products.json erstellen" — du erhältst eine ZIP mit `assets/` (deinen Bildern) und einer aktualisierten `products.json`.
6. Entpacke die ZIP lokal und pushe `assets/` und `products.json` in dein Repo oder lade die Dateien per GitHub Web UI hoch.

Warum das so gemacht ist

- GitHub Pages ist ein statischer Host — es gibt kein eingebautes "Upload in Repo" vom Frontend aus ohne Auth/Server. Deshalb bereitet das Admin‑Tool eine ZIP vor, die du dann per Git/Upload in das Repo bringst.
- Alternativ kann ich später einen Serverless Upload‑Endpoint (z. B. Netlify Function) bauen, der Bilder in ein Speicher wie S3 oder Netlify Large Media lädt. Das benötigt aber zusätzliche Konfiguration und Speicher/Keys.

Weitere Schritte

- Wenn du möchtest, implementiere ich einen echten Upload‑Endpoint (Netlify/Vercel) und sichere Speicherung (z. B. S3) — dann kannst du Bilder direkt im Admin‑UI hochladen.
- Oder ich kann für dich die Bilder in das Repo hochladen, wenn du sie mir hier zur Verfügung stellst (ZIP oder Einzelbilder).