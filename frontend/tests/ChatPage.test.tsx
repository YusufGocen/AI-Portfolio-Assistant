import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { ChatPage } from '../src/pages/ChatPage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('sends a suggested question directly and shows the demo reply', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const questions = screen.getByRole('list', { name: 'Önerilen sorular' })
  expect(within(questions).getAllByRole('button')).toHaveLength(8)
  within(questions).getByRole('button', { name: 'Projeler' }).focus()
  await user.keyboard('{Enter}')

  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mesajınız' })
  expect(input.value).toBe('')
  expect(screen.getByRole('log').textContent).toContain('Hangi yazılım projelerini geliştirdi?')
  expect(screen.getByRole('status').textContent).toContain('Asistan yanıt hazırlıyor')
  expect(await screen.findByText(/Bu bir örnek asistan yanıtı/)).toBeTruthy()
})

it('ignores blank drafts and cancels an in-flight reply when a new chat starts', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mesajınız' })
  const send = screen.getByRole<HTMLButtonElement>('button', { name: 'Gönder' })
  await user.type(input, '   ')
  expect(send.disabled).toBe(true)

  await user.type(input, 'İlk soru  ')
  await user.click(send)
  expect(screen.getByRole('log').textContent).toContain('İlk soru')
  expect(input.value).toBe('')

  await user.click(screen.getByRole('button', { name: 'Yeni sohbet' }))
  expect(document.activeElement).toBe(input)
  expect(screen.queryByRole('log')).toBeNull()
  expect(screen.getByRole('heading', { name: 'Yusuf AI Assistant' })).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Eğitim' }))
  await screen.findByText(/Bu bir örnek asistan yanıtı/)
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

it('retries after a connection error without duplicating the question', async () => {
  const network = vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false)
  const user = userEvent.setup()
  render(<ChatPage />)

  await user.click(screen.getByRole('button', { name: 'Projeler' }))
  expect((await screen.findByRole('alert')).textContent).toContain('Çevrimdışısınız')

  network.mockReturnValue(true)
  await user.click(screen.getByRole('button', { name: 'Yeniden dene' }))
  expect(await screen.findByText(/Bu bir örnek asistan yanıtı/)).toBeTruthy()
  expect(screen.getAllByText('Hangi yazılım projelerini geliştirdi?')).toHaveLength(1)
})
