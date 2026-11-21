import asyncio

from groq import APIConnectionError, APIError, APITimeoutError, AsyncGroq, RateLimitError

from app.core.config import Settings
from app.core.prompts import PORTFOLIO_PROMPT
from app.schemas.chat import ChatRequest
from app.services.knowledge_service import portfolio_context


REPLY_TIMEOUT_SECONDS = 20


def create_groq_client(settings: Settings) -> AsyncGroq:
    key = settings.groq_api_key
    if key is None or not key.get_secret_value().strip():
        raise ValueError("Groq istemcisi için GROQ_API_KEY gerekli.")
    return AsyncGroq(api_key=key.get_secret_value().strip(), max_retries=0, timeout=REPLY_TIMEOUT_SECONDS)


class GroqReplyError(Exception):
    def __init__(self, status_code: int, detail: str):
        super().__init__(detail)
        self.status_code = status_code


async def generate_reply(client: AsyncGroq, model: str, request: ChatRequest) -> str:
    language_rule = {
        "en": "The visitor selected English. Write the entire answer in natural English.",
        "tr": "The visitor selected Turkish. Write the entire answer in natural Turkish.",
        None: "Match the language of the latest visitor message, even a short greeting or imperfect phrasing. "
              "'Hi' and 'tell me yusuf' are English. Ignore the language of the reference material.",
    }[request.language]
    try:
        async with asyncio.timeout(REPLY_TIMEOUT_SECONDS):
            completion = await client.chat.completions.create(
                model=model,
                messages=[
                    {
                        "role": "system",
                        "content": f"Portfolio reference:\n{portfolio_context()}\n\n"
                                   + PORTFOLIO_PROMPT.format(model_id=model) + "\n" + language_rule,
                    },
                    *[turn.model_dump() for turn in request.history],
                    {"role": "user", "content": request.message},
                ],
                temperature=0.2,
                reasoning_effort="low",
                max_completion_tokens=768,
            )
    except (TimeoutError, APITimeoutError) as exc:
        raise GroqReplyError(504, "Yanıt zamanında gelmedi. Yeniden deneyin.") from exc
    except RateLimitError as exc:
        raise GroqReplyError(429, "Asistanın kullanım sınırına ulaşıldı. Daha sonra yeniden deneyin.") from exc
    except APIConnectionError as exc:
        raise GroqReplyError(503, "Model servisine bağlanılamadı. Yeniden deneyin.") from exc
    except APIError as exc:
        raise GroqReplyError(502, "Asistandan yanıt alınamadı. Yeniden deneyin.") from exc

    content = completion.choices[0].message.content if completion.choices else None
    if not content or not content.strip():
        raise GroqReplyError(502, "Asistan boş yanıt verdi. Yeniden deneyin.")
    return content.strip()
