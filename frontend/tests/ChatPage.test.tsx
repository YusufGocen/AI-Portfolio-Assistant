import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { ChatPage } from '../src/pages/ChatPage'

afterEach(cleanup)

it('shows four portfolio questions and updates the selection by mouse and keyboard', async () => {
  const user = userEvent.setup()
  render(<ChatPage />)

  const questions = screen.getAllByRole('button')
  expect(questions).toHaveLength(4)
  expect(screen.queryByText('Seçilen soru')).toBeNull()

  const projects = screen.getByRole('button', { name: /hangi yazılım projelerini/i })
  const experience = screen.getByRole('button', { name: /yazılım geliştirme deneyimi/i })

  await user.click(projects)
  expect(screen.getByRole('button', { pressed: true })).toBe(projects)

  await user.tab()
  expect(document.activeElement).toBe(experience)
  await user.keyboard('{Enter}')

  expect(screen.getByRole('button', { pressed: true })).toBe(experience)
  const selection = screen.getByText('Seçilen soru').parentElement!
  expect(within(selection).getByText('Yazılım geliştirme deneyimi neler içeriyor?')).toBeTruthy()
})
