from types import SimpleNamespace
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, MagicMock, patch
from uuid import uuid4

from app.schemas.chat import ChatRequest, HistoryMessage
from app.services.chat_service import create_reply
from app.services.groq_service import GroqReplyError


class ModelReplyTests(IsolatedAsyncioTestCase):
    def setUp(self):
        self.enterContext(patch("app.services.chat_service.select_context", return_value="Selected portfolio record"))
        self.read = self.enterContext(patch("app.services.chat_service.recent_messages", new_callable=AsyncMock))
        self.save = self.enterContext(patch("app.services.chat_service.save_exchange", new_callable=AsyncMock))

    async def test_returns_provider_text_and_preserves_conversation(self):
        client = MagicMock()
        choice = SimpleNamespace(message=SimpleNamespace(content=" Model yanıtı "))
        call = AsyncMock(return_value=SimpleNamespace(choices=[choice]))
        client.chat.completions.create = call
        history = [{"role": "user", "content": "Modelin ne?"}, {"role": "assistant", "content": "configured-model"}]
        self.read.return_value = [HistoryMessage(**turn) for turn in history]
        request = ChatRequest(message="Tam ismin?", conversation_id=uuid4(), history=[{"role":"user", "content":"stale"}])
        result = await create_reply(request, client, "configured-model", "test-db")
        self.read.assert_awaited_once_with("test-db", request.conversation_id)
        self.save.assert_awaited_once_with("test-db", request.message, self.save.await_args.args[2], result)
        self.assertEqual(result.message.content, "Model yanıtı")
        self.assertEqual(result.conversation_id, request.conversation_id)
        self.assertEqual(call.await_args.kwargs["model"], "configured-model")
        messages = call.await_args.kwargs["messages"]
        self.assertIn("Selected portfolio record", messages[0]["content"])
        self.assertIn("configured-model", messages[0]["content"])
        self.assertEqual(messages[-3:], history + [{"role": "user", "content": "Tam ismin?"}])

    async def test_empty_choices_cannot_become_an_assistant_message(self):
        client = MagicMock()
        client.chat.completions.create = AsyncMock(return_value=SimpleNamespace(choices=[]))
        with self.assertRaises(GroqReplyError):
            await create_reply(ChatRequest(message="Merhaba"), client, "configured-model", "test-db")
        self.save.assert_not_awaited()
