import unittest
from uuid import uuid4

from pydantic import ValidationError

from app.schemas.chat import ChatRequest, ChatResponse


class ChatSchemaTests(unittest.TestCase):
    def test_new_and_continued_conversation(self):
        request = ChatRequest(message="  Merhaba!  ")
        self.assertEqual(request.message, "Merhaba!")
        self.assertIsNone(request.conversation_id)
        conversation_id = uuid4()
        request = ChatRequest(message="ş" * 2000, conversation_id=str(conversation_id))
        self.assertEqual(request.conversation_id, conversation_id)

    def test_invalid_requests(self):
        for payload in ({}, {"message": ""}, {"message": " \n "}, {"message": "ş" * 2001},
                        {"message": "Merhaba", "conversation_id": "abc"},
                        {"message": "Merhaba", "role": "assistant"}):
            with self.subTest(payload=payload), self.assertRaises(ValidationError):
                ChatRequest.model_validate(payload)

    def test_response_contract(self):
        message = dict(id=uuid4(), content="Merhaba!", created_at="2026-11-21T12:30:00Z")
        response = ChatResponse(conversation_id=uuid4(), message=message)
        self.assertEqual(response.model_dump(mode="json")["message"]["role"], "assistant")
        for change in ({"content": " "}, {"role": "user"}, {"created_at": "2026-11-21T12:30:00"}):
            with self.subTest(change=change), self.assertRaises(ValidationError):
                ChatResponse(conversation_id=response.conversation_id, message=message | change)
