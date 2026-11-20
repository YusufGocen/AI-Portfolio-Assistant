import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { ChatPage } from '../src/pages/ChatPage'

afterEach(cleanup)

it('puts a suggested question into the editable composer using the keyboard', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const questions = screen.getByRole('list')
  expect(within(questions).getAllByRole('button')).toHaveLength(4)
  const projects = within(questions).getByRole('button', { name: /hangi yazılım projelerini/i })
  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mesajınız' })

  projects.focus()
  await user.keyboard('{Enter}')

  expect(input.value).toBe('Hangi yazılım projelerini geliştirdi?')
  expect(document.activeElement).toBe(input)
  expect(projects.getAttribute('aria-pressed')).toBe('true')
})

it('ignores blank drafts, shows sent messages in order and resets the conversation', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mesajınız' })
  const send = screen.getByRole<HTMLButtonElement>('button', { name: 'Gönder' })
  await user.type(input, '   ')
  expect(send.disabled).toBe(true)
  expect(screen.queryByRole('log')).toBeNull()

  await user.clear(input)
  await user.type(input, '  İlk soru  ')
  await user.click(send)
  expect(input.value).toBe('')
  await user.type(input, 'İkinci soru')
  await user.click(send)

  const list = screen.getByRole('log')
  expect(within(list).getAllByRole('listitem').map((item) => item.querySelector('p')?.textContent))
    .toEqual(['İlk soru', 'İkinci soru'])

  await user.type(input, 'Kalan taslak')
  await user.click(screen.getByRole('button', { name: 'Yeni sohbet' }))
  expect(input.value).toBe('')
  expect(document.activeElement).toBe(input)
  expect(screen.queryByRole('log')).toBeNull()
  expect(screen.getByRole('heading', { name: 'Yusuf Göçen’i tanıyın' })).toBeTruthy()
})
