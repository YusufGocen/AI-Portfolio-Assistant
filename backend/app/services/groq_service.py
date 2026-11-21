from groq import AsyncGroq

from app.core.config import Settings


def create_groq_client(settings: Settings) -> AsyncGroq:
    key = settings.groq_api_key
    if key is None or not key.get_secret_value().strip():
        raise ValueError("Groq istemcisi için GROQ_API_KEY gerekli.")
    return AsyncGroq(api_key=key.get_secret_value().strip())
