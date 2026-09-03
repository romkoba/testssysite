# StopBet Band — сайт продукту

Лендінг антилудоманського браслета: браслет-годинник, який розпізнає фізіологічні
ознаки азартного потягу (HRV + EDA), геофенсить ігрові зони та втручається до ставки.
Сайт збирає список очікування — доказ попиту для грантових заявок (USF, Seeds of Bravery, EIC).

## Стек

- **frontend/** — React 19 + Tailwind + shadcn/ui (CRA/craco), порт 3000
- **backend/** — FastAPI, порт 8001; заявки списку очікування пишуться в MongoDB
  (якщо задано `MONGO_URL` у `backend/.env`) або у файл `backend/data/waitlist.jsonl`

## Запуск

```bash
# встановлення залежностей
cd frontend && yarn install
cd ../backend && pip3 install -r requirements.txt

# бекенд
cd backend && uvicorn server:app --host 0.0.0.0 --port 8001

# фронтенд (проксі /api → localhost:8001 налаштовано в craco.config.js)
cd frontend && yarn start
```

## API

- `POST /api/waitlist` — заявка `{name, email, segment, message?}`;
  segment ∈ `player | relative | clinician | operator | investor`
- `GET /api/waitlist/count` — кількість заявок (лічильник на лендінгу)
