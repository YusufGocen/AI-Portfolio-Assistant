from psycopg import Error as DatabaseError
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
    url = request.app.state.database_url
    if not url:
        raise HTTPException(503, "Sohbet kaydı yapılandırılmadı.")
    try:
        return await create_reply(payload, client, request.app.state.groq_model, url.get_secret_value())
    except DatabaseError as exc:
        raise HTTPException(503, "Sohbet kaydedilemedi. Yeniden deneyin.") from exc
    except GroqReplyError as exc:
        raise HTTPException(exc.status_code, str(exc)) from exc
