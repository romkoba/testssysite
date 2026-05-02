import argparse
import asyncio
import logging
import os
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Optional

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logger = logging.getLogger(__name__)

TELEGRAM_API_URL = "https://api.telegram.org"
DEVIN_API_URL = "https://api.devin.ai/v3"


class TelegramUpdate(BaseModel):
    update_id: Optional[int] = None
    message: Optional[dict[str, Any]] = None


@dataclass(frozen=True)
class BotConfig:
    telegram_token: str
    devin_api_key: str
    devin_org_id: str
    create_as_user_id: Optional[str] = None
    default_repos: tuple[str, ...] = ()
    webhook_secret: Optional[str] = None

    @classmethod
    def from_env(cls) -> "BotConfig":
        return cls(
            telegram_token=_required_env("TELEGRAM_BOT_TOKEN"),
            devin_api_key=_required_env("DEVIN_API_KEY"),
            devin_org_id=_required_env("DEVIN_ORG_ID"),
            create_as_user_id=os.getenv("DEVIN_CREATE_AS_USER_ID"),
            default_repos=_split_csv(
                os.getenv("DEVIN_DEFAULT_REPOS", "romkoba/testssysite")
            ),
            webhook_secret=os.getenv("TELEGRAM_WEBHOOK_SECRET"),
        )


@dataclass(frozen=True)
class BotCommand:
    mode: str
    title: str
    prompt: str


MODE_PROMPTS = {
    "analyst": (
        "Аналітик",
        "You are working as an analyst. Research and analyze the user's request. "
        "Focus on facts, risks, constraints, tradeoffs, and clear recommendations. "
        "Do not make code changes unless explicitly asked.",
    ),
    "planner": (
        "Планувальник",
        "You are working as a planner. Break the user's goal into a "
        "practical, prioritized plan. "
        "Identify assumptions, dependencies, milestones, and validation steps. "
        "Do not implement until the user approves the plan.",
    ),
    "coder": (
        "Кодер",
        "You are working as a coder. Inspect the repository, implement the "
        "requested change, run relevant checks, and create a pull request "
        "unless the user explicitly says not to.",
    ),
    "coach": (
        "Коуч",
        "You are working as a coach. Help the user learn and make progress "
        "with clear questions, "
        "step-by-step guidance, practical exercises, and concise feedback. "
        "Favor teaching and decision support over doing the work for them.",
    ),
}

COMMAND_ALIASES = {
    "/analyst": "analyst",
    "/analyze": "analyst",
    "/аналітик": "analyst",
    "/аналитик": "analyst",
    "/planner": "planner",
    "/plan": "planner",
    "/планувальник": "planner",
    "/планировщик": "planner",
    "/coder": "coder",
    "/code": "coder",
    "/new": "coder",
    "/кодер": "coder",
    "/coach": "coach",
    "/коуч": "coach",
}

CYRILLIC_HOMOGLYPHS = str.maketrans(
    {
        "а": "a",
        "А": "a",
        "е": "e",
        "Е": "e",
        "о": "o",
        "О": "o",
        "р": "p",
        "Р": "p",
        "с": "c",
        "С": "c",
        "у": "y",
        "У": "y",
        "х": "x",
        "Х": "x",
        "і": "i",
        "І": "i",
        "ї": "i",
        "Ї": "i",
        "һ": "h",
        "Һ": "h",
    }
)

SLASH_VARIANTS = str.maketrans({"／": "/", "⁄": "/", "∕": "/", "╱": "/"})

COMMAND_WRAPPERS = "`*_~ \t\r\n"

HELP_TEXT = """Привіт. Я Telegram-бот для запуску Devin у 4 режимах:

/analyst <завдання> — аналітик: дослідження, оцінка, рекомендації
/planner <ціль> — планувальник: план, етапи, ризики
/coder <задача> — кодер: реалізація, перевірки, PR
/coach <тема> — коуч: пояснення, питання, навчання

Додатково:
/new <задача> — alias для /coder
/status <devin-id> — статус Devin-сесії, наприклад /status devin-abc123
/help — показати цю підказку
"""


def _required_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"{name} environment variable is required")
    return value


def _split_csv(value: str) -> tuple[str, ...]:
    return tuple(item.strip() for item in value.split(",") if item.strip())


def _strip_bot_mention(command: str) -> str:
    return command.split("@", 1)[0]


def _clean_incoming_text(text: str) -> str:
    cleaned = unicodedata.normalize("NFKC", text)
    for character in ("\u200b", "\u200c", "\u200d", "\ufeff"):
        cleaned = cleaned.replace(character, "")
    return cleaned.replace("\xa0", " ").strip()


def _normalize_command(command: str) -> str:
    normalized = _strip_bot_mention(command.strip(COMMAND_WRAPPERS).lower())
    normalized = normalized.translate(SLASH_VARIANTS)
    if normalized in COMMAND_ALIASES or normalized in {"/start", "/help", "/status"}:
        return normalized
    return normalized.translate(CYRILLIC_HOMOGLYPHS)


def _build_prompt(mode: str, user_text: str) -> str:
    mode_title, instruction = MODE_PROMPTS[mode]
    return (
        f"{instruction}\n\n"
        f"Telegram mode: {mode_title} ({mode}).\n"
        f"User request:\n{user_text}"
    )


def parse_command(text: str) -> BotCommand:
    text = _clean_incoming_text(text)
    if not text:
        raise ValueError("Надішліть команду і текст задачі. /help покаже приклади.")

    parts = text.split(maxsplit=1)
    raw_command = parts[0]
    rest = parts[1] if len(parts) > 1 else ""
    command = _normalize_command(raw_command)

    if command in {"/start", "/help"}:
        return BotCommand(mode="help", title="Help", prompt="")

    if command == "/status":
        devin_id = rest.strip()
        if not devin_id:
            raise ValueError("Вкажіть Devin session id: /status devin-abc123")
        return BotCommand(mode="status", title="Status", prompt=devin_id)

    mode = COMMAND_ALIASES.get(command)
    if not mode:
        raise ValueError("Невідома команда. Використайте /help.")

    user_text = rest.strip()
    if not user_text:
        raise ValueError(f"Додайте текст задачі після {raw_command}.")

    mode_title, _ = MODE_PROMPTS[mode]
    title = f"Telegram {mode_title}: {user_text[:60]}"
    return BotCommand(mode=mode, title=title, prompt=_build_prompt(mode, user_text))


class DevinTelegramBot:
    def __init__(self, config: BotConfig):
        self.config = config

    async def process_update(self, update: dict[str, Any]) -> None:
        message = update.get("message")
        if not message:
            return

        chat = message.get("chat") or {}
        chat_id = chat.get("id")
        text = message.get("text")
        if chat_id is None or not text:
            return

        try:
            command = parse_command(text)
            if command.mode == "help":
                await self.send_message(chat_id, HELP_TEXT)
                return
            if command.mode == "status":
                await self._send_status(chat_id, command.prompt)
                return
            await self._create_session(chat_id, command)
        except ValueError as exc:
            await self.send_message(chat_id, str(exc))
        except httpx.HTTPStatusError as exc:
            logger.exception("Upstream API request failed")
            detail = exc.response.text[:500]
            await self.send_message(
                chat_id, f"API error: {exc.response.status_code}\n{detail}"
            )
        except Exception:
            logger.exception("Telegram bot update failed")
            await self.send_message(
                chat_id, "Сталася помилка. Перевірте конфігурацію бота."
            )

    async def _create_session(self, chat_id: int, command: BotCommand) -> None:
        await self.send_message(
            chat_id, f"Створюю Devin-сесію в режимі {command.mode}…"
        )
        session = await self.create_devin_session(command)
        devin_id = f"devin-{session['session_id']}"
        url = session.get("url", "")
        status = session.get("status", "unknown")
        await self.send_message(
            chat_id,
            f"Сесію створено: {devin_id}\nСтатус: {status}\n{url}",
        )

    async def _send_status(self, chat_id: int, devin_id: str) -> None:
        session = await self.get_devin_session(devin_id)
        status = session.get("status", "unknown")
        status_detail = session.get("status_detail") or "n/a"
        url = session.get("url", "")
        title = session.get("title") or devin_id
        prs = session.get("pull_requests") or []
        pr_lines = [f"- {pr.get('pr_url')} ({pr.get('pr_state')})" for pr in prs]
        pr_text = "\n".join(pr_lines) if pr_lines else "PR: немає"
        await self.send_message(
            chat_id,
            f"{title}\nСтатус: {status} / {status_detail}\n{url}\n{pr_text}",
        )

    async def create_devin_session(self, command: BotCommand) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "prompt": command.prompt,
            "title": command.title,
            "tags": ["telegram", f"telegram:{command.mode}"],
        }
        if self.config.default_repos:
            payload["repos"] = list(self.config.default_repos)
        if self.config.create_as_user_id:
            payload["create_as_user_id"] = self.config.create_as_user_id

        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                f"{DEVIN_API_URL}/organizations/{self.config.devin_org_id}/sessions",
                headers=self._devin_headers(),
                json=payload,
            )
            response.raise_for_status()
            return response.json()

    async def get_devin_session(self, devin_id: str) -> dict[str, Any]:
        normalized_id = (
            devin_id if devin_id.startswith("devin-") else f"devin-{devin_id}"
        )
        url = (
            f"{DEVIN_API_URL}/organizations/{self.config.devin_org_id}"
            f"/sessions/{normalized_id}"
        )
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.get(
                url,
                headers=self._devin_headers(),
            )
            response.raise_for_status()
            return response.json()

    async def send_message(self, chat_id: int, text: str) -> None:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{TELEGRAM_API_URL}/bot{self.config.telegram_token}/sendMessage",
                json={
                    "chat_id": chat_id,
                    "text": text,
                    "disable_web_page_preview": True,
                },
            )
            response.raise_for_status()

    async def get_updates(self, offset: Optional[int]) -> list[dict[str, Any]]:
        params: dict[str, Any] = {"timeout": 30}
        if offset is not None:
            params["offset"] = offset

        async with httpx.AsyncClient(timeout=35) as client:
            response = await client.get(
                f"{TELEGRAM_API_URL}/bot{self.config.telegram_token}/getUpdates",
                params=params,
            )
            response.raise_for_status()
            data = response.json()
            if not data.get("ok"):
                raise RuntimeError(f"Telegram getUpdates failed: {data}")
            return data.get("result", [])

    async def run_polling(self) -> None:
        offset: Optional[int] = None
        logger.info("Telegram Devin bot polling started")
        while True:
            updates = await self.get_updates(offset)
            for update in updates:
                update_id = update.get("update_id")
                if update_id is not None:
                    offset = update_id + 1
                await self.process_update(update)

    def _devin_headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.config.devin_api_key}",
            "Content-Type": "application/json",
        }


def create_router() -> APIRouter:
    router = APIRouter(prefix="/api/telegram", tags=["telegram"])

    @router.post("/webhook")
    async def telegram_webhook(
        update: TelegramUpdate,
        x_telegram_bot_api_secret_token: Optional[str] = Header(default=None),
    ) -> dict[str, bool]:
        config = BotConfig.from_env()
        if (
            config.webhook_secret
            and x_telegram_bot_api_secret_token != config.webhook_secret
        ):
            raise HTTPException(
                status_code=403, detail="Invalid Telegram webhook secret"
            )

        bot = DevinTelegramBot(config)
        await bot.process_update(update.model_dump(exclude_none=True))
        return {"ok": True}

    @router.get("/health")
    async def telegram_health() -> dict[str, bool]:
        return {
            "telegram_configured": bool(os.getenv("TELEGRAM_BOT_TOKEN")),
            "devin_configured": bool(
                os.getenv("DEVIN_API_KEY") and os.getenv("DEVIN_ORG_ID")
            ),
        }

    return router


async def _main() -> None:
    parser = argparse.ArgumentParser(description="Run Telegram Devin bot")
    parser.add_argument(
        "--poll", action="store_true", help="Run Telegram getUpdates polling"
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO)
    bot = DevinTelegramBot(BotConfig.from_env())
    if args.poll:
        await bot.run_polling()
        return
    parser.print_help()


if __name__ == "__main__":
    asyncio.run(_main())
