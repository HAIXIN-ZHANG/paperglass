import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button, DatePicker, Dialog, Field } from '../src/index.ts'
import { button, press, show } from './browser.ts'

const labels = { open: 'Open the calendar', calendar: 'Calendar', previous: 'Earlier', next: 'Later', wider: 'Choose a month or a year' }
const input = (name = 'Day') => page.getByLabelText(name, { exact: true }).element() as HTMLInputElement
const form = () => document.querySelector('form') as HTMLFormElement
const sent = () => new FormData(form()).get('day')
const settled = () => new Promise((done) => { setTimeout(done, 80) })
const leave = async () => { await userEvent.click(page.getByText('Elsewhere')); await settled() }

interface Case { locale?: string; first?: string; min?: string; max?: string; required?: boolean; held?: boolean }
const asked = vi.fn()
function Example({ locale = 'en-GB', first, held, ...props }: Case) {
  const [day, setDay] = useState<string | null>(first ?? null)
  const holds = held ? { value: day, onValueChange: (next: string | null) => { asked(next); setDay(next) } } : { defaultValue: first, onValueChange: asked }
  return (
    <form onSubmit={(event) => { event.preventDefault(); submitted(sent()) }}>
      <Field label="Day"><DatePicker locale={locale} name="day" labels={labels} {...holds} {...props} /></Field>
      <p>Elsewhere</p>
      <Button type="submit">Send</Button>
    </form>
  )
}
const submitted = vi.fn()
const start = (props: Case) => {
  asked.mockClear()
  submitted.mockClear()
  show(<Example key={JSON.stringify(props)} {...props} />)
}

const wrong: [what: string, written: string, props: Case][] = [
  ['no day at all', 'xyz', {}],
  ['the 31st of February', '31/02/2025', {}],
  ['the 29th of February in a year without it', '29/02/2025', {}],
  ['a month too many', '10/13/2026', {}],
  ['a part of a day', '31/12', {}],
  ['three figures of a year', '31/12/202', {}],
  ['words around a day', 'about 12/12/2026', {}],
  ['too late', '05/06/2027', { max: '2026-12-31' }],
  ['too early', '01/01/2025', { min: '2026-01-01' }],
  ['the other order', '12/31/2026', {}],
  ['the other order in America', '31/12/2026', { locale: 'en-US' }],
]

test.each(wrong)('%s is not a day: it stays in sight, is not sent, and holds the form back', async (_, written, props) => {
  for (const held of [false, true]) for (const first of [undefined, '2026-03-04']) for (const required of [false, true]) {
    start({ ...props, held, first, required })
    await userEvent.fill(input(), written)
    await leave()
    const where = JSON.stringify({ held, first, required })
    expect([input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid')], where).toEqual([written, '', false, 'true'])
    // The app hears that there is no day any more, and never of a day that nobody wrote.
    expect(asked.mock.calls, where).toEqual(first ? [[null]] : [])
    expect(input().validationMessage, where).not.toBe('')
    await userEvent.click(button('Send'))
    expect([submitted.mock.calls, document.activeElement], where).toEqual([[], input()])
  }
})

const right: [what: string, written: string, day: string, shown: string, props: Case][] = [
  ['a day', '17/01/2026', '2026-01-17', '17/01/2026', {}],
  ['without the noughts', '7/1/2026', '2026-01-07', '07/01/2026', {}],
  ['a short year', '7.1.26', '2026-01-07', '07/01/2026', {}],
  ['the 29th of February in a year that has it', '29/02/2028', '2028-02-29', '29/02/2028', {}],
  ['the first day that is allowed', '10/12/2026', '2026-12-10', '10/12/2026', { min: '2026-12-10', max: '2026-12-31' }],
  ['the last day that is allowed', '31/12/2026', '2026-12-31', '31/12/2026', { min: '2026-12-10', max: '2026-12-31' }],
  ['the form for every language', '2026-12-31', '2026-12-31', '31/12/2026', {}],
  ['in America', '12/31/2026', '2026-12-31', '12/31/2026', { locale: 'en-US' }],
  ['in Germany', '31.12.2026', '2026-12-31', '31.12.2026', { locale: 'de-DE' }],
  ['in China', '2026/12/31', '2026-12-31', '2026/12/31', { locale: 'zh-CN' }],
  ['in Thailand, with its own year', '31/12/2569', '2026-12-31', '31/12/2569', { locale: 'th-TH' }],
]

test.each(right)('%s is a day', async (_, written, day, shown, props) => {
  for (const held of [false, true]) {
    start({ ...props, held, required: true })
    await userEvent.fill(input(), written)
    await leave()
    expect([input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid'), asked.mock.calls]).toEqual([shown, day, true, null, [[day]]])
    await userEvent.click(button('Send'))
    expect(submitted.mock.calls).toEqual([[day]])
  }
})

test('a wrong day can be put right by hand, in the calendar, or by taking it away', async () => {
  start({ first: '2026-03-04', max: '2026-12-31' })
  await userEvent.fill(input(), '31/02/2026')
  await userEvent.keyboard('{Enter}')
  await settled()
  expect([input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid')]).toEqual(['31/02/2026', '', false, 'true'])
  await userEvent.fill(input(), '28/02/2026')
  // A day again, but not taken yet: the form would send none.
  expect([form().checkValidity(), sent()]).toEqual([false, ''])
  await leave()
  expect([input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid')]).toEqual(['28/02/2026', '2026-02-28', true, null])

  await userEvent.fill(input(), '31/02/2026')
  await press(button('Open the calendar'))
  await expect.poll(() => (document.activeElement as HTMLElement | null)?.dataset.value).toBe('2026-02-28')
  expect(document.querySelector('[data-selected]')).toBe(null)
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => [input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid')]).toEqual(['28/02/2026', '2026-02-28', true, null])

  await userEvent.fill(input(), 'xyz')
  await leave()
  await userEvent.clear(input())
  await leave()
  expect([input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid')]).toEqual(['', '', true, null])
})

test('taking a day away tells the app once, and a required one is then missing', async () => {
  for (const held of [false, true]) {
    start({ first: '2026-03-04', required: true, held })
    await userEvent.clear(input())
    await leave()
    expect([input().value, sent(), form().checkValidity(), asked.mock.calls]).toEqual(['', '', false, [[null]]])
  }
})

test('a day of the app that is too late stays that day, and the form waits, as with the date input of a browser', () => {
  show(<form><Field label="Day"><DatePicker locale="en-GB" name="day" labels={labels} value="2027-03-04" onValueChange={asked} max="2026-12-31" /></Field></form>)
  expect([input().value, sent(), form().checkValidity()]).toEqual(['04/03/2027', '2027-03-04', false])
})

test('a wrong day is looked at again when the app allows more', async () => {
  const Example = ({ max }: { max: string }) => <form><Field label="Day"><DatePicker locale="en-GB" name="day" labels={labels} max={max} /></Field><p>Elsewhere</p></form>
  show(<Example max="2026-12-31" />)
  await userEvent.fill(input(), '05/06/2027')
  await leave()
  expect([sent(), form().checkValidity()]).toEqual(['', false])
  show(<Example max="2027-12-31" />)
  // Nothing is sent yet, so the form still waits.
  expect([sent(), form().checkValidity()]).toEqual(['', false])
  await userEvent.click(input())
  await leave()
  expect([input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid')]).toEqual(['05/06/2027', '2027-06-05', true, null])
})

/** The marks that some languages put into a day are not seen, so they are written here too. */
test.each(['en-GB', 'en-US', 'de-DE', 'zh-CN', 'ko-KR', 'bg-BG', 'ar-EG', 'fa-IR', 'th-TH'])('in %s every day can be written the way it is shown', async (locale) => {
  for (const day of ['2024-02-29', '2026-01-31', '2026-06-30', '1999-12-31']) {
    show(<form><Field label="Day"><DatePicker key={day} locale={locale} name="day" labels={labels} defaultValue={day} /></Field><p>Elsewhere</p></form>)
    const shown = input().value
    await userEvent.clear(input())
    await leave()
    expect(sent()).toBe('')
    await userEvent.fill(input(), shown)
    await leave()
    expect([input().value, sent(), form().checkValidity()]).toEqual([shown, day, true])
  }
})

test('a day that is pasted counts the same', async () => {
  start({ first: '2026-03-04' })
  await userEvent.fill(input('Day'), '05/03/2026')
  input().select()
  await userEvent.cut()
  await userEvent.paste()
  await leave()
  expect([input().value, sent()]).toEqual(['05/03/2026', '2026-03-05'])
})

test('the calendar follows what is written', async () => {
  start({ first: '2026-03-04' })
  await userEvent.fill(input(), '12/08/2027')
  await press(button('Open the calendar'))
  await expect.poll(() => (document.activeElement as HTMLElement | null)?.dataset.value).toBe('2027-08-12')
})

const day = () => document.activeElement as HTMLElement
const panel = () => page.getByRole('application').elements()[0] as HTMLElement | undefined ?? document.querySelector('[data-scope="date-picker"][data-part="content"]') as HTMLElement
/** The whole of the day with the focus lies in the part of the calendar that is in sight, and a press would reach it. */
const inSight = () => {
  const [cell, box] = [day().getBoundingClientRect(), panel().getBoundingClientRect()]
  const hit = (x: number, y: number) => day().contains(document.elementFromPoint(x, y))
  const [x, y] = [cell.left + cell.width / 2, cell.top + cell.height / 2]
  return cell.top >= box.top && cell.bottom <= box.bottom + 0.5 && cell.left >= box.left && cell.right <= box.right + 0.5 && hit(x, y) && hit(x, y - cell.height / 4) && hit(x, y + cell.height / 4)
}

test.each([[1024, 768, 100], [1024, 768, 200], [320, 400, 100], [320, 400, 200]])('on %i × %i with text at %i %, the day with the focus is always in sight', async (width, height, size) => {
  const [wide, high] = [window.innerWidth, window.innerHeight]
  await page.viewport(width, height)
  document.documentElement.style.fontSize = `${size}%`
  try {
    const field = <Field label="Day"><DatePicker locale="en-GB" labels={labels} defaultValue="2026-12-01" /></Field>
    for (const inDialog of [true, false]) {
      show(inDialog ? <Dialog key="dialog" open onOpenChange={() => undefined} title="Order" closeLabel="Close">{field}<p style={{ height: 600 }} /></Dialog> : <div key="page">{field}<p style={{ height: 1200 }} /></div>)
      await press(button('Open the calendar'))
      await expect.poll(() => day().dataset.value).toBe('2026-12-01')
      await expect.poll(inSight).toBe(true)
      const around = [window.scrollY, document.querySelector('dialog')?.scrollTop, document.querySelector('dialog > div')?.scrollTop]
      for (const [key, value] of [['End', '2026-12-31'], ['Home', '2026-12-01'], ['ArrowDown', '2026-12-08'], ['ArrowRight', '2026-12-09'], ['End', '2026-12-31'], ['ArrowRight', '2027-01-01'], ['ArrowLeft', '2026-12-31'], ['ArrowDown', '2027-01-07'], ['PageDown', '2027-02-07'], ['End', '2027-02-28'], ['PageUp', '2027-01-28'], ['ArrowUp', '2027-01-21']] as const) {
        await userEvent.keyboard(`{${key}}`)
        await expect.poll(() => day().dataset.value).toBe(value)
        await expect.poll(() => [key, inDialog, inSight()]).toEqual([key, inDialog, true])
      }
      expect([window.scrollY, document.querySelector('dialog')?.scrollTop, document.querySelector('dialog > div')?.scrollTop]).toEqual(around)
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => document.activeElement).toBe(button('Open the calendar'))
    }
  } finally {
    document.documentElement.style.fontSize = ''
    await page.viewport(wide, high)
  }
})

/** The field of `Example` with an app that changes the language while a person writes. */
const inLanguage = (locale: string, props: Case = {}) => { show(<Example key="language" locale={locale} {...props} />) }
const answer = () => [input().value, sent(), form().checkValidity(), input().getAttribute('aria-invalid'), asked.mock.calls]
const from2026 = '2026-01-01'

test.each([
  ['a day that both languages read', 'en-GB', 'en-US', '02/03/2026', '03/02/2026', '2026-03-02'],
  ['the same the other way round', 'en-US', 'en-GB', '02/03/2026', '03/02/2026', '2026-02-03'],
  ['a day that only the first one reads', 'en-GB', 'en-US', '25/03/2026', '03/25/2026', '2026-03-25'],
  ['the form for every language', 'en-GB', 'en-US', '2026-03-02', '03/02/2026', '2026-03-02'],
])('%s, from %s to %s, stays the day that was meant', async (_, from, to, written, shown, day) => {
  for (const held of [false, true]) {
    asked.mockClear()
    show(null)
    inLanguage(from, { first: from2026, held })
    await userEvent.fill(input(), written)
    inLanguage(to, { first: from2026, held })
    await settled()
    // The words are those of the person until they have finished, and the old day is not sent for them.
    expect.soft([input().value, asked.mock.calls, form().checkValidity(), document.activeElement === input()]).toEqual([written, [], false, true])
    await leave()
    expect(answer()).toEqual([shown, day, true, null, [[day]]])
  }
})

test.each([
  ['a part of a day', 'en-GB', 'en-US', '02/03'],
  ['no day at all', 'en-GB', 'en-US', 'xyz'],
  ['a day that only the second one reads', 'en-US', 'en-GB', '25/03/2026'],
])('%s does not become a day with another language', async (_, from, to, written) => {
  asked.mockClear()
  inLanguage(from, { first: from2026 })
  await userEvent.fill(input(), written)
  inLanguage(to, { first: from2026 })
  await leave()
  expect(answer()).toEqual([written, '', false, 'true', [[null]]])
  // What is written anew is read in the language of now.
  await userEvent.fill(input(), to === 'en-US' ? '12/31/2026' : '31/12/2026')
  await leave()
  expect(answer().slice(1, 4)).toEqual(['2026-12-31', true, null])
})

test('the app puts in another day while a person writes and the language changes', async () => {
  const Held = ({ locale, day }: { locale: string; day: string | null }) => <form><Field label="Day"><DatePicker locale={locale} name="day" labels={labels} value={day} onValueChange={asked} /></Field><p>Elsewhere</p></form>
  for (const [day, shown] of [['2026-05-06', '05/06/2026'], [null, '']] as const) {
    asked.mockClear()
    show(null)
    show(<Held locale="en-GB" day={from2026} />)
    await userEvent.fill(input(), '02/03/2026')
    show(<Held locale="en-US" day={day} />)
    await settled()
    expect([input().value, sent(), form().checkValidity()]).toEqual([shown, day ?? '', true])
    await leave()
    expect(answer()).toEqual([shown, day ?? '', true, null, []])
  }
})

/** As a person does it: with the keys, and with the undo of the browser itself. */
const rewrite = async (words: string) => { input().select(); await userEvent.keyboard(words) }
/** Safari takes a moment, and may need more than one step for what was written key by key. */
const goTo = async (step: 'undo' | 'redo', words: string) => {
  for (let steps = 0; steps < 12; steps++) {
    document.execCommand(step)
    await settled()
    if (input().value === words) return
  }
}

test('undo and redo bring back the day that was meant, and not only its words, when the language has changed', async () => {
  for (const held of [false, true]) {
    asked.mockClear()
    show(null)
    inLanguage('en-GB', { first: from2026, held })
    input().focus()
    await rewrite('02/03/2026')
    inLanguage('en-US', { first: from2026, held })
    await settled()
    await rewrite('04/05/2026')
    await goTo('undo', '02/03/2026')
    // Not taken yet, so the form waits and the app hears nothing.
    expect.soft([input().value, form().checkValidity(), asked.mock.calls]).toEqual(['02/03/2026', false, []])
    await userEvent.tab()
    await settled()
    expect.soft(answer(), 'undo').toEqual(['03/02/2026', '2026-03-02', true, null, [['2026-03-02']]])

    show(null)
    asked.mockClear()
    inLanguage('en-GB', { first: from2026, held })
    input().focus()
    await rewrite('02/03/2026')
    inLanguage('en-US', { first: from2026, held })
    await settled()
    await rewrite('04/05/2026')
    await goTo('undo', '02/03/2026')
    await goTo('redo', '04/05/2026')
    await leave()
    expect.soft(answer(), 'redo').toEqual(['04/05/2026', '2026-04-05', true, null, [['2026-04-05']]])
  }
})

test('words that were written in both languages are not guessed at after an undo', async () => {
  asked.mockClear()
  inLanguage('en-GB', { first: from2026 })
  input().focus()
  await rewrite('02/03/2026')
  inLanguage('en-US', { first: from2026 })
  await settled()
  await rewrite('02/03/2026')
  await rewrite('04/05/2026')
  await goTo('undo', '02/03/2026')
  await leave()
  expect(answer()).toEqual(['02/03/2026', '', false, 'true', [[null]]])
  input().focus()
  await rewrite('02/03/2026')
  await leave()
  expect(answer().slice(0, 4)).toEqual(['02/03/2026', '2026-02-03', true, null])
})

test('when the browser does not say what it has put in, a day that the languages read differently is not guessed at', async () => {
  const fillIn = (words: string) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input(), words)
    input().dispatchEvent(new Event('input', { bubbles: true }))
  }
  for (const [words, shown, day] of [['04/05/2026', '04/05/2026', ''], ['2026-05-04', '05/04/2026', '2026-05-04']] as const) {
    show(null)
    inLanguage('en-GB', { first: from2026 })
    await userEvent.fill(input(), '02/03/2026')
    inLanguage('en-US', { first: from2026 })
    await settled()
    fillIn(words)
    await leave()
    expect(answer().slice(0, 3)).toEqual([shown, day, day !== ''])
  }
})
