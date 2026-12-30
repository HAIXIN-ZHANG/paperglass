import { StrictMode, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button, Dialog, IconButton, Menu, MenuGroup, MenuItem, MenuSeparator } from '../src/index.ts'
import { button, emulate, press, show } from './browser.ts'

const menus = () => [...document.querySelectorAll<HTMLElement>('[role="menu"]')]
const item = (name: string) => page.getByRole('menuitem', { name }).element() as HTMLElement
const marked = () => document.querySelector('[role="menuitem"][data-highlighted]')?.textContent
const opened = () => expect.poll(() => menus().length).toBe(1)
const closed = () => expect.poll(() => menus().length).toBe(0)
/** What a press on the middle of it would reach. */
const reachable = (element: HTMLElement) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return element.contains(document.elementFromPoint(left + width / 2, top + height / 2))
}

const Example = ({ onChoose = () => undefined, onOpenChange }: { onChoose?: (name: string) => void; onOpenChange?: (open: boolean) => void }) => (
  <Menu trigger={<IconButton label="More">…</IconButton>} onOpenChange={onOpenChange}>
    <MenuItem onSelect={() => { onChoose('edit') }}>Edit</MenuItem>
    <MenuItem disabled onSelect={() => { onChoose('copy') }}>Copy</MenuItem>
    <MenuGroup label="Share"><MenuItem href="#mail">Mail</MenuItem></MenuGroup>
    <MenuSeparator />
    <MenuItem tone="danger" onSelect={() => { onChoose('delete') }}>Delete</MenuItem>
  </Menu>
)

test('the keyboard opens it, moves in it, chooses, and comes back to the button', async () => {
  const chosen = vi.fn()
  const changed = vi.fn()
  show(<Example onChoose={chosen} onOpenChange={changed} />)
  expect(button('More').getAttribute('aria-expanded')).toBe('false')
  await press(button('More'))
  await opened()
  expect(menus()[0]?.getAttribute('aria-labelledby')).toBe(button('More').id)
  await expect.poll(marked).toBe('Edit')
  // A disabled one is passed over.
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(marked).toBe('Mail')
  await userEvent.keyboard('d')
  await expect.poll(marked).toBe('Delete')
  await userEvent.keyboard('{Enter}')
  await closed()
  expect(chosen.mock.calls).toEqual([['delete']])
  expect(changed.mock.calls).toEqual([[true], [false]])
  await expect.poll(() => document.activeElement).toBe(button('More'))
})

test('Escape and a press outside close it, and a disabled item does nothing', async () => {
  const chosen = vi.fn()
  show(<><Example onChoose={chosen} /><p style={{ marginTop: 400 }}>Outside</p></>)
  await userEvent.click(button('More'))
  await opened()
  await userEvent.click(item('Copy'), { force: true })
  expect([menus().length, chosen.mock.calls]).toEqual([1, []])
  await userEvent.keyboard('{Escape}')
  await closed()
  await userEvent.click(button('More'))
  await opened()
  await userEvent.click(page.getByText('Outside'))
  await closed()
})

test('in a dialog it lies over it, can be used, and Escape closes one thing at a time', async () => {
  const chosen = vi.fn()
  const App = () => {
    const [open, setOpen] = useState(true)
    return <Dialog open={open} onOpenChange={setOpen} title="Order" closeLabel="Close"><p>One line.</p><Example onChoose={chosen} /></Dialog>
  }
  show(<StrictMode><App /></StrictMode>)
  const dialog = () => document.querySelector('dialog')
  await press(button('More'))
  await opened()
  await new Promise((done) => { setTimeout(done, 400) })
  // The dialog is lower than the menu, and cuts off what goes past its edge.
  const [menuBox, dialogBox] = [menus()[0] as HTMLElement, dialog() as HTMLElement].map((element) => element.getBoundingClientRect())
  expect(menuBox?.bottom).toBeGreaterThan(dialogBox?.bottom ?? Infinity)
  expect([reachable(item('Edit')), reachable(item('Delete'))]).toEqual([true, true])
  await userEvent.keyboard('{Escape}')
  await closed()
  expect(dialog()?.open).toBe(true)
  await userEvent.click(button('More'))
  await opened()
  await userEvent.click(item('Delete'))
  await closed()
  expect(chosen.mock.calls).toEqual([['delete']])
  expect(dialog()?.open).toBe(true)
  await expect.poll(() => document.activeElement).toBe(button('More'))
  await userEvent.keyboard('{Escape}')
  expect(dialog()).toBe(null)
})

test('an item can open a dialog, and closing that comes back to the button', async () => {
  const App = () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Menu trigger={<Button>More</Button>}><MenuItem onSelect={() => { setOpen(true) }}>Rename</MenuItem></Menu>
        <Dialog open={open} onOpenChange={setOpen} title="Rename" closeLabel="Close"><Button autoFocus>Save</Button></Dialog>
      </>
    )
  }
  show(<App />)
  await press(button('More'))
  await opened()
  await expect.poll(marked).toBe('Rename')
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => document.querySelector('dialog')?.open).toBe(true)
  await closed()
  await expect.poll(() => document.activeElement).toBe(button('Save'))
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.activeElement).toBe(button('More'))
})

test('it keeps the theme of its place, stays on a small screen, and does not move the page', async () => {
  const [width, height] = [window.innerWidth, window.innerHeight]
  await page.viewport(320, 300)
  try {
    show(
      <div data-theme="dark" style={{ position: 'relative', overflow: 'hidden', height: 60, display: 'flex', justifyContent: 'flex-end', background: 'var(--pg-colors-bg-canvas)' }}>
        <Menu trigger={<Button>More</Button>}>{Array.from({ length: 20 }, (_, i) => <MenuItem key={i}>{`A thing with a long name, number ${i}`}</MenuItem>)}</Menu>
      </div>,
    )
    const before = document.documentElement.scrollHeight
    await press(button('More'))
    await opened()
    const menu = menus()[0] as HTMLElement
    await expect.poll(() => {
      const { left, right, top, bottom } = menu.getBoundingClientRect()
      return [left >= 0, right <= 320, top >= 0, bottom <= 300, menu.scrollHeight > menu.clientHeight]
    }).toEqual([true, true, true, true, true])
    expect(document.documentElement.scrollHeight).toBe(before)
    const probe = document.querySelector('[data-theme]')?.appendChild(document.createElement('i')) as HTMLElement
    probe.style.color = 'var(--pg-colors-bg-surface)'
    expect(getComputedStyle(menu).backgroundColor).toBe(getComputedStyle(probe).color)
    await userEvent.keyboard('{End}')
    await expect.poll(() => reachable(item('A thing with a long name, number 19'))).toBe(true)
  } finally {
    await page.viewport(width, height)
  }
})

test('two menus on a page: opening one closes the other', async () => {
  show(<><Menu trigger={<Button>First</Button>}><MenuItem>One</MenuItem></Menu><Menu trigger={<Button style={{ marginInlineStart: 300 }}>Second</Button>}><MenuItem>Two</MenuItem></Menu></>)
  await userEvent.click(button('First'))
  await opened()
  await userEvent.click(button('Second'))
  await expect.poll(() => menus().map((menu) => menu.textContent)).toEqual(['Two'])
})

test('an app can hold whether it is open, and an item with href is a link', async () => {
  const App = () => {
    const [open, setOpen] = useState(false)
    return <><Menu open={open} onOpenChange={setOpen} trigger={<Button>More</Button>}><MenuItem href="#there">Go</MenuItem></Menu><p>{String(open)}</p></>
  }
  show(<App />)
  await userEvent.click(button('More'))
  await opened()
  expect(document.querySelector('p')?.textContent).toBe('true')
  expect(item('Go').tagName).toBe('A')
  await userEvent.click(item('Go'))
  await closed()
  expect(location.hash).toBe('#there')
  history.replaceState(null, '', location.pathname + location.search)
})

test('it renders on a server, and the mark is seen in forced colours', async () => {
  expect(renderToString(<Example />)).toContain('aria-haspopup="menu"')
  show(<Example />)
  await emulate({ forcedColors: 'active' })
  await press(button('More'))
  await opened()
  await expect.poll(marked).toBe('Edit')
  expect(getComputedStyle(item('Edit')).backgroundColor).not.toBe(getComputedStyle(item('Mail')).backgroundColor)
})

const triggers = {
  'a button of the page': (id?: string) => <button type="button" id={id}>Actions</button>,
  Button: (id?: string) => <Button id={id}>Actions</Button>,
}
for (const [name, trigger] of Object.entries(triggers)) for (const id of [undefined, 'order-actions']) for (const inDialog of [false, true]) {
  test(`${name}, ${id ? 'with' : 'without'} an id of the app, ${inDialog ? 'in a dialog' : 'on the page'}: the menu is beside it, has its name and gives the focus back`, async () => {
    const menu = <Menu trigger={trigger(id)}><MenuItem>View</MenuItem></Menu>
    show(inDialog ? <Dialog open onOpenChange={() => undefined} title="Order" closeLabel="Close">{menu}</Dialog> : menu)
    if (id) expect(button('Actions').id).toBe(id)
    const withMouse = async () => { await userEvent.click(button('Actions')) }
    for (const open of [() => press(button('Actions')), withMouse]) {
      await open()
      await opened()
      await expect.poll(() => reachable(item('View'))).toBe(true)
      const away = () => {
        const [box, from] = [menus()[0] as HTMLElement, button('Actions')].map((element) => element.getBoundingClientRect())
        return { down: Math.abs((box?.top ?? 0) - (from?.bottom ?? Infinity) - 6), across: Math.abs((box?.left ?? 0) - (from?.left ?? Infinity)) }
      }
      // Right under the button, once the dialog around it has come to rest. At the side of the window it may move in a little.
      await expect.poll(() => away().down).toBeLessThan(2)
      await expect.poll(() => away().across).toBeLessThan(10)
      expect(document.getElementById(menus()[0]?.getAttribute('aria-labelledby') ?? '')).toBe(button('Actions'))
      await userEvent.keyboard('{Escape}')
      await closed()
      await expect.poll(() => document.activeElement).toBe(button('Actions'))
    }
  })
}

test('two menus with ids of the app do not mix', async () => {
  const chosen = vi.fn()
  show(<><Menu trigger={<Button id="first">First</Button>}><MenuItem onSelect={() => { chosen(document.activeElement?.id) }}>One</MenuItem></Menu><Menu trigger={<Button id="second" style={{ marginInlineStart: 200 }}>Second</Button>}><MenuItem onSelect={() => { chosen(document.activeElement?.id) }}>Two</MenuItem></Menu></>)
  for (const [name, inside] of [['First', 'One'], ['Second', 'Two']] as const) {
    await press(button(name))
    await expect.poll(() => menus().map((menu) => [menu.textContent, menu.getAttribute('aria-labelledby')])).toEqual([[inside, name.toLowerCase()]])
    await expect.poll(() => reachable(item(inside))).toBe(true)
    await userEvent.keyboard('{Enter}')
    await closed()
    await expect.poll(() => document.activeElement).toBe(button(name))
  }
  expect(chosen.mock.calls).toEqual([['first'], ['second']])
})
