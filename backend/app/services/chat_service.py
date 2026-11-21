from datetime import UTC, datetime
from uuid import uuid4

from app.schemas.chat import AssistantMessage, ChatRequest, ChatResponse


def create_reply(request: ChatRequest) -> ChatResponse:
    return ChatResponse(
        conversation_id=request.conversation_id or uuid4(),
        message=AssistantMessage(
            id=uuid4(),
            content="Mesajını aldım. Bu, portfolyo asistanının örnek yanıtıdır.",
            created_at=datetime.now(UTC),
        ),
    )
