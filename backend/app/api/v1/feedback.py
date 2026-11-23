from uuid import UUID

from fastapi import APIRouter, HTTPException, Request, Response
from psycopg import Error as DatabaseError
from pydantic import BaseModel, StrictBool

from app.repositories.conversations import set_message_feedback

router = APIRouter(tags=["feedback"])


class Feedback(BaseModel):
    conversation_id: UUID
    helpful: StrictBool | None


@router.put("/messages/{message_id}/feedback", status_code=204)
async def update_feedback(message_id: UUID, feedback: Feedback, request: Request) -> Response:
    url = request.app.state.database_url
    if not url:
        raise HTTPException(503, "Sohbet kaydı yapılandırılmadı.")
    try:
        found = await set_message_feedback(url.get_secret_value(), feedback.conversation_id, message_id, feedback.helpful)
    except DatabaseError as exc:
        raise HTTPException(503, "Geri bildirim kaydedilemedi.") from exc
    if not found:
        raise HTTPException(404, "Yanıt bulunamadı.")
    return Response(status_code=204)
