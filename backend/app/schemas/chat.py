from typing import Annotated, Literal
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, StringConstraints


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    conversation_id: UUID | None = None


class AssistantMessage(BaseModel):
    id: UUID
    role: Literal["assistant"] = "assistant"
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    created_at: AwareDatetime


class ChatResponse(BaseModel):
    conversation_id: UUID
    message: AssistantMessage
