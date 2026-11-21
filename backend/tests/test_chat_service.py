from types import SimpleNamespace
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

from app.schemas.chat import ChatRequest
from app.services.chat_service import create_reply
from app.services.groq_service import GroqReplyError


class ModelReplyTests(IsolatedAsyncioTestCase):
    async def test_returns_provider_text_and_preserves_conversation(self):
        client = MagicMock()
        choice = SimpleNamespace(message=SimpleNamespace(content=" Model yanıtı "))
        call = AsyncMock(return_value=SimpleNamespace(choices=[choice]))
        client.chat.completions.create = call
        request = ChatRequest(message="Merhaba", conversation_id=uuid4())
        result = await create_reply(request, client, "configured-model")
        self.assertEqual(result.message.content, "Model yanıtı")
        self.assertEqual(result.conversation_id, request.conversation_id)
        self.assertEqual(call.await_args.kwargs["model"], "configured-model")
        self.assertEqual(call.await_args.kwargs["messages"][-1], {"role": "user", "content": "Merhaba"})

    async def test_empty_choices_cannot_become_an_assistant_message(self):
        client = MagicMock()
        client.chat.completions.create = AsyncMock(return_value=SimpleNamespace(choices=[]))
        with self.assertRaises(GroqReplyError):
            await create_reply(ChatRequest(message="Merhaba"), client, "configured-model")
