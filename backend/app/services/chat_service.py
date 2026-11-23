import asyncio
from contextlib import aclosing
from datetime import UTC, datetime
from uuid import uuid4

from groq import AsyncGroq

from app.repositories.conversations import recent_messages, save_exchange
from app.services.retrieval_service import select_context
from app.services.groq_service import GroqReplyError, generate_reply, stream_text
from app.schemas.chat import AssistantMessage, ChatRequest, ChatResponse


async def prepare_request(request: ChatRequest, database_url: str) -> tuple[ChatRequest, str]:
    if request.conversation_id is not None:
        history = await recent_messages(database_url, request.conversation_id)
        if history:
            request = request.model_copy(update={"history": history})
    context = await asyncio.to_thread(select_context, database_url, request)
    return request, context


async def record_reply(request: ChatRequest, database_url: str, asked_at: datetime, content: str) -> ChatResponse:
    reply = ChatResponse(
        conversation_id=request.conversation_id or uuid4(),
        message=AssistantMessage(
            id=uuid4(),
            content=content,
            created_at=datetime.now(UTC),
        ),
    )
    await save_exchange(database_url, request.message, asked_at, reply)
    return reply


async def create_reply(request: ChatRequest, client: AsyncGroq, model: str, database_url: str) -> ChatResponse:
    asked_at = datetime.now(UTC)
    request, context = await prepare_request(request, database_url)
    content = await generate_reply(client, model, request, context)
    return await record_reply(request, database_url, asked_at, content)


async def stream_reply(request: ChatRequest, client: AsyncGroq, model: str, database_url: str):
    asked_at = datetime.now(UTC)
    request, context = await prepare_request(request, database_url)
    parts = []
    async with aclosing(stream_text(client, model, request, context)) as tokens:
        async for text in tokens:
            parts.append(text)
            yield "delta", {"text": text}
    content = "".join(parts)
    if not content.strip():
        raise GroqReplyError(502, "Asistan boş yanıt verdi. Yeniden deneyin.")
    reply = await record_reply(request, database_url, asked_at, content)
    yield "done", reply.model_dump(mode="json")
