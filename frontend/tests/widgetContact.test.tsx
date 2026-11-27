import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useChat } from '../src/features/chat/hooks/useChat'

afterEach(() => vi.unstubAllGlobals())

test('explicit widget contact request keeps its form on the completed reply', async () => {
  const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(
    'event: done\ndata: ' + JSON.stringify({
      conversation_id: '8f295e21-b4ca-44de-9459-50c3de458166',
      message: { id: 'reply', role: 'assistant', content: 'Formu doldurabilirsin.', created_at: new Date().toISOString() },
    }) + '\n\n',
  )))
  vi.stubGlobal('fetch', fetchMock)
  const { result } = renderHook(() => useChat('tr'))
  act(() => result.current.sendMessage('Yusuf’a mesaj bırakmak istiyorum.', true))
  await waitFor(() => expect(result.current.messages).toHaveLength(2))
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).contact_form).toBe(true)
  expect(result.current.messages[1].contactForm).toBe(true)
  act(() => result.current.resetChat())
  expect(result.current.messages).toHaveLength(0)
})
