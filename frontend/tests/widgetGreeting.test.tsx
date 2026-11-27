import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useWidgetGreeting } from '../src/features/chat/hooks/useWidgetGreeting'

afterEach(() => vi.useRealTimers())

test('reveals one greeting after the opening delay and keeps it ready across language changes', () => {
  vi.useFakeTimers()
  const { result, rerender } = renderHook(({ language }: { language: 'tr' | 'en' }) => useWidgetGreeting(true, language), {
    initialProps: { language: 'tr' as 'tr' | 'en' },
  })
  expect(result.current.ready).toBe(false)
  act(() => vi.advanceTimersByTime(1199))
  expect(result.current.ready).toBe(false)
  act(() => vi.advanceTimersByTime(1))
  expect(result.current.ready).toBe(true)
  const greetingId = result.current.greeting.id
  rerender({ language: 'en' })
  expect(result.current.ready).toBe(true)
  expect(result.current.greeting.id).toBe(greetingId)
  expect(result.current.greeting.content).toContain('Yusuf’s AI assistant')
})

test('does not start a widget greeting on the standalone page', () => {
  vi.useFakeTimers()
  const { result } = renderHook(() => useWidgetGreeting(false, 'tr'))
  act(() => vi.advanceTimersByTime(2000))
  expect(result.current.ready).toBe(false)
})
