import asyncio
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, MagicMock, patch

from pydantic import SecretStr

import httpx
from fastapi import FastAPI
from groq import APIConnectionError, APITimeoutError, RateLimitError

from app.api.v1.router import router
from app.core.rate_limit import ChatRateLimiter


class ChatErrorTests(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.enterContext(patch("app.services.chat_service.select_context", return_value="Selected portfolio record"))
        app = FastAPI()
        app.include_router(router)
        app.state.chat_limiter = ChatRateLimiter(30, 10)
        self.app = app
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

    async def test_chat_and_stream_share_limits_before_provider_call(self):
        self.app.state.chat_limiter = ChatRateLimiter(2, 1)
        headers = {"x-chat-session": "00000000-0000-4000-8000-000000000001"}
        self.create.side_effect = APIConnectionError(request=httpx.Request("POST", "https://example.invalid"))
        await self.http.post("/api/v1/chat", json={"message": "Hello"}, headers=headers)
        response = await self.http.post("/api/v1/chat/stream", json={"message": "Hello"}, headers=headers)
        self.assertEqual(response.status_code, 429)
        self.assertEqual(int(response.headers["retry-after"]), response.json()["detail"]["retry_after"])
        await self.http.post("/api/v1/chat", json={"message": "Hello"})
        response = await self.http.post("/api/v1/chat", json={"message": "Hello"},
                                        headers={"x-chat-session": "00000000-0000-4000-8000-000000000002"})
        self.assertEqual(response.status_code, 429)
        self.assertEqual(self.create.await_count, 2)

    def test_window_expires(self):
        limiter = ChatRateLimiter(2, 1)
        with patch("app.core.rate_limit.monotonic", side_effect=[100, 110, 160]):
            self.assertEqual(limiter.admit("localhost", "visitor"), 0)
            self.assertEqual(limiter.admit("localhost", "visitor"), 50)
            self.assertEqual(limiter.admit("localhost", "visitor"), 0)
