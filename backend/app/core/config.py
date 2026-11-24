from pathlib import Path

from urllib.parse import urlsplit

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = Field(default="AI Portfolio Assistant", min_length=1)
    chat_ip_per_minute: int = Field(default=30, gt=0)
    chat_session_per_minute: int = Field(default=10, gt=0)
    docs_enabled: bool = True

    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 465
    smtp_user: str | None = None
    smtp_password: SecretStr | None = None

    database_url: SecretStr | None = None

    groq_api_key: SecretStr | None = None
    groq_model: str = Field(default="openai/gpt-oss-120b", min_length=1, pattern=r"^\S+$")

    cors_origins: list[str] = Field(default_factory=lambda: [
        "http://127.0.0.1:5173", "http://localhost:5173",
    ])

    @field_validator("cors_origins")
    @classmethod
    def validate_origins(cls, origins: list[str]) -> list[str]:
        for origin in origins:
            parsed = urlsplit(origin)
            if (parsed.scheme not in {"http", "https"} or not parsed.hostname
                    or parsed.username is not None or parsed.password is not None
                    or parsed.path or parsed.query or parsed.fragment or "*" in origin):
                raise ValueError("Expected an explicit HTTP(S) origin")
        return origins
