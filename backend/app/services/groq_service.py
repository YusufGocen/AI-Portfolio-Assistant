import asyncio
import re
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
    instructions = PORTFOLIO_PROMPT.format(model_id=model)
    # A direct project-result question needs the measured facts, not navigation advice.
    if (re.search(r"\bbist\s*30\b", request.message, re.I)
            and re.search(r"kazan|başarı|yüzde|en iyi|accuracy|percent|won|winner|best model", request.message, re.I)
            and not re.search(r"github|repo|depo|link|bağlantı", request.message, re.I)):
        record = re.search(r"^#+ BIST 30 fiyat tahmini\s*\n([^#]+)", context, re.M | re.I)
        if record:
            context = record.group(1).split("[Proje bağlantısı]")[0].strip()
            instructions = ("Answer the requested result fields using only this portfolio summary. "
                            "Preserve metric names exactly: an error percentage is not a success percentage. "
                            "If the visitor calls an error metric a success rate, correct that distinction. "
                            "State that example results depend on the selected stock and run data. "
                            "If fields are unknown, identify them briefly in one sentence and stop. "
                            "No additional suggestions or outside sources.")
    return dict(
        model=model,
        messages=[
            {
                "role": "system",
                "content": f"Portfolio reference:\n{context}\n\n"
                           + instructions + "\n" + language_rule,
            },
            *[turn.model_dump() for turn in request.history],
            {"role": "user", "content": request.message},
        ],
        temperature=0.75 if re.search(r"\b(?:kariyer|career)\w*", request.message, re.I) else 0.2,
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


def contact_invitation(request: ChatRequest) -> str:
    english = request.language == "en" or (request.language is None and
              re.search(r"\b(contact|reach|leave|send|get in touch)\b", request.message, re.I))
    if english:
        return "When you submit the form below, your note is emailed to Yusuf. He can reply to the email address you enter."
    return "Aşağıdaki formu gönderdiğinde mesajın Yusuf’a e-postayla iletilir. Yusuf sana formda yazdığın e-posta adresinden yanıt verebilir."


async def generate_reply(client: AsyncGroq, model: str, request: ChatRequest, context: str) -> str:
    if request.contact_form:
        return contact_invitation(request)
    async with provider_deadline():
        completion = await client.chat.completions.create(**completion_options(model, request, context))
    content = completion.choices[0].message.content if completion.choices else None
    if not content or not content.strip():
        raise GroqReplyError(502, "Asistan boş yanıt verdi. Yeniden deneyin.")
    return content.strip()


async def stream_text(client: AsyncGroq, model: str, request: ChatRequest, context: str):
    if request.contact_form:
        yield contact_invitation(request)
        return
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
