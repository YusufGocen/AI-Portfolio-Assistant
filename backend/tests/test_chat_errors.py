import asyncio
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, MagicMock, patch

from pydantic import SecretStr

import httpx
from fastapi import FastAPI
from groq import APIConnectionError, APITimeoutError, RateLimitError

from app.api.v1.router import router


class ChatErrorTests(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.enterContext(patch("app.services.chat_service.select_context", return_value="Selected portfolio record"))
        app = FastAPI()
        app.include_router(router)
        app.state.database_url = SecretStr("test-db")
        app.state.groq_model = "test-model"
        app.state.groq_client = MagicMock()
        self.create = AsyncMock()
        app.state.groq_client.chat.completions.create = self.create
        self.http = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")
        self.addAsyncCleanup(self.http.aclose)

    async def test_provider_errors_are_mapped_without_exposing_provider_details(self):
        request = httpx.Request("POST", "https://example.invalid")
        quota = RateLimitError("internal detail", response=httpx.Response(429, request=request), body=None)
        for error, status in ((quota, 429), (APIConnectionError(request=request), 503),
                              (APITimeoutError(request=request), 504)):
            with self.subTest(status=status):
                self.create.side_effect = error
                response = await self.http.post("/api/v1/chat", json={"message": "Merhaba"})
                self.assertEqual(response.status_code, status)
                self.assertNotIn("internal detail", response.text)
                self.assertTrue(response.json()["detail"])

    async def test_deadline_cancels_a_stalled_call(self):
        cancelled = asyncio.Event()

        async def stall(**kwargs):
            try:
                await asyncio.Event().wait()
            finally:
                cancelled.set()

        self.create.side_effect = stall
        with patch("app.services.groq_service.REPLY_TIMEOUT_SECONDS", 0.02):
            response = await self.http.post("/api/v1/chat", json={"message": "Merhaba"})
        self.assertEqual(response.status_code, 504)
        self.assertTrue(cancelled.is_set())
        self.create.assert_awaited_once()
