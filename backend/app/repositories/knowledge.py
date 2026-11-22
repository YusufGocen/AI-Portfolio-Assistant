from collections import Counter
from dataclasses import dataclass

import psycopg

from app.services.knowledge_service import KnowledgeChunk


@dataclass(frozen=True)
class SearchHit:
    source: str
    position: int
    heading: str
    content: str
    similarity: float


def replace_index(url: str, model: str, chunks: tuple[KnowledgeChunk, ...], vectors: list[list[float]]) -> None:
    if not chunks:
        raise ValueError("Cannot index an empty portfolio")
    positions = Counter()
    with psycopg.connect(url) as connection, connection.cursor() as cursor:
        cursor.execute("LOCK TABLE knowledge_records IN SHARE ROW EXCLUSIVE MODE")
        cursor.execute("DELETE FROM knowledge_records")
        for chunk, vector in zip(chunks, vectors, strict=True):
            cursor.execute(
                """INSERT INTO knowledge_records (source, position, heading, content, embedding_model, embedding)
                   VALUES (%s, %s, %s, %s, %s, %s::vector)""",
                (chunk.source, positions[chunk.source], chunk.heading, chunk.text, model, str(vector)),
            )
            positions[chunk.source] += 1


def nearest(url: str, model: str, vector: list[float], limit: int = 3,
            *, include_sources: list[str] | None = None) -> list[SearchHit]:
    with psycopg.connect(url) as connection:
        rows = connection.execute(
            """WITH ranked AS (
                   SELECT source, position, heading, content, 1 - (embedding <=> %s::vector) AS similarity
                   FROM knowledge_records WHERE embedding_model = %s
               ), top_hits AS (
                   SELECT * FROM ranked ORDER BY similarity DESC, source, position LIMIT %s
               )
               SELECT * FROM (
                   SELECT * FROM top_hits
                   UNION ALL
                   SELECT r.* FROM ranked r WHERE source = ANY(%s::text[])
                   AND NOT EXISTS (SELECT 1 FROM top_hits t WHERE (t.source,t.position)=(r.source,r.position))
               ) selected ORDER BY similarity DESC, source, position""",
            (str(vector), model, limit, include_sources or []),
        ).fetchall()
    return [SearchHit(*row) for row in rows]
