from types import SimpleNamespace
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, MagicMock, patch

from app.schemas.chat import ChatRequest
from app.services.chat_service import stream_reply
from app.services.groq_service import GroqReplyError


class StreamTests(IsolatedAsyncioTestCase):
    def setUp(self):
        self.enterContext(patch("app.services.chat_service.select_context", return_value="Deneyim"))
        self.save = self.enterContext(patch("app.services.chat_service.save_exchange", new_callable=AsyncMock))
        self.provider = MagicMock()
        self.provider.__aenter__.return_value = self.provider
        client = MagicMock()
        client.chat.completions.create = AsyncMock(return_value=self.provider)
        self.events = stream_reply(ChatRequest(message="Merhaba"), client, "test", "test-db")

    def chunks(self, finish):
        choice = SimpleNamespace(delta=SimpleNamespace(content="İlk parça"), finish_reason=finish)
        self.provider.__aiter__.return_value = [SimpleNamespace(choices=[choice])]

    async def test_close_after_first_delta_closes_provider_without_saving(self):
        self.chunks(None)
        self.assertEqual(await anext(self.events), ("delta", {"text": "İlk parça"}))
        await self.events.aclose()
        self.provider.__aexit__.assert_awaited_once()
        self.save.assert_not_awaited()

    async def test_unfinished_provider_reply_is_not_saved(self):
        self.chunks("length")
        await anext(self.events)
        with self.assertRaises(GroqReplyError):
            await anext(self.events)
        self.save.assert_not_awaited()

    async def test_done_follows_save(self):
        self.chunks("stop")
        await anext(self.events)
        self.save.assert_not_awaited()
        event, reply = await anext(self.events)
        self.save.assert_awaited_once()
        self.assertEqual(event, "done")
        self.assertEqual(reply["message"]["content"], "İlk parça")
        await self.events.aclose()
