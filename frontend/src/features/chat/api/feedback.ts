export async function saveFeedback(conversationId: string, messageId: string, helpful: boolean | null) {
  const response = await fetch(`/api/v1/messages/${messageId}/feedback`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversation_id: conversationId, helpful }),
  })
  if (!response.ok) throw new Error('feedback')
}
