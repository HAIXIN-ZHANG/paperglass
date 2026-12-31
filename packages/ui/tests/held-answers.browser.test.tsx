/** `Combobox` and `DatePicker`: what is in sight, what is sent and what the browser checks are one answer, and an app that holds it has the last word. */
import { useEffect, useState, type ComponentProps } from 'react'
import { expect, test, vi } from 'vitest'
import { commands, page, server, userEvent } from 'vitest/browser'
import { Button, Combobox, DatePicker, Field } from '../src/index.ts'
import { button, press, show } from './browser.ts'

interface Held { value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void; name?: string; required?: boolean; disabled?: boolean }

interface Kind { kind: string; first: string; firstText: string; next: string; nextText: string; draft: string; control: (props: Held) => ComponentProps<typeof Field>['children']; choose: (field: HTMLInputElement) => Promise<void> }

const people = [{ value: 'a', label: 'Alice' }, { value: 'b', label: 'Bob' }, { value: 'c', label: 'Carol' }]
const finds = { open: 'Show people', empty: 'Nobody fits', results: (count: number) => `${count} people` }
const calendar = { open: 'Open the calendar', calendar: 'Calendar', previous: 'Earlier', next: 'Later', wider: 'Choose a month or a year' }

const input = (name = 'Answer') => page.getByLabelText(name, { exact: true }).element() as HTMLInputElement
const options = () => page.getByRole('option').elements()

const kinds: [Kind, Kind] = [
  {
    kind: 'Combobox', first: 'a', firstText: 'Alice', next: 'b', nextText: 'Bob', draft: 'Bo',
    control: (props: Held) => <Combobox options={people} labels={finds} {...props} />,
    choose: async (field: HTMLInputElement) => {
      await userEvent.fill(field, 'Bo')
      await expect.poll(() => options().map((option) => option.textContent)).toEqual(['Bob'])
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(() => options()[0]?.hasAttribute('data-highlighted')).toBe(true)
      // Enter goes to what has the focus, so a lost focus is told apart from a list that does not close.
      const place = () => [document.activeElement?.id, field.ariaExpanded, options().length]
      await expect.poll(place).toEqual([field.id, 'true', 1])
      await userEvent.keyboard('{Enter}')
      await expect.poll(place).toEqual([field.id, 'false', 0])
    },
  },
  {
    kind: 'DatePicker', first: '2026-01-01', firstText: '01/01/2026', next: '2026-01-17', nextText: '17/01/2026', draft: '17/0',
    control: (props: Held) => <DatePicker locale="en-GB" labels={calendar} {...props} />,
    choose: async (field: HTMLInputElement) => {
      await userEvent.fill(field, '17/01/2026')
      await userEvent.keyboard('{Enter}')
    },
  },
]

const form = () => document.querySelector('form') as HTMLFormElement
/** What is in sight, what is sent, and whether the browser lets it go. */
const state = () => [input().value, new FormData(form()).get('answer'), form().checkValidity()]
/** Long enough for everything that a component does a frame later. */
const settled = () => new Promise((done) => { setTimeout(done, 80) })

let set: (value: string | null) => void
/** An app that holds the answer. `decide` gets each new one, and what puts it in place. */
function App({ first, control, decide, required }: { first: string | null; control: Kind['control']; decide: (value: string | null, accept: (value: string | null) => void) => void; required?: boolean }) {
  const [value, setValue] = useState(first)
  const [asked, setAsked] = useState(0)
  useEffect(() => { set = setValue }, [])
  return (
    <form onSubmit={(event) => { event.preventDefault() }}>
      <Field label="Answer">{control({ value, name: 'answer', required, onValueChange: (next) => { decide(next, setValue); if (decide.name === 'refuseAndRender') setAsked(asked + 1) } })}</Field>
      <p>{asked}</p>
      <Button type="submit">Send</Button>
    </form>
  )
}
const accept = (value: string | null, put: (value: string | null) => void) => { put(value) }
const refuse = () => undefined
const refuseAndRender = () => undefined
const later = (value: string | null, put: (value: string | null) => void) => { setTimeout(() => { put(value) }, 300) }

test.each(kinds)('$kind: the app takes the new answer', async ({ first, control, choose, next, nextText }) => {
  show(<App first={first} control={control} decide={accept} />)
  await choose(input())
  await expect.poll(state).toEqual([nextText, next, true])
})

test.each(kinds)('$kind: the app refuses it, and may render again for another reason', async ({ first, firstText, control, choose }) => {
  for (const decide of [refuse, refuseAndRender]) {
    show(<App key={decide.name} first={first} control={control} decide={decide} required />)
    await choose(input())
    await settled()
    expect(state(), decide.name).toEqual([firstText, first, true])
    // It is asked again when the person tries again.
    await choose(input())
    await settled()
    expect(state(), decide.name).toEqual([firstText, first, true])
  }
})

test.each(kinds)('$kind: a required answer that the app refuses is still missing', async ({ control, choose }) => {
  for (const decide of [refuse, refuseAndRender]) {
    show(<App key={decide.name} first={null} control={control} decide={decide} required />)
    await choose(input())
    await settled()
    expect(state(), decide.name).toEqual(['', '', false])
  }
})

test.each(kinds)('$kind: until the app takes it later, the old answer stands', async ({ first, firstText, control, choose, next, nextText }) => {
  show(<App first={first} control={control} decide={later} />)
  await choose(input())
  await settled()
  expect(state()).toEqual([firstText, first, true])
  await expect.poll(state).toEqual([nextText, next, true])
})

test.each(kinds)('$kind: the app puts in another answer, or takes it away, also while a person writes', async ({ first, control, draft, next, nextText }) => {
  show(<App first={first} control={control} decide={refuse} required />)
  set(next)
  await expect.poll(state).toEqual([nextText, next, true])
  set(null)
  await expect.poll(state).toEqual(['', '', false])
  await userEvent.fill(input(), draft)
  set(next)
  await expect.poll(state).toEqual([nextText, next, true])
  await userEvent.fill(input(), draft)
  set(null)
  await expect.poll(state).toEqual(['', '', false])
})

test.each(kinds)('$kind: what a person is writing is no answer yet', async ({ first, control, draft }) => {
  const asked = vi.fn()
  show(<form><Field label="Answer">{control({ defaultValue: first, onValueChange: asked, name: 'answer' })}</Field></form>)
  await userEvent.fill(input(), draft)
  await settled()
  expect([input().value, new FormData(form()).get('answer'), asked.mock.calls]).toEqual([draft, first, []])
})

test.each(kinds)('$kind: without an app that holds it, it keeps its answer, and a real form sends that', async ({ first, control, choose, next, nextText }) => {
  const sent = vi.fn()
  show(
    <form onSubmit={(event) => { event.preventDefault(); sent(new FormData(event.currentTarget).get('answer')) }}>
      <Field label="Answer">{control({ name: 'answer', required: true })}</Field>
      <Button type="submit">Send</Button>
    </form>,
  )
  await userEvent.click(button('Send'))
  expect([sent.mock.calls, document.activeElement]).toEqual([[], input()])
  await userEvent.keyboard('{Escape}')
  await choose(input())
  await expect.poll(state).toEqual([nextText, next, true])
  await userEvent.click(button('Send'))
  expect(sent.mock.calls).toEqual([[next]])
  expect(first).not.toBe(next)
})

test.each(kinds)('$kind: a disabled one is not sent, and two on a page do not mix', async ({ first, firstText, control, choose, next, nextText }) => {
  show(
    <form>
      <Field label="Answer">{control({ value: first, onValueChange: refuse, name: 'answer' })}</Field>
      <Field label="Other">{control({ defaultValue: first, name: 'other' })}</Field>
      <Field label="Off">{control({ defaultValue: first, name: 'off', disabled: true })}</Field>
    </form>,
  )
  await choose(input('Other'))
  await settled()
  const data = new FormData(form())
  expect([input().value, input('Other').value, data.get('answer'), data.get('other'), data.has('off')]).toEqual([firstText, nextText, first, next, false])
})

test('a day from the calendar that the app refuses leaves the field as it was', async () => {
  for (const [first, text] of [[null, ''], ['2026-01-01', '01/01/2026']] as const) {
    show(<App key={text} first={first} control={kinds[1].control} decide={refuse} />)
    for (const key of ['{ArrowRight}{Enter}', '{ArrowDown}{Enter}']) {
      await press(button('Open the calendar'))
      await expect.poll(() => (document.activeElement as HTMLElement | null)?.dataset.part).toBe('table-cell-trigger')
      await userEvent.keyboard(key)
      await expect.poll(() => document.activeElement).toBe(input())
      await settled()
      expect(state()).toEqual([text, first ?? '', true])
    }
  }
})

test('a combobox marks the answer of the app in its list, not the one it refused', async () => {
  show(<App first="a" control={kinds[0].control} decide={refuseAndRender} />)
  await kinds[0].choose(input())
  await settled()
  await userEvent.click(button('Show people'))
  await expect.poll(options).toHaveLength(3)
  expect(options().filter((option) => option.getAttribute('aria-selected') === 'true').map((option) => option.textContent)).toEqual(['Alice'])
})

test('a combobox does not keep words that are no answer, also when its list was closed before', async () => {
  show(<App first={null} control={kinds[0].control} decide={accept} required />)
  await userEvent.fill(input(), 'Bo')
  await userEvent.keyboard('{Escape}')
  await expect.poll(options).toHaveLength(0)
  // Written, but nothing is chosen, so the form has to wait.
  expect(state()).toEqual(['Bo', '', false])
  await userEvent.tab()
  await expect.poll(state).toEqual(['', '', false])
})

const cities = [{ value: 'akl', label: 'Auckland' }, { value: 'wlg', label: 'Wellington' }, { value: 'chc', label: 'Christchurch' }]
/** An app that gets its options from a server. It puts in a value and the options that it has at that time. */
function City({ first, put, onSend, required, refuses }: { first: string | null; put: (set: (value: string | null, options: typeof cities) => void) => void; onSend: (city: unknown) => void; required?: boolean; refuses?: boolean }) {
  const [now, setNow] = useState({ value: first, options: cities })
  useEffect(() => { put((value, options) => { setNow({ value, options }) }) }, [put])
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSend(new FormData(event.currentTarget).get('answer')) }}>
      <Button type="submit">Send</Button>
      <Field label="Answer"><Combobox name="answer" value={now.value} options={now.options} required={required} labels={finds} onValueChange={(value) => { if (!refuses) setNow({ ...now, value }) }} /></Field>
    </form>
  )
}
const showCity = (props: { first: string | null; required?: boolean; refuses?: boolean }) => {
  const sent = vi.fn()
  let give: (value: string | null, options: typeof cities) => void = () => undefined
  show(<City key={JSON.stringify(props)} {...props} put={(set) => { give = set }} onSend={sent} />)
  /** What a real press of the button sends, or nothing when the browser holds the form back. */
  const send = async () => { sent.mockClear(); await userEvent.click(button('Send')); return sent.mock.calls.flat() as unknown[] }
  return { send, give: async (value: string | null, options: typeof cities) => { give(value, options); await settled() } }
}

test.each([[undefined], [true]])('a combobox whose answer has no words yet shows none and sends none, with required %s', async (required) => {
  const { give, send } = showCity({ first: 'akl', required })
  expect([state(), await send()]).toEqual([['Auckland', 'akl', true], ['akl']])
  // The app has another answer, and waits for its words. Then that fails, and only others come.
  for (const options of [[], cities.slice(0, 1)]) {
    await give('wlg', options)
    expect(state()).toEqual(['', '', !required])
    expect(await send()).toEqual(required ? [] : [''])
  }
  await userEvent.click(button('Show people'))
  await expect.poll(() => options().map((option) => [option.textContent, option.ariaSelected])).toEqual([['Auckland', 'false']])
  await userEvent.keyboard('{Escape}')
  // The answer was only out of sight: with its words it is there again, and stays when a search leaves it out.
  for (const options of [cities, [], cities.slice(0, 1)]) {
    await give('wlg', options)
    expect([state(), await send()]).toEqual([['Wellington', 'wlg', true], ['wlg']])
  }
  await give(null, [])
  expect([state(), await send()]).toEqual([['', '', !required], required ? [] : ['']])
})

test('a combobox without words for its answer takes another one, unless the app refuses it', async () => {
  for (const refuses of [false, true]) {
    const { give, send } = showCity({ first: 'akl', refuses })
    await give('wlg', cities.slice(2))
    await userEvent.fill(input(), 'Chr')
    await expect.poll(options).toHaveLength(1)
    // Written, and no answer yet.
    expect(state()).toEqual(['Chr', '', false])
    await userEvent.click(options()[0] as Element)
    await settled()
    expect([state(), await send()]).toEqual(refuses ? [['', '', true], ['']] : [['Christchurch', 'chc', true], ['chc']])
  }
})

test('a combobox with a first answer of its own sends it only once its words are there', async () => {
  const Own = ({ options }: { options: typeof cities }) => <form><Field label="Answer"><Combobox name="answer" defaultValue="wlg" options={options} labels={finds} /></Field></form>
  show(<Own options={[]} />)
  await settled()
  expect(state()).toEqual(['', '', true])
  show(<Own options={cities} />)
  await settled()
  expect(state()).toEqual(['Wellington', 'wlg', true])
})

test('the list of a combobox goes when it closes, also while the browser draws nothing', async () => {
  show(<App first={null} control={kinds[0].control} decide={accept} />)
  await userEvent.fill(input(), 'Bo')
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(() => options()[0]?.hasAttribute('data-highlighted')).toBe(true)
  const frame = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(0)
  try {
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => [input().value, input().ariaExpanded, options().length]).toEqual(['Bob', 'false', 0])
  } finally { frame.mockRestore() }
})

test('a combobox can be written in from the middle', async () => {
  show(<App first={null} control={kinds[0].control} decide={accept} />)
  await userEvent.fill(input(), 'Crol')
  input().setSelectionRange(1, 1)
  await userEvent.keyboard('a')
  await settled()
  expect([input().value, input().selectionStart]).toEqual(['Carol', 2])
})

test.runIf(server.browser === 'chromium')('a combobox leaves an input method for Chinese alone', async () => {
  const cities = [{ value: 'bj', label: '北京' }, { value: 'sh', label: '上海' }]
  show(<App first="sh" control={(props) => <Combobox options={cities} labels={finds} {...props} />} decide={accept} />)
  await userEvent.clear(input())
  await commands.compose(['b', 'be', 'bei'])
  await settled()
  // The letters stand there and are no answer.
  expect([input().value, input().selectionStart, new FormData(form()).get('answer')]).toEqual(['bei', 3, 'sh'])
  await commands.compose(['bei', 'beij'], '北京')
  await expect.poll(() => options().map((option) => option.textContent)).toEqual(['北京'])
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(() => options()[0]?.hasAttribute('data-highlighted')).toBe(true)
  await userEvent.keyboard('{Enter}')
  await expect.poll(state).toEqual(['北京', 'bj', true])
})

const [person, day] = kinds
/** Words that are written, and what a person does to be done with them: the answer that then stands there. */
const unfinished: [what: string, kind: Kind, written: string, done: string, text: string, answer: string][] = [
  ['a part of a name', person, 'Bo', '{ArrowDown}{Enter}', 'Bob', 'b'],
  ['a whole day', day, '02/03/2026', '{Enter}', '02/03/2026', '2026-03-02'],
  ['no day', day, '', '{Tab}', '', ''],
]

/** A form that the app sends by itself, from its code or with a key. */
function Sending({ onSend, control, decide, first }: { onSend: (answer: unknown) => void; control: Kind['control']; decide: (value: string | null, accept: (value: string | null) => void) => void; first: string | null }) {
  const [value, setValue] = useState(first)
  return (
    <form
      onSubmit={(event) => { event.preventDefault(); onSend(new FormData(event.currentTarget).get('answer')) }}
      onKeyDown={(event) => { if (event.key === 's' && event.ctrlKey) { event.preventDefault(); event.currentTarget.requestSubmit() } }}
    >
      {/* Above, where no list lies over them. */}
      <Button type="submit">Send</Button>
      <Field label="Answer">{control({ value, name: 'answer', onValueChange: (next) => { decide(next, setValue) } })}</Field>
    </form>
  )
}
const ways: [way: string, send: () => unknown][] = [
  ['its code', () => { form().requestSubmit() }],
  ['a key', () => userEvent.keyboard('{Control>}s{/Control}')],
]

test.each(unfinished)('%s, still being written, is never sent as the old answer', async (_, { control, first }, written, done, text, answer) => {
  for (const [way, send] of ways) {
    const [sent, asked] = [vi.fn(), vi.fn()]
    show(<Sending key={way} first={first} control={control} onSend={sent} decide={(next, put) => { asked(next); put(next) }} />)
    if (written) await userEvent.fill(input(), written)
    else await userEvent.clear(input())
    await settled()
    await send()
    // The form has not gone, the browser says why, and the words and the answer of the app are as they were.
    expect([sent.mock.calls, asked.mock.calls, input().value, form().checkValidity(), new FormData(form()).get('answer'), document.activeElement === input()], way).toEqual([[], [], written, false, first, true])
    expect(input().validationMessage, way).not.toBe('')
    for (const key of done.match(/\{\w+\}/g) ?? []) { await userEvent.keyboard(key); await settled() }
    expect(state(), way).toEqual([text, answer, true])
    form().requestSubmit()
    expect([sent.mock.calls, asked.mock.calls], way).toEqual([[[answer]], answer === first ? [] : [[answer || null]]])
  }
})

test.each(kinds)('$kind: the usual button is a way to be done, and sends what is then in sight', async ({ control, first, firstText, kind }) => {
  for (const decide of [accept, refuse]) {
    const sent = vi.fn()
    show(<Sending key={decide.name} first={first} control={control} onSend={sent} decide={decide} />)
    await userEvent.fill(input(), kind === 'DatePicker' ? '02/03/2026' : 'Bo')
    await userEvent.click(button('Send'))
    const [text, answer] = kind === 'DatePicker' && decide === accept ? ['02/03/2026', '2026-03-02'] : [firstText, first]
    expect([input().value, sent.mock.calls], decide.name).toEqual([text, [[answer]]])
  }
})

test('a combobox keeps the words while a person presses its list or its button', async () => {
  show(<App first="a" control={person.control} decide={accept} />)
  await userEvent.fill(input(), 'Bo')
  await expect.poll(options).toHaveLength(1)
  await userEvent.click(options()[0] as Element)
  await expect.poll(state).toEqual(['Bob', 'b', true])
  await userEvent.fill(input(), 'Car')
  await expect.poll(options).toHaveLength(1)
  await userEvent.click(button('Show people'))
  await settled()
  expect(input().value).toBe('Car')
})

test('Enter on words that are no answer is for the combobox, and only the next one for the form', async () => {
  const sent = vi.fn()
  show(<Sending first="a" control={person.control} onSend={sent} decide={accept} />)
  await userEvent.fill(input(), 'Bo')
  await userEvent.keyboard('{Escape}')
  await expect.poll(options).toHaveLength(0)
  await userEvent.keyboard('{Enter}')
  await settled()
  expect([input().value, sent.mock.calls]).toEqual(['Alice', []])
  await userEvent.keyboard('{Enter}')
  expect(sent.mock.calls).toEqual([['a']])
})
