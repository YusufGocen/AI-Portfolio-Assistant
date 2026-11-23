import logging
import re

from app.repositories.knowledge import nearest
from app.schemas.chat import ChatRequest
from app.services.embedding_service import MODEL_KEY, embed
from app.services.knowledge_service import portfolio_context

logger = logging.getLogger(__name__)

# A section overview needs every record, even when only three rank highly.
OVERVIEWS = {
    "experience.md": r"hangi şirketlerde|nerelerde çalış|iş deneyim|deneyimler|iş tecrübeleri|work history|work experience|where (?:has|did) .+ work|each company|all .*(?:jobs|internships)",
    "projects.md": r"projeler(i|ini|inden)?\b|(?:what|which|all|his|his software|software) projects\b",
    "skills.md": r"hangi teknolojileri kullanıyor|teknik becerileri|what technologies does yusuf use|technical skills",
    "contact.md": r"git\s*hub|linkedin|e-?posta|e-?mail|iletişime geç|nasıl ulaş|how (?:can|do) i (?:reach|contact)",
    "profile.md": r"kariyer hedef|career goals|career direction|kimdir|tell me about yusuf|who is yusuf|eğitim geçmişi|educational background",
}

FOLLOW_UP = re.compile(
    r"\b(orad\w*|orada|peki|bunda|bunu|bunun|buna|bu projede|bu şirkette|bir örnek|"
    r"daha fazla|detaylandır\w*|there|that|this|it|those|which one|tell me more|what else|elaborate)\b", re.I
)


def select_context(database_url: str, request: ChatRequest) -> str:
    question = re.sub(r"\bgithbu", "github", request.message, flags=re.I)
    query = question
    if request.history and FOLLOW_UP.search(question):
        previous = "\n".join(turn.content[:300] for turn in request.history[-2:])
        query = f"{question}\n{previous}"
    sources = [source for source, pattern in OVERVIEWS.items() if re.search(pattern, question, re.I)]
    try:
        vector = embed([query])[0]
    except (OSError, RuntimeError, ValueError):
        logger.warning("Local embedding model unavailable; using approved portfolio context")
        return portfolio_context()
    hits = nearest(database_url, MODEL_KEY, vector, include_sources=sources)
    if not hits:
        logger.warning("No indexed portfolio records for the current model")
        return portfolio_context()
    if sources:
        # Present complete sections in editorial order, followed by other semantic matches.
        section_hits = sorted((h for h in hits if h.source in sources), key=lambda h: (sources.index(h.source), h.position))
        hits = section_hits + [h for h in hits if h.source not in sources]
    return "\n\n".join(f"# {hit.heading}\n{hit.content}" for hit in hits)
