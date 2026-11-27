import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { AssistantWidget } from '../src/features/widget/AssistantWidget'

afterEach(cleanup)

test('opens on demand and retains the same frame after closing and reopening', () => {
  render(<AssistantWidget />)
  expect(screen.queryByTitle('Yusuf’un AI Asistanı')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Asistana sor' }))
  const frame = screen.getByTitle('Yusuf’un AI Asistanı')
  expect(screen.getByRole('dialog')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Sohbeti kapat' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Asistana sor' }))
  expect(screen.getByTitle('Yusuf’un AI Asistanı')).toBe(frame)
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Asistana sor' }))
})
