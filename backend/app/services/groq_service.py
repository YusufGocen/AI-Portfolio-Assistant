from groq import APIError, AsyncGroq

from app.core.config import Settings
from app.core.prompts import PORTFOLIO_PROMPT


def create_groq_client(settings: Settings) -> AsyncGroq:
    key = settings.groq_api_key
    if key is None or not key.get_secret_value().strip():
        raise ValueError("Groq istemcisi için GROQ_API_KEY gerekli.")
    return AsyncGroq(api_key=key.get_secret_value().strip())


class GroqReplyError(Exception):
    pass


async def generate_reply(client: AsyncGroq, model: str, question: str) -> str:
    try:
        completion = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": PORTFOLIO_PROMPT},
                {"role": "user", "content": question},
            ],
            reasoning_effort="low",
            max_completion_tokens=768,
        )
    except APIError as exc:
        raise GroqReplyError("Model isteği başarısız oldu.") from exc

    content = completion.choices[0].message.content if completion.choices else None
    if not content or not content.strip():
        raise GroqReplyError("Model boş yanıt döndürdü.")
    return content.strip()
