import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AssistantText } from '../src/features/chat/components/AssistantText'

it('renders headings, lists, autolinks and a code fence while streaming', () => {
  const content = '## Deneyim\n- **Frontend:** React\n- https://github.com/YusufGocen\n\n```py\nprint(1)'
  const view = render(<AssistantText content={content} />)
  expect(view.getByRole('heading').textContent).toBe('Deneyim')
  expect(view.getAllByRole('listitem')).toHaveLength(2)
  expect(view.getByRole('link').getAttribute('href')).toBe('https://github.com/YusufGocen')
  expect(view.container.querySelector('pre code')?.textContent).toContain('print(1)')
  view.rerender(<AssistantText content={content + '\n```\n\nSon.'} />)
  expect(view.getByText('Son.')).toBeTruthy()
})
