from fastapi import FastAPI

from .api.v1.health import router as health_router

app = FastAPI(title="AI Portfolio Assistant")
app.include_router(health_router, prefix="/api/v1")
