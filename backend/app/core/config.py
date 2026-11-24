from pathlib import Path

from pydantic import Field, SecretStr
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

    database_url: SecretStr | None = None

    groq_api_key: SecretStr | None = None
    groq_model: str = Field(default="openai/gpt-oss-120b", min_length=1, pattern=r"^\S+$")
