# StopBet Band — product site

Landing page for the anti-gambling wearable: a wristband that detects the
physiological signature of gambling craving (HRV + EDA), geofences gaming
venues, and intervenes before a bet is placed. The site collects a waitlist —
proof of demand for grant applications (USF, EIC; the Seeds of Bravery
program has concluded and is no longer a target).

## Stack

- **frontend/** — React 19 + Tailwind + shadcn/ui (CRA/craco), port 3000
- **backend/** — FastAPI, port 8001; waitlist entries are stored in MongoDB
  (when `MONGO_URL` is set in `backend/.env`) or in `backend/data/waitlist.jsonl`

## Run

```bash
# install dependencies
cd frontend && yarn install
cd ../backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt

# backend
cd backend && .venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001

# frontend (the /api -> localhost:8001 proxy is configured in craco.config.js)
cd frontend && yarn start
```

If yarn is not installed, run it via npx (verified working with yarn 1.22.22):

```bash
npx -y yarn@1.22.22 install    # add --network-timeout 600000 if the install stalls
npx -y yarn@1.22.22 start      # or: npx -y yarn@1.22.22 build
```

## Static assets

- `frontend/public/images/` — AI-authored SVG visuals used by the landing:
  `hero-band.svg` (hero render), `how-it-works.svg` (4-stage pipeline),
  `problem-stats.svg` (WHO ICD-11 / NCPG 2025 / 360iResearch infographic),
  `privacy-architecture.svg` (data-flow diagram), `og-image.svg`,
  `favicon.svg`; plus the rendered `frontend/public/og-image.png` (1200x630).
- **Fonts are self-hosted:** Inter 400/500/600/700 woff2 in
  `frontend/public/fonts/`, loaded via `frontend/src/fonts.css` (OFL
  license). No Google Fonts requests — the site makes no third-party
  requests at all: the "Made with Emergent" badge and the PostHog analytics
  script have been removed.
- OpenGraph/Twitter meta in `frontend/public/index.html` points at the
  **intended future domain** `https://stopbet.band/` — not live yet; update
  `og:url` / `og:image` after production hosting is set up.

## API

- `POST /api/waitlist` — signup `{name, email, segment, message?}`;
  segment ∈ `player | relative | clinician | operator | investor`
- `GET /api/waitlist/count` — signup count (the landing-page counter)
