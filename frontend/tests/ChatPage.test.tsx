import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { ChatPage } from '../src/pages/ChatPage'

function assistantResponse() {
  return new Response('event: done\ndata: ' + JSON.stringify({
    conversation_id: '8f295e21-b4ca-44de-9459-50c3de458166',
    message: { id: crypto.randomUUID(), role: 'assistant', content: 'API yanıtı', created_at: '2026-11-21T12:00:00Z' },
  }) + '\n\n')
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('sends a suggested question directly and shows the API reply', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const post = vi.fn().mockResolvedValue(assistantResponse())
  vi.stubGlobal('fetch', post)
  const questions = screen.getByRole('list', { name: 'Önerilen sorular' })
  expect(within(questions).getAllByRole('button')).toHaveLength(8)
  within(questions).getByRole('button', { name: 'Projeler' }).focus()
  await user.keyboard('{Enter}')

  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mesajınız' })
  expect(input.value).toBe('')
  expect(screen.getByRole('log').textContent).toContain('Hangi yazılım projelerini geliştirdi?')
  expect(post).toHaveBeenCalledTimes(1)
  expect(post).toHaveBeenCalledWith('/api/v1/chat/stream', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ message: 'Hangi yazılım projelerini geliştirdi?', language: 'tr' }),
  }))
  expect(await screen.findByText('API yanıtı')).toBeTruthy()
})

it('ignores blank drafts and cancels an in-flight reply when a new chat starts', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mesajınız' })
  const send = screen.getByRole<HTMLButtonElement>('button', { name: 'Gönder' })
  await user.type(input, '   ')
  expect(send.disabled).toBe(true)

  const post = vi.fn().mockImplementationOnce(() => new Promise(() => {})).mockResolvedValue(assistantResponse())
  vi.stubGlobal('fetch', post)
  await user.type(input, 'İlk soru  ')
  await user.click(send)
  expect(screen.getByRole('log').textContent).toContain('İlk soru')
  expect(input.value).toBe('')
  expect(post).toHaveBeenCalledTimes(1)
  expect(post.mock.calls[0][1].body).toBe(JSON.stringify({ message: 'İlk soru', language: 'tr' }))
  expect(screen.getByRole('status').textContent).toContain('Asistan yanıt hazırlıyor')

  await user.click(screen.getByRole('button', { name: 'Yeni sohbet' }))
  expect(document.activeElement).toBe(input)
  expect(screen.queryByRole('log')).toBeNull()
  expect(screen.getByRole('heading', { name: 'Yusuf AI Assistant' })).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Eğitim' }))
  await screen.findByText('API yanıtı')
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

it('retries after a connection error without duplicating the question', async () => {
  const post = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValue(assistantResponse())
  vi.stubGlobal('fetch', post)
  const user = userEvent.setup()
  render(<ChatPage />)

  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  expect((await screen.findByRole('alert')).textContent).toContain('Bağlantınızı kontrol')

  await user.click(screen.getByRole('button', { name: 'Yeniden dene' }))
  expect(await screen.findByText('API yanıtı')).toBeTruthy()
  expect(post.mock.calls[1][1].body).toBe(post.mock.calls[0][1].body)
  expect(screen.getAllByText('Hangi yazılım projelerini geliştirdi?')).toHaveLength(1)
})

it('reuses the server conversation ID until the user starts a new chat', async () => {
  const post = vi.fn().mockImplementation(async () => assistantResponse())
  vi.stubGlobal('fetch', post)
  const user = userEvent.setup()
  render(<ChatPage />)

  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  await screen.findByText('API yanıtı')
  await user.type(screen.getByRole('textbox'), 'Bir örnek?')
  await user.click(screen.getByRole('button', { name: 'Gönder' }))
  expect(JSON.parse(post.mock.calls[1][1].body)).toEqual({
    message: 'Bir örnek?', language: 'tr', conversation_id: '8f295e21-b4ca-44de-9459-50c3de458166',
  })
  await user.click(screen.getByRole('button', { name: 'Yeni sohbet' }))
  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  expect(JSON.parse(post.mock.calls[2][1].body)).toEqual({ message: 'Hangi yazılım projelerini geliştirdi?', language: 'tr' })
})

it('keeps an oversized draft editable before submitting', async () => {
  const post = vi.fn().mockResolvedValue(assistantResponse())
  vi.stubGlobal('fetch', post)
  const user = userEvent.setup()
  render(<ChatPage />)
  const input = screen.getByRole('textbox')
  await user.click(input)
  await user.paste('ş'.repeat(2001))
  const send = screen.getByRole<HTMLButtonElement>('button', { name: 'Gönder' })
  expect(send.disabled).toBe(true)
  expect(screen.getByRole('alert').textContent).toContain('2000')
  await user.keyboard('{Backspace}')
  await user.click(send)
  await screen.findByText('API yanıtı')
  expect(post).toHaveBeenCalledTimes(1)
})

it('recovers from an unavailable backend without changing the conversation', async () => {
  const post = vi.fn().mockResolvedValueOnce(assistantResponse())
    .mockResolvedValueOnce(new Response(null, { status: 502 }))
    .mockResolvedValueOnce(assistantResponse())
  vi.stubGlobal('fetch', post)
  const user = userEvent.setup()
  render(<ChatPage />)
  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  await screen.findByText('API yanıtı')
  await user.type(screen.getByRole('textbox'), 'Devam')
  await user.click(screen.getByRole('button', { name: 'Gönder' }))
  expect((await screen.findByRole('alert')).textContent).toContain('Asistana ulaşılamadı')
  await user.click(screen.getByRole('button', { name: 'Yeniden dene' }))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getAllByText('API yanıtı')).toHaveLength(2)
  expect(screen.getAllByText('Devam')).toHaveLength(1)
  expect(post.mock.calls[2][1].body).toBe(post.mock.calls[1][1].body)
})

it('sends a multiline draft once with Enter and inserts a newline with Shift+Enter', async () => {
  const post = vi.fn().mockResolvedValue(assistantResponse())
  vi.stubGlobal('fetch', post)
  const user = userEvent.setup()
  render(<ChatPage />)
  await user.click(screen.getByRole('textbox'))
  await user.keyboard('{Enter}Merhaba{Shift>}{Enter}{/Shift}Projelerin neler?')
  expect(post).not.toHaveBeenCalled()
  await user.keyboard('{Enter}')
  await screen.findByText('API yanıtı')
  expect(post).toHaveBeenCalledTimes(1)
  expect(JSON.parse(post.mock.calls[0][1].body).message).toBe('Merhaba\nProjelerin neler?')
})

it.each([
  [429, 'Asistanın kullanım sınırına ulaşıldı. Daha sonra yeniden deneyin.'],
  [503, 'Model servisine bağlanılamadı. Yeniden deneyin.'],
  [504, 'Yanıt zamanında gelmedi. Yeniden deneyin.'],
] as const)('shows the API error for %i and retries the same question once', async (status, detail) => {
  const post = vi.fn().mockResolvedValueOnce(Response.json({ detail }, { status }))
    .mockResolvedValueOnce(assistantResponse())
  vi.stubGlobal('fetch', post)
  const user = userEvent.setup()
  render(<ChatPage />)
  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  expect((await screen.findByRole('alert')).textContent).toBe(detail)
  await user.click(screen.getByRole('button', { name: 'Yeniden dene' }))
  await screen.findByText('API yanıtı')
  expect(post).toHaveBeenCalledTimes(2)
  expect(screen.getAllByText('Hangi yazılım projelerini geliştirdi?')).toHaveLength(1)
})

it('sends English quick questions while English is selected', async () => {
  const user = userEvent.setup()
  const post = vi.fn().mockResolvedValue(assistantResponse())
  vi.stubGlobal('fetch', post)
  render(<ChatPage />)
  await user.selectOptions(screen.getByRole('combobox'), 'en')
  expect(screen.getByPlaceholderText('Ask something about Yusuf...')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'About' }))
  expect(JSON.parse(post.mock.calls[0][1].body)).toEqual({ message: 'Tell me about Yusuf.', language: 'en' })
  await user.selectOptions(screen.getByRole('combobox'), 'tr')
  expect(screen.getByText('Tell me about Yusuf.')).toBeTruthy()
  expect(screen.getByPlaceholderText('Yusuf hakkında bir şey sor ...')).toBeTruthy()
  localStorage.clear()
})

it.each(['en', 'auto'])('starts in Turkish when reopened after selecting %s', async (choice) => {
  localStorage.setItem('chat-language-preference', choice)
  localStorage.setItem('chat-language', 'en')
  const user = userEvent.setup()
  const view = render(<ChatPage />)
  expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe('tr')
  await user.selectOptions(screen.getByRole('combobox'), choice)
  expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe(choice)
  view.unmount()
  render(<ChatPage />)
  expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe('tr')
  expect(document.documentElement.lang).toBe('tr')
  localStorage.clear()
})

it('shows partial text before completion and removes it if the stream breaks', async () => {
  let stream!: ReadableStreamDefaultController<Uint8Array>
  const body = new ReadableStream<Uint8Array>({ start(controller) { stream = controller } })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(body)).mockResolvedValueOnce(assistantResponse()))
  const user = userEvent.setup()
  render(<ChatPage />)
  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  const frame = new TextEncoder().encode('event: delta\r\ndata: {"text":"Şimdilik"}\r\n\r\n')
  for (const byte of frame) stream.enqueue(Uint8Array.of(byte))
  await screen.findByText('Şimdilik')
  stream.close()
  expect((await screen.findByRole('alert')).textContent).toContain('Yanıt kesildi')
  expect(screen.queryByText('Şimdilik')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Yeniden dene' }))
  await screen.findByText('API yanıtı')
  expect(screen.getAllByText('Hangi yazılım projelerini geliştirdi?')).toHaveLength(1)
})

it('copies the completed reply and updates or removes its vote', async () => {
  const user = userEvent.setup()
  const post = vi.fn().mockResolvedValueOnce(assistantResponse())
    .mockImplementation(async () => new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', post)
  render(<ChatPage />)
  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  await user.click(await screen.findByRole('button', { name: 'Yanıtı kopyala' }))
  expect(await navigator.clipboard.readText()).toBe('API yanıtı')
  await screen.findByText('Kopyalandı')
  for (const [label, value] of [['Beğendim', true], ['Beğenmedim', false], ['Beğenmedim', null]] as const) {
    const button = screen.getByRole('button', { name: label })
    await user.click(button)
    expect(JSON.parse(post.mock.lastCall![1].body).helpful).toBe(value)
    expect(button.getAttribute('aria-pressed')).toBe(String(value !== null))
  }
})

it('shows the local chat limit wait time', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(
    { detail: { code: 'chat_rate_limit', retry_after: 24 } }, { status: 429 },
  )))
  const user = userEvent.setup()
  render(<ChatPage />)
  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  expect((await screen.findByRole('alert')).textContent).toContain('24 saniye')
})
