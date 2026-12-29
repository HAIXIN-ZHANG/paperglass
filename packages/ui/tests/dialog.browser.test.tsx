import { StrictMode, useState, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { expect, test, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import { Button, Checkbox, Dialog, DialogActions, Field, TextField, type DialogProps } from '../src/index.ts'
import { button, emulate, show } from './browser.ts'

const dialogs = () => [...document.querySelectorAll('dialog')]
const focused = () => document.activeElement
const mouse = (type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', x: number, y: number) => {
  // The page of a test lies in a frame, and the mouse counts from the corner of the window.
  const frame = window.frameElement?.getBoundingClientRect()
  const scale = frame ? frame.width / window.innerWidth : 1
  return cdp().send('Input.dispatchMouseEvent', { type, x: (frame?.left ?? 0) + x * scale, y: (frame?.top ?? 0) + y * scale, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 })
}
const middle = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return [left + width / 2, top + height / 2] as const
}
const drag = async (from: readonly [number, number], to: readonly [number, number]) => {
  await mouse('mousePressed', ...from)
  await mouse('mouseMoved', ...to)
  await mouse('mouseReleased', ...to)
}
const corner = [4, 4] as const

/** A page with a button that opens a dialog. */
function Example({ children, onAsk, agree = true, ...props }: Partial<DialogProps> & { onAsk?: (open: boolean) => void; agree?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => { setOpen(true) }}>Open</Button>
      <Dialog title="Delete this draft?" closeLabel="Close" {...props} open={open} onOpenChange={(next) => { onAsk?.(next); if (agree) setOpen(next) }}>
        {children ?? <p>You cannot get it back.</p>}
      </Dialog>
    </>
  )
}
const openIt = async (example: ReactNode) => {
  show(example)
  await userEvent.click(button('Open'))
}

test('the title names it, the focus goes to the cross, and Escape gives the focus back', async () => {
  await openIt(<Example />)
  await expect.element(page.getByRole('dialog', { name: 'Delete this draft?' })).toBeVisible()
  expect(focused()).toBe(button('Close'))
  await userEvent.keyboard('{Escape}')
  expect(dialogs()).toEqual([])
  expect(focused()).toBe(button('Open'))
})

test.each([['alone', false], ['in StrictMode', true]])('the focus starts on autoFocus, or else on the first field, %s', async (_, strict) => {
  const wrap = (children: ReactNode) => (strict ? <StrictMode>{children}</StrictMode> : children)
  await openIt(wrap(<Example><TextField aria-label="Name" /><Button>Delete</Button><Button autoFocus>Keep it</Button></Example>))
  expect(focused()).toBe(button('Keep it'))
  await userEvent.keyboard('{Escape}')
  expect(focused()).toBe(button('Open'))
  show(null)
  await openIt(wrap(<Example><Button>First</Button><input type="hidden" /><TextField disabled aria-label="Off" /><TextField aria-label="Name" /></Example>))
  expect(focused()).toBe(page.getByRole('textbox', { name: 'Name' }).element())
})

test('Tab does not reach the page behind it', async () => {
  await openIt(<Example><Button>Keep it</Button></Example>)
  const seen = new Set<Element | null>()
  for (let i = 0; i < 6; i++) {
    await userEvent.tab()
    seen.add(focused())
  }
  expect(seen).toContain(button('Keep it'))
  expect([...seen].some((element) => element?.textContent === 'Open')).toBe(false)
})

test('a press outside closes it, and one that begins or ends inside does not', async () => {
  const ask = vi.fn()
  await openIt(<Example onAsk={ask} />)
  const words = middle(page.getByText('You cannot get it back.').element())
  await drag(words, corner)
  expect(document.getSelection()?.toString()).not.toBe('')
  await drag(corner, words)
  await drag(words, words)
  expect(ask).not.toHaveBeenCalled()
  await drag(corner, corner)
  expect(ask.mock.calls).toEqual([[false]])
  expect(dialogs()).toEqual([])
})

test('it stays open when the app refuses, however often Escape is pressed', async () => {
  const ask = vi.fn()
  await openIt(<Example onAsk={ask} agree={false}><TextField aria-label="Name" /></Example>)
  for (let i = 0; i < 4; i++) await userEvent.keyboard('{Escape}')
  expect(ask.mock.calls).toEqual([[false], [false], [false], [false]])
  expect(dialogs()[0]?.matches(':modal')).toBe(true)
  // The browser may still close it by itself, for example with the back gesture of a phone.
  dialogs()[0]?.close()
  await vi.waitFor(() => { expect(ask).toHaveBeenCalledTimes(5) })
  expect(dialogs()[0]?.matches(':modal')).toBe(true)
  expect(focused()?.getAttribute('aria-label')).toBe('Name')
})

test('Escape that something inside has used, and the cancel of a file input, do not close it', async () => {
  const ask = vi.fn()
  await openIt(<Example onAsk={ask}><input aria-label="Search" onKeyDown={(event) => { event.preventDefault() }} /><input type="file" /></Example>)
  await userEvent.keyboard('{Escape}')
  document.querySelector('input[type=file]')?.dispatchEvent(new Event('cancel', { bubbles: true }))
  expect(ask).not.toHaveBeenCalled()
})

test('Escape closes the upper of two, and the page is still until both are gone', async () => {
  show(<Example><Example title="Really?" /></Example>)
  const still = () => getComputedStyle(document.body).overflow
  const before = still()
  await userEvent.click(button('Open'))
  await userEvent.click(page.elementLocator(dialogs()[0] as Element).getByRole('button', { name: 'Open' }))
  expect(dialogs().length).toBe(2)
  await userEvent.keyboard('{Escape}')
  expect(dialogs().length).toBe(1)
  expect(focused()?.textContent).toBe('Open')
  expect(dialogs()[0]?.contains(focused())).toBe(true)
  expect(still()).toBe('hidden')
  await userEvent.keyboard('{Escape}')
  expect([dialogs().length, still()]).toEqual([0, before])
})

test('taken off the page while open, it gives back the page and the focus', async () => {
  const opener = document.body.appendChild(document.createElement('button'))
  opener.focus()
  const before = document.body.style.overflow
  const window = <Dialog open onOpenChange={() => undefined} title="Sign in" closeLabel="Close"><Dialog open onOpenChange={() => undefined} title="Upper" closeLabel="Close">Text</Dialog></Dialog>
  show(window)
  expect(document.body.style.overflow).toBe('hidden')
  show(null)
  expect(document.body.style.overflow).toBe(before)
  expect(focused()).toBe(opener)

  // The same for two side by side, of which the lower one goes first.
  show(<><Dialog open onOpenChange={() => undefined} title="Edit" closeLabel="Close">Text</Dialog><Dialog open onOpenChange={() => undefined} title="Discard?" closeLabel="Close">Text</Dialog></>)
  show(null)
  expect(focused()).toBe(opener)

  // Without the opener the focus has no place to go back to, and the app can give it one.
  show(window)
  opener.remove()
  show(<h1 tabIndex={-1}>Drafts</h1>)
  expect(focused()).toBe(document.body)
  document.querySelector('h1')?.focus()
  expect(focused()?.textContent).toBe('Drafts')
})

test('what was typed is gone when it opens again', async () => {
  await openIt(<Example><TextField aria-label="Name" /></Example>)
  await userEvent.keyboard('Jo{Escape}')
  await userEvent.click(button('Open'))
  expect((focused() as HTMLInputElement).value).toBe('')
})

test('rendered open on a server, it opens when React takes over', () => {
  const app = <Dialog open onOpenChange={() => undefined} title="Sign in" closeLabel="Close"><TextField aria-label="Name" /><Button autoFocus>Later</Button></Dialog>
  const place = document.body.appendChild(document.createElement('div'))
  place.innerHTML = renderToString(app)
  expect(place.querySelector('dialog')?.open).toBe(false)
  expect(place.textContent).toContain('Sign in')
  const error = vi.spyOn(console, 'error')
  let root: ReturnType<typeof hydrateRoot> | undefined
  flushSync(() => { root = hydrateRoot(place, app) })
  expect(place.querySelector('dialog')?.matches(':modal')).toBe(true)
  expect(focused()).toBe(button('Later'))
  expect(error).not.toHaveBeenCalled()
  flushSync(() => root?.unmount())
})

test('long content scrolls inside, and the title and the cross stay', async () => {
  await openIt(
    <Example>
      {Array.from({ length: 40 }, (_, i) => <p key={i}>A line of the terms.</p>)}
      <Field label="Name"><TextField /></Field>
      <Checkbox>I accept</Checkbox>
      <DialogActions><Button>Send</Button></DialogActions>
    </Example>,
  )
  const panel = dialogs()[0]?.firstElementChild as HTMLElement
  expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
  expect(panel.scrollTop).toBeGreaterThan(0)
  const { top, bottom } = panel.getBoundingClientRect()
  const cross = button('Close').getBoundingClientRect()
  expect(top).toBeGreaterThanOrEqual(0)
  expect(bottom).toBeLessThanOrEqual(window.innerHeight)
  expect([cross.top - top, cross.bottom < bottom]).toEqual([24, true])
  // The cross itself is 12 px wide and ends where the content ends, so 12 of the 36 px lie past it.
  expect(cross.right - (panel.querySelector('p') as Element).getBoundingClientRect().right).toBe(12)
})

test('the page behind does not move sideways, also with a scroll bar of its own', async () => {
  show(<><style>{'html::-webkit-scrollbar { width: 15px }'}</style><Example /><div style={{ height: 3000 }} /></>)
  const width = () => document.body.getBoundingClientRect().width
  const before = width()
  expect(window.innerWidth - document.documentElement.clientWidth).toBe(15)
  await userEvent.click(button('Open'))
  expect(width()).toBe(before)
  await userEvent.keyboard('{Escape}')
  expect([width(), document.documentElement.style.cssText]).toEqual([before, ''])
})

test('it moves for 320 ms, and not at all with reduced motion', async () => {
  const moving = () => (dialogs()[0]?.getAnimations() ?? []).map((animation) => animation.effect?.getTiming().duration)
  await openIt(<Example />)
  expect(moving()).toEqual([320, 320])
  await userEvent.keyboard('{Escape}')
  await emulate({ 'prefers-reduced-motion': 'reduce' })
  await userEvent.click(button('Open'))
  expect(moving()).toEqual([])
})
