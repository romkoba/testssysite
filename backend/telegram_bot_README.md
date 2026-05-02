# Telegram Devin bot

This backend can run a Telegram bot that starts Devin sessions in four modes:

- `/analyst <task>`: research, analysis, risks, recommendations
- `/planner <goal>`: planning, milestones, dependencies, validation
- `/coder <task>`: implementation, checks, pull request
- `/coach <topic>`: coaching, explanation, exercises, feedback

Extra commands:

- `/new <task>`: alias for `/coder`
- `/status <devin-id>`: check a Devin session
- `/help`: show command help

## Environment variables

Required:

- `TELEGRAM_BOT_TOKEN`
- `DEVIN_API_KEY`
- `DEVIN_ORG_ID`

Optional:

- `DEVIN_CREATE_AS_USER_ID`: create sessions on behalf of a user
- `DEVIN_DEFAULT_REPOS`: comma-separated repo list, defaults to `romkoba/testssysite`
- `TELEGRAM_WEBHOOK_SECRET`: validates Telegram webhook secret header

## Run locally with polling

```bash
cd backend
python devin_telegram_bot.py --poll
```

## Deploy to Railway 24/7

The repo includes a Railway config for a polling worker:

- `railway.json`
- `backend/Dockerfile.telegram-bot`
- `backend/requirements-telegram-bot.txt`

Set these Railway variables:

- `TELEGRAM_BOT_TOKEN`
- `DEVIN_API_KEY`
- `DEVIN_ORG_ID`
- optional `DEVIN_CREATE_AS_USER_ID`
- optional `DEVIN_DEFAULT_REPOS`

The service starts with:

```bash
python devin_telegram_bot.py --poll
```

Railway will restart the worker automatically if it exits. Do not configure a
Telegram webhook for the same bot while polling is running.

## Run as FastAPI webhook

The app exposes:

- `POST /api/telegram/webhook`
- `GET /api/telegram/health`

Set the webhook with Telegram:

```bash
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -d "url=https://YOUR_DOMAIN/api/telegram/webhook" \
  -d "secret_token=$TELEGRAM_WEBHOOK_SECRET"
```

For webhook deployments, use a web service start command instead of the polling
worker, for example:

```bash
uvicorn server:app --host 0.0.0.0 --port $PORT
```
