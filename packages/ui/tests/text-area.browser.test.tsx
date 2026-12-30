import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { TextArea } from '../src/index.ts'
import { show } from './browser.ts'

const area = (name: string) => page.getByRole('textbox', { name }).element() as HTMLTextAreaElement

test('it is a native text area, and Enter begins a new line', async () => {
  const ref = createRef<HTMLTextAreaElement>()
  const change = vi.fn()
  show(<TextArea ref={ref} aria-label="Message" name="message" className="mine" onChange={change} />)
  await userEvent.tab()
  await userEvent.keyboard('a{Enter}b')
  expect(ref.current).toBe(area('Message'))
  expect([ref.current?.name, ref.current?.value, ref.current?.classList.contains('mine')]).toEqual(['message', 'a\nb', true])
  expect(change).toHaveBeenCalledTimes(3)
})

test('it is as wide as its place, three lines high, and only its height can be pulled', () => {
  show(<div style={{ width: 300 }}><TextArea aria-label="Message" /><TextArea aria-label="Long" rows={6} /></div>)
  const { width, height } = area('Message').getBoundingClientRect()
  // Three lines of 24 px, 8 above and below, and the edge.
  expect([width, height]).toEqual([300, 90])
  expect(area('Long').getBoundingClientRect().height).toBe(90 + 3 * 24)
  expect(getComputedStyle(area('Message')).resize).toBe('vertical')
})
