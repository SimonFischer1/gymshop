# Stripe Integration

Dieser Ordner enthält serverless Endpoints für Stripe Checkout und eine aktualisierte Frontend‑Integration.

Wichtige Hinweise

- Du MUSST deinen Stripe Secret Key in den Umgebungsvariablen deiner Hosting‑Plattform setzen. Nenne die Variable: `STRIPE_SECRET_KEY`.
- Empfohlene Plattformen: Vercel oder Netlify. Beide werden unterstützt:
  - Vercel: `api/create-checkout-session.js` (handler exportiert als CommonJS). Setze `STRIPE_SECRET_KEY` in Project Settings → Environment Variables.
  - Netlify: `netlify/functions/create-checkout-session.js`. Setze `STRIPE_SECRET_KEY` in Site settings → Build & deploy → Environment.

Wie es funktioniert

- Frontend sendet beim Klick auf "Zur Kasse" die aktuellen Warenkorb‑Positionen an `/api/create-checkout-session`.
- Der Serverless Endpoint liest `products.json`, erstellt Stripe line_items mit `price_data` und erstellt eine Checkout Session.
- Die Antwort enthält `url` — der Browser wird zu Stripe Checkout weitergeleitet.

Produkte

- Die Funktion lädt Produktdaten aus `products.json`. Stelle sicher, dass Preise und IDs korrekt sind.

Sicherheits‑Hinweis

- Lege niemals deinen Stripe Secret Key ins Repo. Nutze die Hosting‑Plattform‑Umgebungsvariablen.

Deployment

1. Push das Repo (bereits erledigt).
2. Auf Vercel: Importiere das Repo, setze `STRIPE_SECRET_KEY`, dann deployen.
3. Auf Netlify: Importiere das Repo, setze `STRIPE_SECRET_KEY`, deployen.

Wenn du möchtest, kann ich dir beim Erstellen einer Serverless‑Umgebung auf Vercel oder Netlify helfen und die Umgebungsvariable einrichten (ich kann die Schritte beschreiben).