import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AssistantText } from '../src/features/chat/components/AssistantText'

it('displays marked headings and labels as plain text and preserves links', () => {
  const { container, getByRole } = render(
    <AssistantText content={'**1. Gerçek proje deneyimi**\n- **Frontend:** React\n**https://github.com/YusufGocen**'} />,
  )
  expect(container.textContent).toBe('1. Gerçek proje deneyimi\n- Frontend: React\nhttps://github.com/YusufGocen')
  expect(getByRole('link').getAttribute('href')).toBe('https://github.com/YusufGocen')
})
