import { StrictMode, useState, type ReactNode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button, Combobox, createToaster, DatePicker, Dialog, Drawer, Field, IconButton, Menu, MenuItem, Popover, Tab, TabList, TabPanel, Tabs, Toaster, Tooltip } from '../src/index.ts'
import { button, press, show } from './browser.ts'

const tab = (name: string) => page.getByRole('tab', { name }).element() as HTMLElement
const one = (role: string) => document.querySelector<HTMLElement>(`[role="${role}"]`)
const Parts = (props: { onValueChange?: (value: string) => void }) => (
  <Tabs defaultValue="a" {...props}>
    <TabList label="Order"><Tab value="a">Overview</Tab><Tab value="b" count={2}>Messages</Tab><Tab value="c" disabled>History</Tab></TabList>
    <TabPanel value="a">First</TabPanel><TabPanel value="b"><input aria-label="Answer" /></TabPanel><TabPanel value="c">Third</TabPanel>
  </Tabs>
)

test('tabs: the arrow keys choose, a disabled one is passed over, and a part keeps its answers', async () => {
  const changed = vi.fn()
  show(<Parts onValueChange={changed} />)
  await userEvent.click(tab('Overview'))
  tab('Overview').focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => changed.mock.calls).toEqual([['b']])
  const answer = page.getByLabelText('Answer').element() as HTMLInputElement
  await userEvent.fill(answer, 'Yes')
  tab('Messages 2').focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => changed.mock.calls.at(-1)).toEqual(['a'])
  await userEvent.click(tab('Messages 2'))
  expect(answer.value).toBe('Yes')
  expect(page.getByRole('tabpanel', { name: 'Messages 2' }).element().contains(answer)).toBe(true)
})

test('a server sends the part in sight, and the name of the row', () => {
  const html = renderToString(<Parts />)
  expect(html).toContain('aria-label="Order"')
  expect(html).toContain('First')
})

test('a popover has a name, holds controls, closes with Escape in a dialog, and gives the focus back', async () => {
  const App = () => {
    const [open, setOpen] = useState(true)
    return <Dialog open={open} onOpenChange={setOpen} title="Order" closeLabel="Close"><Popover trigger={<Button>Parcels</Button>} title="Two parcels"><p>Both arrive on the same day.</p><Button>Track</Button></Popover></Dialog>
  }
  show(<App />)
  await press(button('Parcels'))
  const popover = () => page.getByRole('dialog', { name: 'Two parcels' }).query() as HTMLElement | null
  await expect.poll(popover).toBeTruthy()
  await expect.poll(() => document.activeElement).toBe(button('Track'))
  const { left, top, width } = button('Track').getBoundingClientRect()
  await expect.poll(() => button('Track').contains(document.elementFromPoint(left + width / 2, top + 10))).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect.poll(popover).toBe(null)
  expect(document.querySelector('dialog')?.open).toBe(true)
  await expect.poll(() => document.activeElement).toBe(button('Parcels'))
})

test('a tooltip comes with the keyboard and with a pointer, Escape takes it away, and the same words are said once', async () => {
  show(<><Tooltip words="Print the label"><IconButton label="Print the label">P</IconButton></Tooltip><Tooltip words="Sends an email too"><Button>Save</Button></Tooltip></>)
  await userEvent.tab()
  if (document.activeElement === document.body) button('Print the label').focus()
  await expect.poll(() => one('tooltip')?.textContent).toBe('Print the label')
  expect(button('Print the label').getAttribute('aria-describedby')).toBe('')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => one('tooltip')).toBe(null)
  await userEvent.hover(button('Save'))
  await expect.poll(() => one('tooltip')?.textContent).toBe('Sends an email too')
  expect(document.getElementById(button('Save').getAttribute('aria-describedby') ?? '')?.textContent).toBe('Sends an email too')
})

test('news is said, has one thing to do about it, and closes by itself, by hand or by the app', async () => {
  const queue = createToaster()
  const undone = vi.fn()
  show(<Toaster queue={queue} label="News" closeLabel="Close" />)
  expect(page.getByRole('region', { name: 'News' }).element().getAttribute('aria-live')).toBe('polite')
  queue.show({ title: 'Address saved', tone: 'success', action: { label: 'Undo', onClick: undone } })
  await expect.poll(() => document.body.textContent).toContain('Address saved')
  await userEvent.click(button('Undo'))
  expect(undone).toHaveBeenCalledOnce()
  await expect.poll(() => document.body.textContent).not.toContain('Address saved')
  queue.show({ title: 'Not saved', description: 'No connection.', tone: 'danger' })
  await expect.poll(() => document.body.textContent).toContain('No connection.')
  await userEvent.click(button('Close'))
  await expect.poll(() => document.body.textContent).not.toContain('Not saved')
  const close = queue.show({ title: 'Copying' })
  await expect.poll(() => document.body.textContent).toContain('Copying')
  close()
  await expect.poll(() => document.body.textContent).not.toContain('Copying')
})

/** Which tab is chosen, which one Tab stops at, and which part is in sight. */
const shown = (root: ParentNode = document) => {
  const names = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)].map((element) => element.textContent)
  return [names('[role="tab"][aria-selected="true"]'), names('[role="tab"][tabindex="0"]'), names('[role="tabpanel"]:not([hidden])')]
}
/** The chosen tab and its part point at each other, and both are there. */
const joined = () => {
  const chosen = document.querySelector('[role="tab"][aria-selected="true"]') as HTMLElement
  const part = document.querySelector('[role="tabpanel"]:not([hidden])') as HTMLElement
  expect([document.getElementById(chosen.getAttribute('aria-controls') ?? ''), document.getElementById(part.getAttribute('aria-labelledby') ?? '')]).toEqual([part, chosen])
}
const Three = ({ off, ids, ...props }: { off?: boolean; ids?: boolean; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }) => (
  <Tabs {...props}>
    <TabList label="Order" id={ids ? 'row' : undefined}><Tab value="a" disabled={off} id={ids ? 'foo' : undefined}>A</Tab><Tab value="b" id={ids ? 'bar' : undefined}>B</Tab><Tab value="c">C</Tab></TabList>
    <TabPanel value="a" id={ids ? 'part-foo' : undefined}>First</TabPanel><TabPanel value="b" id={ids ? 'part-bar' : undefined}>Second</TabPanel><TabPanel value="c">Third</TabPanel>
  </Tabs>
)

test('tabs without a first one: the first that can be used, and the app is not told', async () => {
  const changed = vi.fn()
  show(<Three onValueChange={changed} />)
  expect(shown()).toEqual([['A'], ['A'], ['First']])
  await userEvent.tab()
  expect(document.activeElement).toBe(tab('A'))
  expect(changed).not.toHaveBeenCalled()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => shown()).toEqual([['B'], ['B'], ['Second']])
  expect(changed.mock.calls).toEqual([['b']])
  joined()
  show(<Three key="off" off />)
  expect(shown()).toEqual([['B'], ['B'], ['Second']])
  show(<Three key="given" defaultValue="c" />)
  expect(shown()).toEqual([['C'], ['C'], ['Third']])
})

test('tabs inside a component of the app are found too', async () => {
  const Row = () => <TabList label="Order"><Tab value="a" disabled>A</Tab><Tab value="b" id="mine">B</Tab><Tab value="c">C</Tab></TabList>
  const Part = ({ value, children }: { value: string; children: ReactNode }) => <TabPanel value={value} id={`part-${value}`}>{children}</TabPanel>
  show(<Tabs><Row /><Part value="b">Second</Part><Part value="c">Third</Part></Tabs>)
  await expect.poll(() => shown()).toEqual([['B'], ['B'], ['Second']])
  joined()
  tab('B').focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => document.activeElement).toBe(tab('C'))
  await expect.poll(() => shown()).toEqual([['C'], ['C'], ['Third']])
  joined()
})

test('tabs with ids of the app: the keyboard goes on, and names and parts belong together', async () => {
  const Held = () => {
    const [value, setValue] = useState('a')
    return <Three ids value={value} onValueChange={setValue} />
  }
  for (const example of [<Three key="own" ids defaultValue="a" />, <Held key="held" />, <Three key="none" ids />]) {
    show(<StrictMode>{example}</StrictMode>)
    expect([tab('A').id, tab('B').id, page.getByRole('tablist').element().id]).toEqual(['foo', 'bar', 'row'])
    joined()
    tab('A').focus()
    for (const [key, name, part] of [['ArrowRight', 'B', 'Second'], ['ArrowRight', 'C', 'Third'], ['ArrowRight', 'A', 'First'], ['End', 'C', 'Third'], ['ArrowLeft', 'B', 'Second'], ['Home', 'A', 'First']] as const) {
      await userEvent.keyboard(`{${key}}`)
      await expect.poll(() => document.activeElement).toBe(tab(name))
      await expect.poll(() => shown()).toEqual([[name], [name], [part]])
      joined()
    }
  }
})

test('an app that holds the tab and refuses another one keeps its part in sight', async () => {
  const changed = vi.fn()
  show(<Three value="a" onValueChange={changed} />)
  tab('A').focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => changed.mock.calls).toEqual([['b']])
  expect(shown()).toEqual([['A'], ['A'], ['First']])
})

test('a server writes the same tab, part and ids that the browser goes on with', async () => {
  for (const example of [<Three key="none" off />, <Three key="ids" ids off />, <Three key="given" ids defaultValue="b" />]) {
    const place = document.body.appendChild(document.createElement('div'))
    place.innerHTML = renderToString(example)
    const before = [shown(place), [...place.querySelectorAll('[id], [aria-labelledby], [aria-controls]')].map((element) => [element.id, element.getAttribute('aria-labelledby'), element.getAttribute('aria-controls')])]
    expect(before[0]).toEqual([['B'], ['B'], ['Second']])
    const problem = vi.fn()
    const root = hydrateRoot(place, example, { onRecoverableError: problem })
    await new Promise((done) => { setTimeout(done, 100) })
    const after = [shown(place), [...place.querySelectorAll('[id], [aria-labelledby], [aria-controls]')].map((element) => [element.id, element.getAttribute('aria-labelledby'), element.getAttribute('aria-controls')])]
    expect(after).toEqual(before)
    expect(problem).not.toHaveBeenCalled()
    root.unmount()
    place.remove()
  }
})

for (const Layer of [Dialog, Drawer]) for (const way of ['keyboard', 'mouse'] as const) {
  test(`Escape with a tooltip from the ${way} in a ${Layer.name}: first the tooltip, then the ${Layer.name}, which the app may keep`, async () => {
    const asked = vi.fn()
    show(<StrictMode><Layer open onOpenChange={asked} title="Order" closeLabel="Close"><Button>Other</Button><Tooltip words="Sends an email too"><Button>Save</Button></Tooltip></Layer></StrictMode>)
    const open = async () => {
      if (way === 'mouse') return userEvent.hover(button('Save'))
      button('Other').focus()
      await userEvent.tab()
      if (document.activeElement !== button('Save')) button('Save').focus()
    }
    await open()
    await expect.poll(() => one('tooltip')?.textContent).toBe('Sends an email too')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => one('tooltip')).toBe(null)
    expect(asked.mock.calls).toEqual([])
    expect(document.querySelector('dialog')?.open).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(asked.mock.calls).toEqual([[false]])
    // The app has kept it, and the key still works.
    expect(document.querySelector('dialog')?.open).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(asked.mock.calls).toEqual([[false], [false]])
  })
}

test('a key that is held down after a tooltip closes nothing else, and of two dialogs only the upper one is asked', async () => {
  const [lower, upper] = [vi.fn(), vi.fn()]
  show(
    <Dialog open onOpenChange={lower} title="Order" closeLabel="Close">
      <Dialog open onOpenChange={upper} title="Send" closeLabel="Close"><Button>Other</Button><Tooltip words="Sends an email too"><Button>Save</Button></Tooltip></Dialog>
    </Dialog>,
  )
  button('Other').focus()
  await userEvent.tab()
  button('Save').focus()
  await expect.poll(() => one('tooltip')?.textContent).toBe('Sends an email too')
  await userEvent.keyboard('{Escape>4/}')
  await expect.poll(() => one('tooltip')).toBe(null)
  expect([lower.mock.calls, upper.mock.calls]).toEqual([[], []])
  await userEvent.keyboard('{Escape}')
  expect([lower.mock.calls, upper.mock.calls]).toEqual([[], [[false]]])
})

/** Tabs that come, go and are switched off while the page is there. `-` before a name: it cannot be used. */
const Some = ({ tabs, inside, ids, ...props }: { tabs: string; inside?: boolean; ids?: boolean; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }) => {
  const all = tabs.split(' ').filter(Boolean).map((name) => ({ name: name.replace('-', ''), off: name.startsWith('-') }))
  const row = all.map(({ name, off }) => (inside ? <OwnTab key={name} name={name} off={off} /> : <Tab key={name} value={name} disabled={off} id={ids ? `my-${name}` : undefined}>{name}</Tab>))
  return <Tabs {...props}><TabList label="Order">{row}</TabList>{all.map(({ name }) => <TabPanel key={name} value={name} id={ids ? `my-part-${name}` : undefined}>{`Part ${name}`}</TabPanel>)}</Tabs>
}
const OwnTab = ({ name, off }: { name: string; off: boolean }) => <Tab value={name} disabled={off}>{name}</Tab>
const only = (name: string) => [[name], [name], [`Part ${name}`]]
/** Tab, from before the row. */
const entered = async () => {
  ;(document.activeElement as HTMLElement).blur()
  button('Before').focus()
  await userEvent.tab()
  return document.activeElement?.textContent
}

test.each([['written in place', {}], ['with ids of the app', { ids: true }], ['in a component of the app', { inside: true }]])('tabs %s that come and go: one that can be used is always chosen, and Tab finds it', async (_, kind) => {
  const changed = vi.fn()
  const now = async (tabs: string, chosen: string) => {
    show(<StrictMode><Button>Before</Button><Some {...kind} tabs={tabs} onValueChange={changed} /></StrictMode>)
    // Tabs in a component are known in the order in which they came, so there it is one that can be used, but not always the first.
    if (!('inside' in kind)) await expect.poll(() => shown()).toEqual(only(chosen))
    await expect.poll(() => { const [name = ''] = shown()[0] ?? []; return [tabs.split(' ').includes(name), JSON.stringify(shown()) === JSON.stringify(only(name))] }).toEqual([true, true])
    joined()
    expect(await entered(), tabs).toBe(shown()[0]?.[0])
  }
  await now('A B C', 'A')
  // Another one goes or is switched off.
  await now('A C', 'A')
  await now('A -B C', 'A')
  // The chosen one goes, is switched off, and comes back: the new one stays.
  await now('B C', 'B')
  await now('A B C', 'B')
  await now('A -B C', 'A')
  await now('A B C', 'A')
  // Nobody chose any of these, so the app is not told.
  expect(changed).not.toHaveBeenCalled()
  await userEvent.click(tab('B'))
  await userEvent.click(tab('C'))
  await expect.poll(() => shown()).toEqual(only('C'))
  await now('A B', 'A')
  // Down to none, and up again.
  await now('B', 'B')
  show(<StrictMode><Button>Before</Button><Some {...kind} tabs="" onValueChange={changed} /></StrictMode>)
  expect(shown()).toEqual([[], [], []])
  await now('C D', 'C')
  expect(changed.mock.calls).toEqual([['B'], ['C']])
})

test('tabs that are all switched off keep the part in sight, until one can be used', async () => {
  show(<><Button>Before</Button><Some tabs="A B" defaultValue="B" /><Button>After</Button></>)
  show(<><Button>Before</Button><Some tabs="-A -B" defaultValue="B" /><Button>After</Button></>)
  expect(shown()[2]).toEqual(['Part B'])
  show(<><Button>Before</Button><Some tabs="-A B" defaultValue="B" /><Button>After</Button></>)
  await expect.poll(() => shown()).toEqual(only('B'))
  expect(await entered()).toBe('B')
  show(<><Button>Before</Button><Some tabs="-A -B" defaultValue="B" /><Button>After</Button></>)
  show(<><Button>Before</Button><Some tabs="A -B" defaultValue="B" /><Button>After</Button></>)
  await expect.poll(() => shown()).toEqual(only('A'))
  expect(await entered()).toBe('A')
})

test('an app that holds the tab keeps it, also when it goes or is switched off, and Tab still finds the row', async () => {
  const changed = vi.fn()
  for (const [tabs, part] of [['-A B C', ['Part A']], ['B C', []]] as const) {
    show(<><Button>Before</Button><Some key={tabs} tabs="A B C" value="A" onValueChange={changed} /></>)
    show(<><Button>Before</Button><Some key={tabs} tabs={tabs} value="A" onValueChange={changed} /></>)
    expect(shown()[2]).toEqual(part)
    expect(await entered()).toBe('B')
    expect(changed).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => changed.mock.calls).toEqual([['C']])
    expect(shown()[2]).toEqual(part)
    changed.mockClear()
  }
})

const words = { open: 'Show people', empty: 'Nobody fits', results: (count: number) => `${count} people` }
const calendar = { open: 'Open the calendar', calendar: 'Calendar', previous: 'Earlier', next: 'Later', wider: 'Choose a month or a year' }
const layers: [name: string, role: string, opener: string, layer: ReactNode][] = [
  ['Menu', 'menu', 'More', <Menu trigger={<Button>More</Button>}><MenuItem onSelect={() => undefined}>Copy</MenuItem></Menu>],
  ['Popover', '[data-scope="popover"][data-part="content"]', 'About', <Popover trigger={<Button>About</Button>} title="About"><p>Words</p></Popover>],
  ['Combobox', 'listbox', 'Show people', <Field label="Person"><Combobox options={[{ value: 'a', label: 'Alice' }]} labels={words} /></Field>],
  ['DatePicker', '[data-scope="date-picker"][data-part="content"]', 'Open the calendar', <Field label="Day"><DatePicker locale="en-GB" labels={calendar} /></Field>],
]
test.each(layers)('Escape with a tooltip over an open %s in a dialog takes one away at a time', async (_, role, opener, layer) => {
  const asked = vi.fn()
  const isOpen = () => document.querySelector(role.startsWith('[') ? role : `[role="${role}"]`) !== null
  show(
    <StrictMode>
      <Dialog open onOpenChange={asked} title="Order" closeLabel="Close">
        {/* Far from what opens below. */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 260 }}><div>{layer}</div><Tooltip words="Sends an email too"><Button>Save</Button></Tooltip></div>
      </Dialog>
    </StrictMode>,
  )
  const left = () => [one('tooltip') !== null, isOpen(), asked.mock.calls.length]
  await press(button(opener))
  await expect.poll(isOpen).toBe(true)
  await userEvent.hover(button('Save'))
  await expect.poll(() => one('tooltip')?.textContent).toBe('Sends an email too')
  await new Promise((done) => { setTimeout(done, 100) })
  expect(left()).toEqual([true, true, 0])
  for (const then of [[false, true, 0], [false, false, 0], [false, false, 1]]) {
    await userEvent.keyboard('{Escape}')
    await new Promise((done) => { setTimeout(done, 100) })
    expect(left()).toEqual(then)
  }
  // With nothing open, the key is as free as it was.
  const free = vi.fn()
  window.addEventListener('keydown', free)
  await userEvent.keyboard('{Escape}')
  expect(free).toHaveBeenCalledTimes(1)
  window.removeEventListener('keydown', free)
})
