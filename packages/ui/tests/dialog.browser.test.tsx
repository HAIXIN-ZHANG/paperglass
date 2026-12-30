import { StrictMode, useState, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { expect, test, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { Button, Checkbox, Dialog, DialogActions, Field, TextField, type DialogProps } from '../src/index.ts'
import { atRest, button, emulate, press, show } from './browser.ts'

const dialogs = () => [...document.querySelectorAll('dialog')]
const focused = () => document.activeElement
const mouse = (action: 'press' | 'move' | 'release', x: number, y: number) => {
  // The page of a test lies in a frame, and the mouse counts from the corner of the window.
  const frame = window.frameElement?.getBoundingClientRect()
  const scale = frame ? frame.width / window.innerWidth : 1
  return commands.mouse(action, (frame?.left ?? 0) + x * scale, (frame?.top ?? 0) + y * scale)
}
const middle = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return [left + width / 2, top + height / 2] as const
}
const drag = async (from: readonly [number, number], to: readonly [number, number]) => {
  await mouse('press', ...from)
  await mouse('move', ...to)
  await mouse('release', ...to)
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
  await press(button('Open'))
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
  await atRest()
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

/** A form that is being sent: the button that had the focus is off, or gone. */
function Sending({ gone }: { gone?: boolean }) {
  const [sending, setSending] = useState(false)
  return <><TextField aria-label="Name" />{!(sending && gone) && <Button autoFocus disabled={sending} onClick={() => { setSending(true) }}>Send</Button>}</>
}

test.each([
  ['a press outside', <Button key="keep" autoFocus>Keep it</Button>, () => drag(corner, corner), 1],
  ['the button with the focus was disabled', <Sending key="off" />, () => press(button('Send')), 0],
  ['the button with the focus was removed', <Sending key="gone" gone />, () => press(button('Send')), 0],
].flatMap(([name, children, before, asked]) => [false, true].map((strict) => [name, strict, children, before, asked] as [string, boolean, ReactNode, () => Promise<void>, number])))('refused after %s, Escape never lets the focus out (StrictMode: %s)', async (_, strict, children, before, asked) => {
  const ask = vi.fn()
  const example = <Example onAsk={ask} agree={false}>{children}</Example>
  await openIt(strict ? <StrictMode>{example}</StrictMode> : example)
  const native = dialogs()[0] as HTMLDialogElement
  const left: unknown[] = []
  const byBrowser = vi.fn()
  const watch = (event: FocusEvent) => { if (!native.contains(event.target as Node)) left.push(event.target) }
  document.addEventListener('focusin', watch)
  // The browser takes a refusal only so often, and then closes. So it must not get to handle the key at all.
  for (const type of ['cancel', 'close']) native.addEventListener(type, () => { byBrowser(type) })
  try {
    await before()
    // The browser moves the focus away from a button that is off a moment later.
    if (!asked) await vi.waitFor(() => { expect(focused()).toBe(document.body) })
    for (let i = 0; i < 4; i++) await userEvent.keyboard('{Escape}')
    // The browser tells of a close a moment later.
    await new Promise((done) => { setTimeout(done, 50) })
    await userEvent.tab()
    expect(left).toEqual([])
    expect(byBrowser).not.toHaveBeenCalled()
    expect(ask).toHaveBeenCalledTimes(asked + 4)
  } finally {
    document.removeEventListener('focusin', watch)
  }
})

test('with the focus nowhere, Escape asks the upper dialog only, and the one below keeps its turn', async () => {
  const [lower, upper] = [vi.fn(), vi.fn()]
  const Two = () => {
    const [open, setOpen] = useState(true)
    return (
      <>
        <Dialog open onOpenChange={lower} title="Edit" closeLabel="Close">Text</Dialog>
        <Dialog open={open} onOpenChange={(next) => { upper(next); setOpen(next) }} title="Discard?" closeLabel="Close">Text</Dialog>
      </>
    )
  }
  show(<Two />)
  const drop = () => { (focused() as HTMLElement).blur(); expect(focused()).toBe(document.body) }
  drop()
  await userEvent.keyboard('{Escape}')
  expect([upper.mock.calls.length, lower.mock.calls.length, dialogs().length]).toEqual([1, 0, 1])
  drop()
  await userEvent.keyboard('{Escape}')
  expect([upper.mock.calls.length, lower.mock.calls.length]).toEqual([1, 1])
})

/** Everything that gets the focus outside of these dialogs while `run` runs. */
const leaks = async (inside: Element[], run: () => Promise<void>) => {
  const left: unknown[] = []
  const watch = ({ target }: FocusEvent) => { if (!inside.some((dialog) => dialog.contains(target as Node))) left.push(target) }
  document.addEventListener('focusin', watch)
  try {
    await run()
    // The browser tells of a close a moment later.
    await new Promise((done) => { setTimeout(done, 50) })
  } finally {
    document.removeEventListener('focusin', watch)
  }
  return left
}
const native = () => document.querySelector('#native') as HTMLDialogElement
/** From where Escape is pressed. */
const from = {
  'a control': (dialog: HTMLDialogElement) => { dialog.querySelector('input')?.focus() },
  'the dialog itself': (dialog: HTMLDialogElement) => { dialog.tabIndex = -1; dialog.focus() },
  'the body': () => { (focused() as HTMLElement).blur() },
}
const starts = Object.keys(from) as (keyof typeof from)[]
const each = <T,>(items: readonly T[]) => items.flatMap((item) => starts.flatMap((start) => [false, true].map((strict) => [item, start, strict] as const)))

// The order in the page says nothing about which one is on top, so the native one stands in three places.
test.each(each(['before', 'after', 'inside'] as const))('a native dialog of the app over it, written %s it, gets its own Escape, from %s (StrictMode: %s)', async (place, start, strict) => {
  const ask = vi.fn()
  const events: string[] = []
  const tell = (event: { type: string; target: unknown; currentTarget: unknown }) => { if (event.target === event.currentTarget) events.push(event.type) }
  const upper = <dialog id="native" key="native" onCancel={tell} onClose={tell}><input aria-label="Code" /></dialog>
  const all = (
    <>
      <Button>Behind</Button>
      {place === 'before' && upper}
      <Dialog open onOpenChange={ask} title="Edit" closeLabel="Close"><TextField aria-label="Name" />{place === 'inside' && upper}</Dialog>
      {place === 'after' && upper}
    </>
  )
  show(strict ? <StrictMode>{all}</StrictMode> : all)
  const lower = page.getByRole('dialog', { name: 'Edit' }).element() as HTMLDialogElement
  native().showModal()
  from[start](native())
  expect(await leaks([lower, native()], async () => { await userEvent.keyboard('{Escape}') })).toEqual([])
  expect([ask.mock.calls.length, events, native().open, lower.matches(':modal')]).toEqual([0, ['cancel', 'close'], false, true])

  // Now it is the upper one again, and the app refuses.
  from[start](lower)
  expect(await leaks([lower], async () => { for (let i = 0; i < 4; i++) await userEvent.keyboard('{Escape}') })).toEqual([])
  expect([ask.mock.calls.length, lower.matches(':modal')]).toEqual([4, true])
})

test.each(each(['native, beside it', 'native, around it', 'Paperglass, beside it', 'Paperglass, around it'] as const))('over another dialog (%s) only the upper one is asked, from %s (StrictMode: %s)', async (below, start, strict) => {
  const [lowerAsk, ask] = [vi.fn(), vi.fn()]
  const around = below.endsWith('around it')
  const App = ({ open }: { open: boolean }) => {
    const upper = <Dialog open={open} onOpenChange={ask} title="Discard?" closeLabel="Close"><TextField aria-label="Reason" /></Dialog>
    const content = <><input aria-label="Name" />{around && upper}</>
    return (
      <>
        {!around && upper}
        {below.startsWith('native')
          ? <dialog id="native" onCancel={lowerAsk}>{content}</dialog>
          : <Dialog id="native" open onOpenChange={lowerAsk} title="Edit" closeLabel="Close">{content}</Dialog>}
      </>
    )
  }
  const render = (open: boolean) => { show(strict ? <StrictMode><App open={open} /></StrictMode> : <App open={open} />) }
  render(false)
  const lower = native()
  if (!lower.open) lower.showModal()
  render(true)
  const upper = page.getByRole('dialog', { name: 'Discard?' }).element() as HTMLDialogElement
  from[start](upper)
  expect(await leaks([upper], async () => { for (let i = 0; i < 4; i++) await userEvent.keyboard('{Escape}') })).toEqual([])
  expect([ask.mock.calls.length, lowerAsk.mock.calls.length, upper.matches(':modal'), lower.matches(':modal')]).toEqual([4, 0, true, true])

  render(false)
  from[start](lower)
  await userEvent.keyboard('{Escape}')
  expect([ask.mock.calls.length, lowerAsk.mock.calls.length]).toEqual([4, 1])
})

/** Where the app is on the page. */
const places = {
  'the page': () => document.body.appendChild(document.createElement('div')),
  'an open shadow root': () => document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'open' }),
  'a closed shadow root': () => document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'closed' }),
}
const inPlaces = (Object.keys(places) as (keyof typeof places)[]).flatMap((place) => ([undefined, 'none'] as const).map((pointerEvents) => [place, pointerEvents] as const))
/** Presses Escape with the focus nowhere, and says for each time whether the page is told that the key was used. */
const escapeFromBody = async (times: number) => {
  const used: boolean[] = []
  const shortcut = (event: KeyboardEvent) => { used.push(event.defaultPrevented) }
  document.addEventListener('keydown', shortcut)
  for (let i = 0; i < times; i++) {
    let inner = focused()
    while (inner?.shadowRoot?.activeElement) inner = inner.shadowRoot.activeElement
    ;(inner as HTMLElement).blur()
    expect(focused()).toBe(document.body)
    await userEvent.keyboard('{Escape}')
  }
  document.removeEventListener('keydown', shortcut)
  return used
}

test.each(inPlaces)('in %s, with pointer-events %s, only the upper of two uses Escape when nothing has the focus', async (place, pointerEvents) => {
  const [lower, upper] = [vi.fn(), vi.fn()]
  const where = places[place]()
  const root = createRoot(where)
  const render = (open: boolean) => {
    flushSync(() => {
      root.render(
        <StrictMode>
          <Dialog open onOpenChange={lower} title="Edit" closeLabel="Close">Text</Dialog>
          <Dialog open={open} onOpenChange={upper} title="Discard?" closeLabel="Close" style={{ pointerEvents }}>Text</Dialog>
        </StrictMode>,
      )
    })
  }
  try {
    render(false)
    render(true)
    expect(await escapeFromBody(4)).toEqual([true, true, true, true])
    expect([upper.mock.calls.length, lower.mock.calls.length, where.querySelectorAll('dialog:modal').length]).toEqual([4, 0, 2])
    render(false)
    expect(await escapeFromBody(2)).toEqual([true, true])
    expect([upper.mock.calls.length, lower.mock.calls.length]).toEqual([4, 2])
  } finally {
    root.unmount()
  }
})

test.each(inPlaces)('in %s, it leaves Escape to a native dialog of the app over it, with pointer-events %s', async (place, pointerEvents) => {
  const ask = vi.fn()
  const root = createRoot(places[place]())
  flushSync(() => { root.render(<Dialog open onOpenChange={ask} title="Edit" closeLabel="Close">Text</Dialog>) })
  const upper = document.body.appendChild(document.createElement('dialog'))
  upper.style.pointerEvents = pointerEvents ?? ''
  upper.append('Text', document.createElement('input'))
  const refuse = (event: Event) => { event.preventDefault() }
  upper.addEventListener('cancel', refuse)
  try {
    upper.showModal()
    // Nothing of Paperglass has used the key, and the browser asks the native one.
    expect(await escapeFromBody(1)).toEqual([false])
    expect([ask.mock.calls.length, upper.open]).toEqual([0, true])
    upper.close()
    expect(await escapeFromBody(1)).toEqual([true])
    expect(ask).toHaveBeenCalledTimes(1)
  } finally {
    root.unmount()
  }
})

test('what the dialog is written in sees that Escape was used, and the app can use it first', async () => {
  const ask = vi.fn()
  const around = vi.fn()
  const outer = (keep: boolean) => (
    <div onKeyDown={(event) => { if (event.key === 'Escape') around(event.defaultPrevented) }}>
      <Example onAsk={ask} agree={false} onKeyDown={(event) => { if (keep) event.preventDefault() }}><TextField aria-label="Name" /></Example>
    </div>
  )
  await openIt(outer(false))
  await userEvent.keyboard('{Escape}')
  expect([ask.mock.calls.length, around.mock.calls]).toEqual([1, [[true]]])
  show(outer(true))
  await userEvent.keyboard('{Escape}')
  expect(ask).toHaveBeenCalledTimes(1)
})

test('Escape that an input method uses, or that is held down, does not ask', async () => {
  const ask = vi.fn()
  await openIt(<Example onAsk={ask} agree={false}><TextField aria-label="Name" /></Example>)
  const press = (init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...init })
    focused()?.dispatchEvent(event)
    return event.defaultPrevented
  }
  const pressTwice = () => [press({ isComposing: true }), press({ repeat: true })]
  // An input method keeps its key. A key held down is used up, so the browser does not act on it either.
  expect(pressTwice()).toEqual([false, true])
  await userEvent.click(page.getByText('Delete this draft?'))
  expect(pressTwice()).toEqual([false, true])
  ;(focused() as HTMLElement).blur()
  expect(focused()).toBe(document.body)
  expect(pressTwice()).toEqual([false, true])
  expect(ask).not.toHaveBeenCalled()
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
  await press(button('Open'))
  await press(page.elementLocator(dialogs()[0] as Element).getByRole('button', { name: 'Open' }).element() as HTMLElement)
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
  await atRest()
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

test.each([
  ['nothing', ''], ['x only', 'overflow-x: clip;'], ['y only', 'overflow-y: scroll;'], ['both', 'overflow: clip scroll;'],
  ['x only, important', 'overflow-x: clip !important;'], ['one of two important', 'overflow-x: clip; overflow-y: scroll !important;'], ['a variable', 'overflow: var(--page);'],
].flatMap(([name = '', css = '']) => (['body', 'documentElement'] as const).map((on) => [name, on, css] as const)))('the page is still under two dialogs, and gets back its overflow: %s, on the %s', async (_, on, css) => {
  const { style } = document[on]
  const window = (upper: boolean) => (
    <>
      <div style={{ height: 3000 }} />
      <Dialog open onOpenChange={() => undefined} title="Edit" closeLabel="Close">Text</Dialog>
      <Dialog open={upper} onOpenChange={() => undefined} title="Discard?" closeLabel="Close">Text</Dialog>
    </>
  )
  const wheel = async () => {
    await commands.wheel(5, 5, 200)
    await new Promise((done) => { setTimeout(done, 150) })
    return scrollY
  }
  style.cssText = css
  const before = style.cssText
  try {
    show(<div style={{ height: 3000 }} />)
    scrollTo(0, 500)
    show(window(true))
    expect(await wheel()).toBe(500)
    show(window(false))
    expect(await wheel()).toBe(500)
    show(<div style={{ height: 3000 }} />)
    expect([style.cssText, scrollY]).toEqual([before, 500])
    expect(await wheel()).toBeGreaterThan(500)
  } finally {
    style.cssText = ''
  }
})

test('the page is still when a style sheet insists that it scrolls', async () => {
  await openIt(<><style>{'body { overflow-y: scroll !important }'}</style><Example /></>)
  expect(getComputedStyle(document.body).overflowY).toBe('hidden')
  await userEvent.keyboard('{Escape}')
  expect([getComputedStyle(document.body).overflowY, document.body.style.cssText]).toEqual(['scroll', ''])
})

test.each([
  // The header leaves no room for a control on a low screen, so it scrolls away there.
  ['100%', 320, 120, 'static'], ['200%', 320, 256, 'static'],
  ['100%', 320, 400, 'sticky'], ['200%', 700, 700, 'sticky'],
  // Here the title takes two lines or three, by the font of the system, and three are more than half.
  ['100%', 320, 256, 'sticky or static'],
])('with text at %s on %i × %i, the header is %s and never covers what has the focus', async (text, width, height, position) => {
  const root = document.documentElement
  const [oldWidth, oldHeight] = [window.innerWidth, window.innerHeight]
  await page.viewport(width, height)
  root.style.fontSize = text
  try {
    const chosen = vi.fn()
    await openIt(
      <Example title="Delete this saved draft permanently?">
        <p>You cannot get it back.</p>
        <TextField aria-label="Reason" />
        <DialogActions><Button autoFocus onClick={() => { chosen('keep') }}>Keep it</Button><Button onClick={() => { chosen('delete') }}>Delete</Button></DialogActions>
      </Example>,
    )
    await atRest()
    const panel = dialogs()[0]?.firstElementChild as HTMLElement
    const frame = () => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)) })
    /** Whether a press on the middle of it reaches it, and all of its height is in the panel. */
    const reached = async () => {
      await frame()
      const element = focused() as HTMLElement
      const { top, bottom } = element.getBoundingClientRect()
      const area = panel.getBoundingClientRect()
      return [element.contains(document.elementFromPoint(...middle(element))), top >= area.top - 1 && bottom <= area.bottom + 1]
    }
    expect(focused()).toBe(button('Keep it'))
    expect(await reached()).toEqual([true, true])
    expect(position).toContain(getComputedStyle(panel.firstElementChild as Element).position)
    await drag(middle(button('Keep it')), middle(button('Keep it')))
    expect(chosen.mock.calls).toEqual([['keep']])
    button('Keep it').focus()

    const visit = async (shift: boolean) => {
      const names = []
      for (let i = 0; i < 4; i++) {
        await userEvent.tab({ shift })
        if (!panel.contains(focused())) continue
        names.push(focused()?.getAttribute('aria-label') ?? focused()?.textContent)
        expect([names.at(-1), ...await reached()]).toEqual([names.at(-1), true, true])
      }
      return names
    }
    const back = await visit(true)
    // Where Tab goes on from the end of the page differs by browser, so the way forward begins inside. It begins at the
    // cross, which is checked here by itself: on Linux, Playwright's Safari does not go back with Shift+Tab.
    button('Close').focus()
    expect(await reached()).toEqual([true, true])
    expect(new Set(['Close', ...back, ...await visit(false)])).toEqual(new Set(['Reason', 'Close', 'Keep it', 'Delete']))

    panel.scrollTop = panel.scrollHeight
    await frame()
    await drag(middle(button('Delete')), middle(button('Delete')))
    expect(chosen.mock.calls.at(-1)).toEqual(['delete'])
  } finally {
    root.style.fontSize = ''
    await page.viewport(oldWidth, oldHeight)
  }
})

test('it moves for 320 ms, and not at all with reduced motion', async () => {
  const moving = () => (dialogs()[0]?.getAnimations() ?? []).map((animation) => animation.effect?.getTiming().duration)
  await openIt(<Example />)
  expect(moving()).toEqual([320, 320])
  await userEvent.keyboard('{Escape}')
  await emulate({ reducedMotion: 'reduce' })
  await userEvent.click(button('Open'))
  expect(moving()).toEqual([])
})

test('a keyboard on the screen hides neither the dialog nor what has the focus', async () => {
  // Chromium has no such keyboard here, so the part of the page that is left to see is told by hand.
  const seen = Object.assign(new EventTarget(), { offsetTop: 0, height: window.innerHeight, scale: 1 })
  const see = async (offsetTop: number, height: number, scale = 1) => {
    Object.assign(seen, { offsetTop, height, scale })
    seen.dispatchEvent(new Event('resize'))
    await new Promise((done) => { requestAnimationFrame(() => { requestAnimationFrame(done) }) })
  }
  const native = vi.spyOn(window, 'visualViewport', 'get').mockReturnValue(seen as unknown as VisualViewport)
  const [width, height] = [window.innerWidth, window.innerHeight]
  await page.viewport(400, 700)
  try {
    await see(0, 700)
    show(
      <Dialog open onOpenChange={() => undefined} title="Rename" closeLabel="Close" style={{ transition: 'none' }}>
        {Array.from({ length: 4 }, (_, i) => <Field key={i} label={`Field ${i}`}><TextField /></Field>)}
        <DialogActions><Button>Save</Button></DialogActions>
      </Dialog>,
    )
    const box = () => (document.querySelector('dialog') as HTMLElement).getBoundingClientRect()
    const before = box()
    page.getByLabelText('Field 3').element().focus()

    for (const [top, room] of [[0, 380], [200, 380], [0, 160]] as const) {
      await see(top, room)
      expect(box().top).toBeGreaterThanOrEqual(top)
      expect(box().bottom).toBeLessThanOrEqual(top + room)
      const field = (document.activeElement as HTMLElement).getBoundingClientRect()
      expect(field.top).toBeGreaterThanOrEqual(box().top)
      expect(field.bottom).toBeLessThanOrEqual(box().bottom)
    }
    // Two fingers make the page larger. That is not a keyboard, and the dialog stays where it is.
    await see(100, 350, 2)
    expect(box()).toEqual(before)
    await see(0, 700)
    expect(box()).toEqual(before)
  } finally {
    native.mockRestore()
    await page.viewport(width, height)
  }
})
