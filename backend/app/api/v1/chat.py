import asyncio
import json
from uuid import UUID
from contextlib import aclosing

from fastapi.responses import StreamingResponse
from psycopg import Error as DatabaseError
from fastapi import APIRouter, HTTPException, Request

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import create_reply, stream_reply

from app.services.groq_service import GroqReplyError

router = APIRouter(tags=["chat"])


async def chat_settings(request: Request):
    client = request.app.state.groq_client
    if client is None:
        raise HTTPException(503, "Sohbet servisi yapılandırılmadı.")
    url = request.app.state.database_url
    if not url:
        raise HTTPException(503, "Sohbet kaydı yapılandırılmadı.")
    ip = request.client.host if request.client else "unknown"
    try:
        session = str(UUID(request.headers.get("x-chat-session", "")))
    except ValueError:
        session = f"ip:{ip}"
    wait = await asyncio.to_thread(request.app.state.chat_limiter.admit, ip, session)
    if wait:
        raise HTTPException(429, detail={"code": "chat_rate_limit", "retry_after": wait},
                            headers={"Retry-After": str(wait)})
    return client, request.app.state.groq_model, url.get_secret_value()


@router.post("/chat", summary="Portfolyo asistanına mesaj gönder")
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    """Portfolyo sorusunu modele gönderir. Sonraki istekte aynı conversation_id kullanılabilir."""
    try:
        return await create_reply(payload, *(await chat_settings(request)))
    except DatabaseError as exc:
        raise HTTPException(503, "Sohbet kaydedilemedi. Yeniden deneyin.") from exc
    except GroqReplyError as exc:
        raise HTTPException(exc.status_code, str(exc)) from exc


def event_frame(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@router.post("/chat/stream", summary="Portfolyo yanıtını canlı izle",
             responses={200: {"content": {"text/event-stream": {}}}}, response_class=StreamingResponse)
async def chat_stream(payload: ChatRequest, request: Request) -> StreamingResponse:
    settings = await chat_settings(request)

    async def events():
        try:
            async with aclosing(stream_reply(payload, *settings)) as replies:
                async for event, data in replies:
                    yield event_frame(event, data)
        except GroqReplyError as exc:
            yield event_frame("error", {"status": exc.status_code, "detail": str(exc)})
        except DatabaseError:
            yield event_frame("error", {"status": 503, "detail": "Sohbet kaydına ulaşılamadı. Yeniden deneyin."})

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
