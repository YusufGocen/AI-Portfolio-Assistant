import asyncio
from datetime import UTC, datetime
from uuid import uuid4

from groq import AsyncGroq

from app.repositories.conversations import recent_messages, save_exchange
from app.services.retrieval_service import select_context
from app.services.groq_service import generate_reply
from app.schemas.chat import AssistantMessage, ChatRequest, ChatResponse


async def create_reply(request: ChatRequest, client: AsyncGroq, model: str, database_url: str) -> ChatResponse:
    asked_at = datetime.now(UTC)
    if request.conversation_id is not None:
        history = await recent_messages(database_url, request.conversation_id)
        if history:
            request = request.model_copy(update={"history": history})
    context = await asyncio.to_thread(select_context, database_url, request)
    reply = ChatResponse(
        conversation_id=request.conversation_id or uuid4(),
        message=AssistantMessage(
            id=uuid4(),
            content=await generate_reply(client, model, request, context),
            created_at=datetime.now(UTC),
        ),
    )
    await save_exchange(database_url, request.message, asked_at, reply)
    return reply
