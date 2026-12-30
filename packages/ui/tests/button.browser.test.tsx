import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button } from '../src/index.ts'
import { button, emulate, press, show } from './browser.ts'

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

test.each([['no-preference', '0.98'], ['reduce', 'none']] as const)('pressed with prefers-reduced-motion: %s', async (preference, scale) => {
  await emulate({ reducedMotion: preference })
  show(<Button>Save</Button>)
  button('Save').focus()
  await userEvent.keyboard('{ >}')
  expect(button('Save').matches(':active')).toBe(true)
  await expect.poll(() => getComputedStyle(button('Save')).scale).toBe(scale)
  await userEvent.keyboard('{/ }')
})

test('it keeps an edge when the system replaces the colours', async () => {
  await emulate({ forcedColors: 'active' })
  show(<><Button>Save</Button><Button variant="plain">Cancel</Button><Button disabled>Off</Button></>)
  for (const name of ['Save', 'Cancel', 'Off']) expect(getComputedStyle(button(name)).borderTopStyle, name).toBe('solid')
  expect(getComputedStyle(button('Off')).color).not.toBe(getComputedStyle(button('Save')).color)
  show(<Button loading>Save</Button>)
  // Safari knows the setting and does not replace the ground, so this asks for the colour of the system.
  const system = document.createElement('i')
  system.style.color = 'ButtonFace'
  document.body.append(system)
  const face = getComputedStyle(system).color
  system.remove()
  expect(getComputedStyle(button('Save')).webkitTextFillColor).toBe(face)
})

test('while loading it keeps the focus, its name and its width, and a press does nothing', async () => {
  const click = vi.fn()
  const send = vi.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
  const save = (loading: boolean) => { show(<form onSubmit={send}><Button type="submit" loading={loading} onClick={click}>Save</Button></form>) }
  save(false)
  const { width } = button('Save').getBoundingClientRect()
  await userEvent.tab()
  save(true)
  expect(document.activeElement).toBe(button('Save'))
  expect(button('Save').getAttribute('aria-disabled')).toBe('true')
  expect(button('Save').getBoundingClientRect().width).toBe(width)
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  await userEvent.click(button('Save'), { force: true })
  expect([click.mock.calls.length, send.mock.calls.length]).toEqual([0, 0])
  save(false)
  await press(button('Save'))
  expect([click.mock.calls.length, send.mock.calls.length]).toEqual([1, 1])
})

test.each([['no-preference', 1], ['reduce', 0]] as const)('the ring goes round, and stands still with less motion: %s', async (preference, moving) => {
  await emulate({ reducedMotion: preference })
  show(<Button loading>Save</Button>)
  expect(getComputedStyle(button('Save'), '::after').width).toBe('18px')
  expect(button('Save').getAnimations({ subtree: true }).length).toBe(moving)
})

test('`aria-disabled` looks disabled and can be reached', async () => {
  show(<><Button aria-disabled="true">Save</Button><Button disabled>Off</Button></>)
  await userEvent.tab()
  expect(document.activeElement).toBe(button('Save'))
  const look = (name: string) => { const { color, backgroundColor, boxShadow } = getComputedStyle(button(name)); return [color, backgroundColor, boxShadow] }
  expect(look('Save')).toEqual(look('Off'))
})
