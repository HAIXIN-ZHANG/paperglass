import '../dist/styles.css'
import { createRef, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { Button } from '../src/index.ts'

let root: Root
beforeEach(() => {
  root = createRoot(document.body.appendChild(document.createElement('div')))
})
afterEach(async () => {
  await emulate()
  root.unmount()
  document.body.replaceChildren()
})

const show = (children: ReactNode) => { flushSync(() => { root.render(children) }) }
const button = (name: string) => page.getByRole('button', { name }).element() as HTMLButtonElement
const emulate = (features: Record<string, string> = {}) =>
  cdp().send('Emulation.setEmulatedMedia', { features: Object.entries(features).map(([name, value]) => ({ name, value })) })

test('Enter and Space press it', async () => {
  const press = vi.fn()
  show(<Button onClick={press}>Save</Button>)
  await userEvent.tab()
  expect(document.activeElement).toBe(button('Save'))
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  expect(press).toHaveBeenCalledTimes(2)
})

test('a disabled button is passed over and cannot be pressed', async () => {
  const press = vi.fn()
  show(<><Button disabled onClick={press}>Save</Button><Button variant="plain">Cancel</Button></>)
  await userEvent.tab()
  expect(document.activeElement).toBe(button('Cancel'))
  await userEvent.click(button('Save'), { force: true })
  expect(press).not.toHaveBeenCalled()
})

test('it sends a form only when asked to', async () => {
  const send = vi.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
  show(<form onSubmit={send}><Button>Check</Button><Button type="submit">Send</Button></form>)
  await userEvent.click(button('Check'))
  expect(send).not.toHaveBeenCalled()
  await userEvent.click(button('Send'))
  expect(send).toHaveBeenCalledOnce()
})

test('it takes a ref, native props and a class, and the class of the app wins', () => {
  const ref = createRef<HTMLButtonElement>()
  show(<><style>{'.mine { border-radius: 3px }'}</style><Button ref={ref} className="mine" aria-expanded="false" name="more">More</Button></>)
  expect(ref.current).toBe(button('More'))
  expect(ref.current?.name).toBe('more')
  expect(ref.current?.getAttribute('aria-expanded')).toBe('false')
  expect(getComputedStyle(button('More')).borderRadius).toBe('3px')
})

test('the keyboard shows a ring, 2 px wide and 2 px away', async () => {
  show(<><Button>Save</Button><Button>Next</Button></>)
  await userEvent.click(button('Save'))
  expect(getComputedStyle(button('Save')).outlineStyle).toBe('none')
  await userEvent.tab()
  const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(button('Next'))
  expect([outlineStyle, outlineWidth, outlineOffset]).toEqual(['solid', '2px', '2px'])
})

test.each([['no-preference', '0.98'], ['reduce', 'none']])('pressed with prefers-reduced-motion: %s', async (preference, scale) => {
  await emulate({ 'prefers-reduced-motion': preference })
  show(<Button>Save</Button>)
  button('Save').focus()
  await userEvent.keyboard('{ >}')
  expect(button('Save').matches(':active')).toBe(true)
  await expect.poll(() => getComputedStyle(button('Save')).scale).toBe(scale)
  await userEvent.keyboard('{/ }')
})

test('it keeps an edge when the system replaces the colours', async () => {
  await emulate({ 'forced-colors': 'active' })
  show(<><Button>Save</Button><Button variant="plain">Cancel</Button><Button disabled>Off</Button></>)
  for (const name of ['Save', 'Cancel', 'Off']) expect(getComputedStyle(button(name)).borderTopStyle, name).toBe('solid')
  expect(getComputedStyle(button('Off')).color).not.toBe(getComputedStyle(button('Save')).color)
})
