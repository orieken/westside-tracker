from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parents[1] / ".env.local")


def _csv(name: str, default: str) -> list[str]:
    return [value.strip() for value in os.getenv(name, default).split(",") if value.strip()]


@dataclass(frozen=True)
class Settings:
    firebase_project_id: str | None = os.getenv("FIREBASE_PROJECT_ID")
    cors_origins: tuple[str, ...] = tuple(
        _csv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    )
    allow_insecure_dev_auth: bool = os.getenv("ALLOW_INSECURE_DEV_AUTH", "false").lower() == "true"


settings = Settings()
