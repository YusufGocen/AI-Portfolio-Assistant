from fastapi import APIRouter

from .chat import router as chat_router
from .feedback import router as feedback_router
from .notes import router as notes_router
from .health import router as health_router

router = APIRouter(prefix="/api/v1")
router.include_router(health_router)
router.include_router(chat_router)
router.include_router(notes_router)
router.include_router(feedback_router)
