from typing import Annotated, Literal
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StringConstraints


class HistoryMessage(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    contact_form: bool = False
    language: Literal["tr", "en"] | None = None
    conversation_id: UUID | None = None
    history: list[HistoryMessage] = Field(default_factory=list, max_length=6)


class AssistantMessage(BaseModel):
    id: UUID
    role: Literal["assistant"] = "assistant"
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    created_at: AwareDatetime


class ChatResponse(BaseModel):
    conversation_id: UUID
    message: AssistantMessage
