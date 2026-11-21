from datetime import UTC, datetime
from uuid import uuid4

from groq import AsyncGroq

from app.services.groq_service import generate_reply
from app.schemas.chat import AssistantMessage, ChatRequest, ChatResponse


async def create_reply(request: ChatRequest, client: AsyncGroq, model: str) -> ChatResponse:
    return ChatResponse(
        conversation_id=request.conversation_id or uuid4(),
        message=AssistantMessage(
            id=uuid4(),
            content=await generate_reply(client, model, request.message),
            created_at=datetime.now(UTC),
        ),
    )
