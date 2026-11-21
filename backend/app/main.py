from fastapi import FastAPI

from .api.v1.router import router as api_router
from .core.config import Settings

settings = Settings()
app = FastAPI(
    title=settings.app_name,
    openapi_url="/openapi.json" if settings.docs_enabled else None,
)
app.include_router(api_router)
