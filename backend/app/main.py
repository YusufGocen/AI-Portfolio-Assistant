from contextlib import AsyncExitStack, asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .api.v1.router import router as api_router
from .core.rate_limit import ChatRateLimiter, DatabaseRateLimiter
import os
from .core.config import Settings

from .services.groq_service import create_groq_client

settings = Settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with AsyncExitStack() as stack:
        app.state.note_settings = settings
        app.state.note_limiter = ChatRateLimiter(3, 30, seconds=3600)
        app.state.chat_limiter = ChatRateLimiter(settings.chat_ip_per_minute, settings.chat_session_per_minute)
        if os.environ.get("VERCEL") == "1":
            if not settings.database_url:
                raise RuntimeError("DATABASE_URL required on Vercel")
            url = settings.database_url.get_secret_value()
            app.state.chat_limiter = DatabaseRateLimiter(url, "chat", settings.chat_ip_per_minute, settings.chat_session_per_minute)
            app.state.note_limiter = DatabaseRateLimiter(url, "notes", 3, 30, seconds=3600)
        app.state.database_url = settings.database_url
        key = settings.groq_api_key
        app.state.groq_client = None
        if key and key.get_secret_value().strip():
            app.state.groq_client = await stack.enter_async_context(create_groq_client(settings))
        app.state.groq_model = settings.groq_model
        yield


app = FastAPI(
    lifespan=lifespan,
    title=settings.app_name,
    openapi_url="/openapi.json" if settings.docs_enabled else None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PUT"],
    allow_headers=["Content-Type", "X-Chat-Session"],
    expose_headers=["Retry-After"],
)


@app.exception_handler(RequestValidationError)
async def invalid_request(request: Request, exc: RequestValidationError) -> JSONResponse:
    # Pydantic errors may contain the submitted message, unknown fields or credentials.
    return JSONResponse(status_code=422, content={"detail": "Geçersiz istek. Gönderilen alanları kontrol edin."})


app.include_router(api_router)
