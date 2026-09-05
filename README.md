# StopBet Band — product site

Landing page for the anti-gambling wearable: a wristband that detects the
physiological signature of gambling craving (HRV + EDA), geofences gaming
venues, and intervenes before a bet is placed. The site collects a waitlist —
proof of demand for grant applications (USF, Seeds of Bravery, EIC).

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

## API

- `POST /api/waitlist` — signup `{name, email, segment, message?}`;
  segment ∈ `player | relative | clinician | operator | investor`
- `GET /api/waitlist/count` — signup count (the landing-page counter)
