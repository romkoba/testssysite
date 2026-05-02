# LearnZero

AI-powered ed-tech platform: personalized learning paths, gamified progress (XP, badges, streaks), instructor tooling and discussion forums.

- **Frontend** — React 19 + Create React App (Craco) + Tailwind + shadcn/ui (Radix)
- **Backend** — FastAPI + MongoDB (motor async) + Emergent OAuth + Emergent LLM SDK
- **Auth** — Google OAuth via Emergent's hosted auth, session cookies (7-day TTL)

The full product spec lives in [memory/PRD.md](memory/PRD.md).

## Prerequisites

| Tool      | Version              |
|-----------|----------------------|
| Node.js   | 20.x (see `.nvmrc`)  |
| Yarn      | 1.22+                |
| Python    | 3.12                 |
| MongoDB   | 6.0+ (local or hosted) |

## Local development

```bash
# 1. Backend
cd backend
cp .env.example .env                # fill MONGO_URL, DB_NAME, EMERGENT_LLM_KEY
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt     # see note about emergentintegrations below
uvicorn server:app --reload --port 8000

# 2. Frontend (in another terminal)
cd frontend
cp .env.example .env                # set REACT_APP_BACKEND_URL=http://localhost:8000
yarn install
yarn start
```

The dev server proxies nothing — the frontend talks to the backend at
`REACT_APP_BACKEND_URL`. Make sure `CORS_ORIGINS` in the backend `.env` includes
`http://localhost:3000`, otherwise auth requests will be rejected by the browser.

### `emergentintegrations`

The LLM features (`/api/ai/learning-path`) depend on the `emergentintegrations`
package, which is **not on PyPI**. Install it with:

```bash
pip install --extra-index-url <emergent-index-url> emergentintegrations
```

If you don't have access to the Emergent index, the rest of the API still works
— only the AI learning-path endpoint will fail at runtime.

## Deployment

This repo is set up for a **split deploy**:

- **Frontend → Netlify** (static SPA)
- **Backend → any container host** (Fly.io, Render, Railway, Cloud Run, …)

### Frontend (Netlify)

The repo includes a [`netlify.toml`](netlify.toml) at the root. Connect the
GitHub repo to Netlify and the defaults will pick up:

- `base = "frontend"`, `command = "yarn build"`, `publish = "build"`
- SPA fallback redirect (`/* → /index.html`)
- Long-cache headers for hashed assets, no-cache for `index.html`
- A standard set of security headers (X-Frame-Options, HSTS, …)

Set these environment variables in **Site settings → Environment variables**:

| Key                     | Value                                              |
|-------------------------|----------------------------------------------------|
| `REACT_APP_BACKEND_URL` | Public URL of the deployed backend (no trailing /) |

If you'd rather call the backend through the Netlify edge (same-origin, no CORS
preflight), uncomment the `/api/*` redirect block in `netlify.toml` and set a
`BACKEND_URL` site variable.

### Backend (Docker)

A production-ready [Dockerfile](backend/Dockerfile) is provided. Build & run:

```bash
cd backend
docker build \
  --build-arg EMERGENT_INDEX=<emergent-index-url> \
  -t learnzero-api .

docker run --rm -p 8000:8000 \
  -e MONGO_URL=mongodb://host.docker.internal:27017 \
  -e DB_NAME=learnzero \
  -e CORS_ORIGINS=https://your-site.netlify.app,http://localhost:3000 \
  -e EMERGENT_LLM_KEY=... \
  learnzero-api
```

Most PaaS providers (Fly.io, Render, Railway, Cloud Run) just need the
`Dockerfile` and the env vars listed in [`backend/.env.example`](backend/.env.example).

#### Fly.io quick start

```bash
cd backend
fly launch --no-deploy --name learnzero-api
fly secrets set MONGO_URL=... DB_NAME=learnzero CORS_ORIGINS=... EMERGENT_LLM_KEY=...
fly deploy
```

## Environment variables

| Var                   | Where    | Description                                      |
|-----------------------|----------|--------------------------------------------------|
| `REACT_APP_BACKEND_URL` | Frontend | Backend base URL (no `/api`, no trailing slash). |
| `MONGO_URL`           | Backend  | MongoDB connection string.                       |
| `DB_NAME`             | Backend  | Mongo database name.                             |
| `CORS_ORIGINS`        | Backend  | Comma-separated allowlist of frontend origins.   |
| `CORS_ALLOW_ALL`      | Backend  | `"true"` to mirror any origin (**dev only**).    |
| `EMERGENT_LLM_KEY`    | Backend  | Emergent LLM API key for the AI learning path.   |
| `PORT`                | Backend  | Bind port (defaults to 8000; PaaS sets this).    |

## Tests & CI

```bash
# Frontend lint
cd frontend && yarn lint

# Frontend production build (CI mode)
CI=true REACT_APP_BACKEND_URL=https://example.invalid yarn build

# Backend syntax check
cd backend && python -m compileall -q server.py
```

GitHub Actions runs all of the above on every push / PR — see
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Project layout

```
.
├── backend/                # FastAPI + MongoDB
│   ├── server.py           # All routes (auth, courses, progress, AI, ...)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/               # CRA + Craco + Tailwind + shadcn/ui
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
├── memory/                 # Product docs (PRD, design guidelines)
├── netlify.toml            # Frontend Netlify deploy config
└── .github/workflows/ci.yml
```
