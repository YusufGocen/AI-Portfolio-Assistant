from functools import lru_cache

from app.core.config import BACKEND_ROOT


@lru_cache(maxsize=1)
def portfolio_context() -> str:
    directory = BACKEND_ROOT / "knowledge"
    sections = ("profile", "experience", "skills", "projects", "contact")
    return "\n\n".join((directory / f"{name}.md").read_text(encoding="utf-8").strip() for name in sections)
