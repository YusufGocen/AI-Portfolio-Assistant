from fastapi import APIRouter, HTTPException, Request

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import create_reply

from app.services.groq_service import GroqReplyError

router = APIRouter(tags=["chat"])


@router.post("/chat", summary="Portfolyo asistanına mesaj gönder")
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    """Portfolyo sorusunu modele gönderir. Sonraki istekte aynı conversation_id kullanılabilir."""
    client = request.app.state.groq_client
    if client is None:
        raise HTTPException(503, "Sohbet servisi yapılandırılmadı.")
    try:
        return await create_reply(payload, client, request.app.state.groq_model)
    except GroqReplyError as exc:
        raise HTTPException(502, "Asistandan yanıt alınamadı.") from exc
