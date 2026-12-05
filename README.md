# PrayPal

PrayPal is a prototype for the final year project **AI-based interactive salah guidance system for muallaf using computer vision**. This build covers the app experience around salah practice. The computer vision part is intentionally not implemented yet.

## What works

- Local account registration and login with a salted SHA-256 password hash in `localStorage`
- Home screen with the current streak, a lime flame, a seven-day strip, the five daily prayers, and quick links
- Guided practice for Subuh, Zuhur, Asar, Maghrib, and Isyak with rakat tracking and step progress
- Practice history with real streak statistics and a prayer filter
- Weather-reactive clear sky with a few drifting clouds and a scroll-revealed Madinah umbrella courtyard that opens at sunrise and closes at Maghrib (Madinah time)
- Camera notice that asks for camera permission and stops the stream immediately after the check
- Rule-based chat about salah with a Python backend and an in-browser fallback
- Qiblah bearing and distance from a selected city or the browser location

## Requirements

- Node.js 22 or newer
- Python 3.10 or newer
- A modern browser

## Run the frontend

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

## Run the Python backend (optional)

```bash
cd backend
py -3 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

On macOS or Linux, activate the environment with `source .venv/bin/activate`.

The Vite dev server proxies `/api` to `http://127.0.0.1:8000`. If the backend is not running, the chat falls back to the same rule-based answers in the browser.

## Production build

```bash
npm run build
npm run preview
```

For a real deployment, serve the contents of `dist/` and route `/api` to the FastAPI service. The preview server uses the same proxy as the dev server.

## Prototype limits

- Accounts and practice history live in this browser. Clearing site data removes them.
- The password hash keeps plain text out of storage, but this is not production authentication.
- The chat matches a fixed set of topics. It is not a scholar and must not be used for rulings.
- Computer vision is not implemented. The camera notice only requests permission, then stops the stream.
- The qiblah screen uses the great-circle bearing to the Kaaba. It does not read the phone compass or magnetic declination.
- Weather comes from Open-Meteo for the last city selected on the Qiblah page, with Kuala Lumpur as the default. If the request fails, the sky falls back to local time.
- The Madinah umbrella backdrop uses a CC0 photo from Wikimedia Commons. Its open/closed state follows sunrise and Maghrib in Madinah; add `?umbrellas=open` or `?umbrellas=closed` to the URL to preview either state.
- The favicon is a temporary five-mark placeholder, not a final logo.

## Design

The visual direction is in [DESIGN.md](./DESIGN.md). Midnight navy `#102C40` is the page and weather canvas. Cloud white `#F7FAFC` is the text. Electric lime `#DBFF00` is reserved for primary actions, active states, key numbers, and the streak flame. Headings use Lora and interface text uses Raleway. Every text pairing was checked against WCAG AA.

## Project structure

```text
backend/
  main.py              FastAPI app with the chat endpoint
  requirements.txt
src/
  components/          App shell, icons, modal, camera notice, weather status, streak strip, prayer list
  context/             Auth and weather providers
  hooks/               Page titles
  lib/                 Storage, history and streak maths, prayer steps, qiblah, weather, chat
  pages/               Auth, home, practice, session, history, ask, qiblah
  index.css            Palette tokens, weather skies, base styles, components
DESIGN.md              Design direction and decisions
```

## Backend API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/chat` | Accept `{ "message": "..." }` and return `{ "reply": "..." }` |
