import asyncio
import smtplib
import ssl
from email.message import EmailMessage
from typing import Annotated

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, StringConstraints

from app.core.config import Settings

router = APIRouter(tags=["contact"])
RECIPIENT = "yusufgocenn0@gmail.com"


class Note(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    contact: Annotated[str, StringConstraints(strip_whitespace=True, max_length=200, pattern=r"^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$")]
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


def deliver(settings: Settings, note: Note) -> None:
    mail = EmailMessage()
    mail["From"] = settings.smtp_user
    mail["Reply-To"] = note.contact
    mail["To"] = RECIPIENT
    mail["Subject"] = "Portföy üzerinden yeni mesaj"
    mail.set_content(f"Ad: {note.name}\nİletişim: {note.contact}\n\n{note.message}")
    with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=10,
                          context=ssl.create_default_context()) as smtp:
        smtp.login(settings.smtp_user, settings.smtp_password.get_secret_value())
        smtp.send_message(mail)


@router.post("/notes", status_code=204)
async def leave_note(note: Note, request: Request) -> Response:
    settings = request.app.state.note_settings
    if not settings.smtp_user or not settings.smtp_password:
        raise HTTPException(503, "mail_unconfigured")
    ip = request.client.host if request.client else "unknown"
    wait = await asyncio.to_thread(request.app.state.note_limiter.admit, ip, "mailbox")
    if wait:
        raise HTTPException(429, "rate_limited", headers={"Retry-After": str(wait)})
    try:
        await asyncio.to_thread(deliver, settings, note)
    except (OSError, smtplib.SMTPException) as exc:
        raise HTTPException(502, "mail_unavailable") from exc
    return Response(status_code=204)
