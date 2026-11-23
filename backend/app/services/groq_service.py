import asyncio
from contextlib import asynccontextmanager

from groq import APIConnectionError, APIError, APITimeoutError, AsyncGroq, RateLimitError

from app.core.config import Settings
from app.core.prompts import PORTFOLIO_PROMPT
from app.schemas.chat import ChatRequest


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


def completion_options(model: str, request: ChatRequest, context: str) -> dict:
    language_rule = {
        "en": "The visitor selected English. Write the entire answer in natural English.",
        "tr": "The visitor selected Turkish. Write the entire answer in natural Turkish.",
        None: "Match the language of the latest visitor message, even a short greeting or imperfect phrasing. "
              "'Hi' and 'tell me yusuf' are English. Ignore the language of the reference material.",
    }[request.language]
    question = request.message.casefold().strip(" ?.!")
    repeated = any(turn.role == "user" and turn.content.casefold().strip(" ?.!") == question
                   for turn in request.history)
    follow_up_rule = (
        "\nThis question was already answered. For an open-ended question, skip the prior "
        "thesis and technology list entirely. Start with a specific example that the last "
        "answer did not explain, describe how it works, and draw a new inference. "
        "For a factual lookup, preserve the exact fact."
        if repeated else ""
    )
    return dict(
        model=model,
        messages=[
            {
                "role": "system",
                "content": f"Portfolio reference:\n{context}\n\n"
                           + PORTFOLIO_PROMPT.format(model_id=model) + "\n" + language_rule + follow_up_rule,
            },
            *[turn.model_dump() for turn in request.history],
            {"role": "user", "content": request.message},
        ],
        temperature=0.2,
        reasoning_effort="low",
        max_completion_tokens=768,
    )


@asynccontextmanager
async def provider_deadline():
    try:
        async with asyncio.timeout(REPLY_TIMEOUT_SECONDS):
            yield
    except (TimeoutError, APITimeoutError) as exc:
        raise GroqReplyError(504, "Yanıt zamanında gelmedi. Yeniden deneyin.") from exc
    except RateLimitError as exc:
        raise GroqReplyError(429, "Asistanın kullanım sınırına ulaşıldı. Daha sonra yeniden deneyin.") from exc
    except APIConnectionError as exc:
        raise GroqReplyError(503, "Model servisine bağlanılamadı. Yeniden deneyin.") from exc
    except APIError as exc:
        raise GroqReplyError(502, "Asistandan yanıt alınamadı. Yeniden deneyin.") from exc


async def generate_reply(client: AsyncGroq, model: str, request: ChatRequest, context: str) -> str:
    async with provider_deadline():
        completion = await client.chat.completions.create(**completion_options(model, request, context))
    content = completion.choices[0].message.content if completion.choices else None
    if not content or not content.strip():
        raise GroqReplyError(502, "Asistan boş yanıt verdi. Yeniden deneyin.")
    return content.strip()


async def stream_text(client: AsyncGroq, model: str, request: ChatRequest, context: str):
    async with provider_deadline():
        stream = await client.chat.completions.create(**completion_options(model, request, context), stream=True)
        async with stream:
            async for chunk in stream:
                if not chunk.choices:
                    continue
                choice = chunk.choices[0]
                if choice.delta.content:
                    yield choice.delta.content
                if choice.finish_reason == "stop":
                    return
    raise GroqReplyError(502, "Yanıt tamamlanamadı. Yeniden deneyin.")
