from fastapi import FastAPI

from .api.v1.router import router as api_router

app = FastAPI(title="AI Portfolio Assistant")
app.include_router(api_router)
