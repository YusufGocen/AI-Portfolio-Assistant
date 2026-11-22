import re
from dataclasses import dataclass
from functools import lru_cache

from app.core.config import BACKEND_ROOT


@dataclass(frozen=True)
class KnowledgeChunk:
    source: str
    heading: str
    text: str


@lru_cache(maxsize=1)
def knowledge_chunks() -> tuple[KnowledgeChunk, ...]:
    directory = BACKEND_ROOT / "knowledge"
    chunks = []
    for section in ("profile", "experience", "skills", "projects", "contact"):
        path = directory / f"{section}.md"
        document = path.read_text(encoding="utf-8").strip()
        headings = list(re.finditer(r"^#{1,3} (.+)$", document, re.MULTILINE))
        for index, heading in enumerate(headings):
            end = headings[index + 1].start() if index + 1 < len(headings) else len(document)
            body = document[heading.end():end].strip()
            if not body:
                continue
            # Keep each project's description and repository links together.
            entries = [body] if section == "projects" else re.split(r"\n(?=- )|\n\s*\n", body)
            for entry in entries:
                chunks.append(KnowledgeChunk(path.name, heading[1], entry.strip()))
    return tuple(chunks)


@lru_cache(maxsize=1)
def portfolio_context() -> str:
    blocks = []
    previous = None
    for chunk in knowledge_chunks():
        section = (chunk.source, chunk.heading)
        if section != previous:
            blocks.append(f"# {chunk.heading}")
            previous = section
        blocks.append(chunk.text)
    return "\n\n".join(blocks)
