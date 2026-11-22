from datetime import datetime
from uuid import uuid4

from psycopg import AsyncConnection

from app.schemas.chat import ChatResponse


async def save_exchange(url: str, question: str, asked_at: datetime, reply: ChatResponse) -> None:
    conversation = reply.conversation_id
    answer = reply.message
    async with await AsyncConnection.connect(url, connect_timeout=3) as connection:
        await connection.execute(
            "INSERT INTO conversations (id, created_at) VALUES (%s, %s) ON CONFLICT (id) DO NOTHING",
            (conversation, asked_at),
        )
        # Serialize position allocation for simultaneous replies in this conversation.
        await connection.execute("SELECT id FROM conversations WHERE id = %s FOR UPDATE", (conversation,))
        cursor = await connection.execute(
            "SELECT COALESCE(MAX(position) + 1, 0) FROM messages WHERE conversation_id = %s",
            (conversation,),
        )
        position, = await cursor.fetchone()
        await connection.execute(
            """INSERT INTO messages (id, conversation_id, position, role, content, created_at)
               VALUES (%s, %s, %s, 'user', %s, %s), (%s, %s, %s, 'assistant', %s, %s)""",
            (uuid4(), conversation, position, question, asked_at,
             answer.id, conversation, position + 1, answer.content, answer.created_at),
        )
