from pgvector.sqlalchemy import VECTOR
from sqlalchemy import Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.chat import Base


class KnowledgeRecord(Base):
    __tablename__ = "knowledge_records"

    source: Mapped[str] = mapped_column(Text, primary_key=True)
    position: Mapped[int] = mapped_column(primary_key=True)
    heading: Mapped[str] = mapped_column(Text)
    content: Mapped[str] = mapped_column(Text)
    embedding_model: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list[float]] = mapped_column(VECTOR())
