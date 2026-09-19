"""StopBet Band — API лендінгу.

Зберігає заявки списку очікування. Якщо задано MONGO_URL — пише в MongoDB,
інакше у локальний JSONL-файл (backend/data/waitlist.jsonl).
"""
import json
import logging
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException
from starlette.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

DATA_DIR = ROOT_DIR / "data"
DATA_FILE = DATA_DIR / "waitlist.jsonl"

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# MongoDB — опційно; без MONGO_URL працюємо на файлі
db = None
mongo_url = os.environ.get("MONGO_URL")
if mongo_url:
    try:
        from motor.motor_asyncio import AsyncIOMotorClient

        client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=3000)
        db = client[os.environ.get("DB_NAME", "stopbet")]
        logger.info("MongoDB storage enabled")
    except Exception as e:  # pragma: no cover
        logger.warning("MongoDB unavailable, falling back to file storage: %s", e)
        db = None

app = FastAPI(title="StopBet Band API")
api_router = APIRouter(prefix="/api")

ALLOWED_SEGMENTS = {"player", "relative", "clinician", "operator", "investor"}


class WaitlistEntry(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    segment: str
    message: Optional[str] = Field(default=None, max_length=1000)


def _read_file_entries() -> list:
    if not DATA_FILE.exists():
        return []
    entries = []
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                try:
                    entries.append(json.loads(line))
                except json.JSONDecodeError:
                    continue
    return entries


async def _find_by_email(email: str) -> Optional[dict]:
    if db is not None:
        return await db.waitlist.find_one({"email": email}, {"_id": 0})
    for entry in _read_file_entries():
        if entry.get("email") == email:
            return entry
    return None


async def _save(entry: dict) -> None:
    if db is not None:
        await db.waitlist.insert_one(entry)
        return
    DATA_DIR.mkdir(exist_ok=True)
    with open(DATA_FILE, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


async def _count() -> int:
    if db is not None:
        return await db.waitlist.count_documents({})
    return len(_read_file_entries())


@api_router.get("/")
async def root():
    return {"message": "StopBet Band API", "version": "1.0.0", "storage": "mongo" if db is not None else "file"}


@api_router.post("/waitlist")
async def join_waitlist(data: WaitlistEntry):
    segment = data.segment.strip().lower()
    if segment not in ALLOWED_SEGMENTS:
        raise HTTPException(status_code=422, detail="Unknown segment")

    email = data.email.strip().lower()
    existing = await _find_by_email(email)
    if existing:
        return {"ok": True, "already_registered": True, "count": await _count()}

    entry = {
        "id": f"wl_{uuid.uuid4().hex[:12]}",
        "name": data.name.strip(),
        "email": email,
        "segment": segment,
        "message": (data.message or "").strip() or None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await _save(entry)
    logger.info("Waitlist signup: segment=%s", segment)
    return {"ok": True, "already_registered": False, "count": await _count()}


@api_router.get("/waitlist/count")
async def waitlist_count():
    return {"count": await _count()}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
