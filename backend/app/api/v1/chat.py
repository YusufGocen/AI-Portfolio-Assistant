from fastapi import APIRouter

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import create_reply

router = APIRouter(tags=["chat"])


@router.post("/chat", summary="Portfolyo asistanına mesaj gönder")
async def chat(request: ChatRequest) -> ChatResponse:
    """Örnek yanıt döndürür. Sonraki istekte aynı conversation_id kullanılabilir."""
    return create_reply(request)
