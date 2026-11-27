import logging
import re

from app.repositories.knowledge import nearest
from app.schemas.chat import ChatRequest
from app.services.embedding_service import MODEL_KEY, embed
from app.services.knowledge_service import portfolio_context

logger = logging.getLogger(__name__)

# A section overview needs every record, even when only three rank highly.
OVERVIEWS = {
    "experience.md": r"\bstaj\w*|\binternships?\b|hangi şirketlerde|nerelerde çalış|iş deneyim|deneyimler|iş tecrübeleri|work history|work experience|where (?:has|did) .+ work|each company|all .*(?:jobs|internships)",
    "projects.md": r"projeler(i|ini|inden)?\b|(?:what|which|all|his|his software|software) projects\b",
    "skills.md": r"hangi teknolojileri kullanıyor|teknik becerileri|what technologies does yusuf use|technical skills",
    "contact.md": r"git\s*hub|linkedin|e-?posta|e-?mail|iletişim\w*|irtibat\w*|ulaş\w*|contact\w*|reach\w*|how (?:can|do) i (?:reach|contact)",
    "profile.md": r"\b(?:okul\w*|mezun\w*|lisans\w*|öğrenci\w*|eğitim\w*|üniversite\w*|graduat\w*|degree|student|education)\b|kariyer hedef|career goals|career direction|kimdir|tell me about yusuf|who is yusuf|eğitim geçmişi|educational background",
}

def select_context(database_url: str, request: ChatRequest) -> str:
    question = re.sub(r"\bgithbu", "github", request.message, flags=re.I)
    social = re.fullmatch(
        r"(?:merhaba|selam|selamlar|hey|hi|hello|günaydın|iyi (?:günler|akşamlar)|"
        r"teşekkür(?:ler| ederim)?|sağ ?ol|thanks|thank you|nasılsın|how are you)[!?.\s]*",
        question.strip(), re.I,
    )
    if social:
        return ""
    queries = [question]
    if request.history:
        previous = "\n".join(turn.content[:300] for turn in request.history[-2:])
        queries.append(f"{question}\n{previous}")
    sources = [source for source, pattern in OVERVIEWS.items() if re.search(pattern, question, re.I)]
    hiring = re.search(r"işe al|işe uygun|neden.*(?:seç|tercih)|hire|hiring|good fit|bring to.*team", question, re.I)
    if hiring:
        sources = list(dict.fromkeys([*sources, "profile.md", "skills.md"]))
    try:
        vectors = embed(queries)
    except (OSError, RuntimeError, ValueError):
        logger.warning("Local embedding model unavailable; using approved portfolio context")
        return portfolio_context()
    hits = nearest(database_url, MODEL_KEY, vectors[0], include_sources=sources)
    if len(vectors) > 1:
        related = nearest(database_url, MODEL_KEY, vectors[1], limit=2)
        keys = {(h.source, h.position) for h in hits}
        hits.extend(h for h in related if (h.source, h.position) not in keys)
    if not hits:
        logger.warning("No indexed portfolio records for the current model")
        return portfolio_context()
    flo_requested = re.search(r"\bflo\b", question, re.I) or any(
        turn.role == "user" and re.search(r"\bflo\b", turn.content, re.I)
        for turn in request.history[-2:]
    )
    if not flo_requested:
        hits = [hit for hit in hits if not re.search(r"\bFLO Group\b", hit.content, re.I)]
    if hiring:
        hits = [hit for hit in hits if hit.source in sources]
    if sources:
        # Present complete sections in editorial order, followed by other semantic matches.
        section_hits = sorted((h for h in hits if h.source in sources), key=lambda h: (sources.index(h.source), h.position))
        hits = section_hits + [h for h in hits if h.source not in sources]
    return "\n\n".join(f"# {hit.heading}\n{hit.content}" for hit in hits)
