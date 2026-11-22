import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from '../src/App'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('reveals the name and opens the chat after the intro', () => {
  vi.useFakeTimers()
  render(<App />)
  const banner = screen.getByRole('status').querySelector('.chat-brand__banner')
  const initial = banner?.textContent
  act(() => vi.advanceTimersByTime(1100))
  expect(banner?.textContent).not.toBe(initial)
  act(() => vi.advanceTimersByTime(1399))
  expect(screen.getByRole('status')).toBeTruthy()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.getByRole('textbox')).toBeTruthy()
})

it('opens the chat immediately with reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  render(<App />)
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.getByRole('textbox')).toBeTruthy()
})
