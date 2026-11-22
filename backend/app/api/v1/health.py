import asyncio

from fastapi import APIRouter, HTTPException, Request
from psycopg import Error

from app.db.connection import check_connection

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/health/database")
async def database_health(request: Request) -> dict[str, str]:
    url = request.app.state.database_url
    if url:
        try:
            async with asyncio.timeout(5):
                if await check_connection(url.get_secret_value()):
                    return {"status": "ok"}
        except (Error, TimeoutError):
            pass
    raise HTTPException(status_code=503, detail="Database unavailable")
