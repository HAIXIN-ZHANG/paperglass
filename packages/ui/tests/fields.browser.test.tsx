import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button, CodeField, Combobox, DatePicker, Dialog, Field, FileUpload, NumberField, PasswordField, SegmentedControl, Slider, TagsField } from '../src/index.ts'
import { button, press, show } from './browser.ts'

const form = () => document.querySelector('form') as HTMLFormElement
const sent = (name: string) => new FormData(form()).getAll(name)
const field = (name: string) => page.getByLabelText(name, { exact: true }).element() as HTMLInputElement
const said = (element: Element) => (element.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')
const covers = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return element.contains(document.elementFromPoint(left + width / 2, top + height / 2))
}

const cities = [{ value: 'syd', label: 'Sydney' }, { value: 'mel', label: 'Melbourne' }, { value: 'per', label: 'Perth', disabled: true }, { value: 'zrh', label: 'Zürich' }]
const finds = { open: 'Show cities', empty: 'No city fits', results: (count: number) => `${count} cities` }
const option = (name: string) => page.getByRole('option', { name }).query() as HTMLElement | null
const options = () => page.getByRole('option').elements().map((element) => element.textContent)

test('a combobox finds an answer by a part of its words, and the form gets its value', async () => {
  const changed = vi.fn()
  show(<form><Field label="City" error="Choose one."><Combobox options={cities} name="city" labels={finds} onValueChange={changed} /></Field></form>)
  const input = field('City')
  expect([input.getAttribute('role'), said(input), input.getAttribute('aria-invalid')]).toEqual(['combobox', 'Choose one.', 'true'])
  await userEvent.click(input)
  await expect.poll(options).toEqual(['Sydney', 'Melbourne', 'Perth', 'Zürich'])
  await userEvent.type(input, 'zu')
  await expect.poll(options).toEqual(['Zürich'])
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.poll(() => changed.mock.calls).toEqual([['zrh']])
  expect([input.value, sent('city')]).toEqual(['Zürich', ['zrh']])
  await userEvent.click(button('Show cities'))
  await expect.poll(options).toHaveLength(4)
  expect(option('Zürich')?.getAttribute('aria-selected')).toBe('true')
})

test('a combobox says when nothing fits, and what a person made up does not stay', async () => {
  show(<><Field label="City"><Combobox options={cities} labels={finds} defaultValue="syd" /></Field><Button>Next</Button></>)
  const input = field('City')
  expect(input.value).toBe('Sydney')
  await userEvent.fill(input, 'Atlantis')
  const nothing = () => page.getByText('No city fits').elements().find((element) => element.className !== '')
  await expect.poll(() => { const found = nothing(); return found !== undefined && covers(found) }).toBe(true)
  // The list lies over the button here, so a keyboard goes on.
  await userEvent.tab()
  await expect.poll(() => input.value).toBe('Sydney')
})

test('in a dialog the list lies over it, and Escape closes one after the other', async () => {
  const App = () => {
    const [open, setOpen] = useState(true)
    return <Dialog open={open} onOpenChange={setOpen} title="Address" closeLabel="Close"><Field label="City"><Combobox options={cities} labels={finds} /></Field></Dialog>
  }
  show(<App />)
  await userEvent.click(field('City'))
  await expect.poll(() => option('Zürich') !== null && covers(option('Zürich') as HTMLElement)).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect.poll(options).toEqual([])
  expect(document.querySelector('dialog')?.open).toBe(true)
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.querySelector('dialog')).toBe(null)
})

const calendar = { open: 'Open the calendar', calendar: 'Calendar', previous: 'Earlier', next: 'Later', wider: 'Choose a month or a year' }
const day = (name: string) => page.getByRole('button', { name }).query() as HTMLElement | null

test('a day can be written or chosen, and the app gets it in one form in every language', async () => {
  const changed = vi.fn()
  show(<form><Field label="Delivery"><DatePicker locale="en-GB" name="day" defaultValue="2026-12-30" min="2026-12-10" labels={calendar} onValueChange={changed} /></Field></form>)
  const input = field('Delivery')
  expect([input.value, sent('day')]).toEqual(['30/12/2026', ['2026-12-30']])
  await press(button('Open the calendar'))
  await expect.poll(() => day('Tuesday, 15 December 2026') ?? day('Tuesday 15 December 2026')).toBeTruthy()
  const early = page.getByRole('button', { name: /9 December 2026/ }).elements().find((element) => element.textContent === '9')
  expect(early?.getAttribute('aria-disabled')).toBe('true')
  await userEvent.click(page.getByRole('button', { name: /15 December 2026/ }))
  await expect.poll(() => changed.mock.calls).toEqual([['2026-12-15']])
  await expect.poll(() => [input.value, sent('day')]).toEqual(['15/12/2026', ['2026-12-15']])
  await userEvent.fill(input, '01/02/2027')
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => sent('day')).toEqual(['2027-02-01'])
})

test('the calendar goes to other months and years, moves with the arrow keys, and gives the focus back', async () => {
  show(<Field label="Delivery"><DatePicker locale="en-GB" defaultValue="2026-12-30" labels={calendar} /></Field>)
  await press(button('Open the calendar'))
  await expect.poll(() => (document.activeElement as HTMLElement | null)?.dataset.value).toBe('2026-12-30')
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect.poll(() => (document.activeElement as HTMLElement | null)?.dataset.value).toBe('2027-01-01')
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => page.getByRole('grid').elements()).toHaveLength(0)
  await expect.poll(() => document.activeElement).toBe(button('Open the calendar'))
})

test('tags come with Enter or a comma, go with Backspace, and are sent one by one', async () => {
  const changed = vi.fn()
  const labels = { remove: (tag: string) => `Remove ${tag}`, added: (tag: string) => `Added ${tag}`, removed: (tag: string) => `Removed ${tag}`, selected: (tag: string) => `${tag}, press Delete` }
  show(<form><Field label="Labels" description="Up to three."><TagsField name="label" defaultValue={['cup']} labels={labels} onValueChange={changed} /></Field></form>)
  const input = field('Labels')
  expect(said(input)).toBe('Up to three.')
  await userEvent.click(input)
  await userEvent.keyboard('plate{Enter}jug,')
  await expect.poll(() => sent('label')).toEqual(['cup', 'plate', 'jug'])
  await userEvent.keyboard('{Backspace}')
  await expect.poll(() => document.querySelector('[data-highlighted]')?.textContent).toBe('jug')
  await userEvent.keyboard('{Backspace}')
  await expect.poll(() => sent('label')).toEqual(['cup', 'plate'])
  await userEvent.click(button('Remove cup'))
  await expect.poll(() => changed.mock.calls.at(-1)).toEqual([['plate']])
})

test('the buttons of a number tell the app, and stay between the ends', async () => {
  const changed = vi.fn()
  show(<form><Field label="Cups"><NumberField name="cups" defaultValue={2} min={1} max={3} labels={{ less: 'Fewer', more: 'More' }} onChange={(event) => { changed(event.target.value) }} /></Field></form>)
  await userEvent.click(button('More'))
  await userEvent.click(button('More'))
  expect([sent('cups'), changed.mock.calls]).toEqual([['3'], [['3']]])
  await userEvent.click(button('Fewer'))
  expect(field('Cups').value).toBe('2')
  form().reset()
  expect(field('Cups').value).toBe('2')
})

test('a password can be looked at, and the button keeps its name', async () => {
  show(<Field label="Password"><PasswordField showLabel="Show the password" autoComplete="current-password" defaultValue="clay" /></Field>)
  expect(field('Password').type).toBe('password')
  await userEvent.click(button('Show the password'))
  expect([field('Password').type, button('Show the password').getAttribute('aria-pressed')]).toEqual(['text', 'true'])
})

test('a code is one field that a phone can fill in, and its letters stand still', async () => {
  show(<form><Field label="Code"><CodeField name="code" /></Field></form>)
  const input = field('Code')
  expect([input.autocomplete, input.inputMode]).toEqual(['one-time-code', 'numeric'])
  await userEvent.type(input, '1234567')
  expect([sent('code'), input.scrollLeft]).toEqual([['123456'], 0])
})

test('a slider moves with the keyboard, and its line follows the app and the form', async () => {
  const part = () => Number(field('Distance').style.getPropertyValue('--pg-slider-part'))
  const Held = ({ far }: { far: number }) => <Field label="Distance"><Slider value={far} onChange={() => undefined} min={10} max={20} /></Field>
  show(<form><Field label="Distance"><Slider defaultValue={5} max={10} /></Field></form>)
  expect(part()).toBe(0.5)
  field('Distance').focus()
  await userEvent.keyboard('{ArrowRight}')
  expect([field('Distance').value, part()]).toEqual(['6', 0.6])
  form().reset()
  await expect.poll(part).toBe(0.5)
  show(<Held far={10} />)
  expect(part()).toBe(0)
  show(<Held far={15} />)
  expect(part()).toBe(0.5)
})

test('a segmented control is one question: the arrow keys move it and the form gets it', async () => {
  const changed = vi.fn()
  show(<form><SegmentedControl label="View" name="view" defaultValue="list" options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }]} onValueChange={changed} /></form>)
  expect(page.getByRole('radiogroup', { name: 'View' }).elements()).toHaveLength(1)
  ;(page.getByRole('radio', { name: 'List' }).element() as HTMLElement).focus()
  await userEvent.keyboard('{ArrowRight}')
  expect([sent('view'), changed.mock.calls]).toEqual([['grid'], [['grid']]])
})

test('files are held, listed, sent with the form, turned away and taken off', async () => {
  const changed = vi.fn()
  const refused = vi.fn()
  show(
    <form>
      <Field label="Photos">
        <FileUpload name="photo" maxFiles={2} accept={['image/png']} onFilesChange={(files) => { changed(files.map(({ name }) => name)) }} onReject={(files) => { refused(files.map(({ name }) => name)) }} labels={{ choose: 'Choose files', remove: (name) => `Remove ${name}` }}><p>PNG, up to two.</p></FileUpload>
      </Field>
    </form>,
  )
  expect(said(button('Choose files'))).toContain('PNG, up to two.')
  const input = field('Photos')
  expect(input.type).toBe('file')
  await userEvent.upload(input, new File(['a'], 'cup.png', { type: 'image/png' }))
  await expect.poll(() => changed.mock.calls.at(-1)).toEqual([['cup.png']])
  expect((sent('photo')[0] as File).name).toBe('cup.png')
  await userEvent.upload(input, new File(['a'], 'cup.txt', { type: 'text/plain' }))
  await expect.poll(() => refused.mock.calls).toEqual([[['cup.txt']]])
  await userEvent.click(button('Remove cup.png'))
  await expect.poll(() => changed.mock.calls.at(-1)).toEqual([[]])
})

test('a server writes every field, with the name of its Field', () => {
  const html = renderToString(
    <>
      <Field label="City"><Combobox id="city" options={cities} defaultValue="mel" labels={finds} /></Field>
      <Field label="Day"><DatePicker id="day" locale="en-GB" defaultValue="2026-12-30" labels={calendar} /></Field>
      <Field label="Far"><Slider id="far" defaultValue={25} /></Field>
    </>,
  )
  for (const part of ['for="city"', 'id="city"', 'value="Melbourne"', 'for="day"', 'id="day"', 'value="30/12/2026"', '--pg-slider-part:0.25']) expect(html).toContain(part)
})

test('Escape in a field that has nothing to close belongs to the dialog', async () => {
  const labels = { remove: String, added: String, removed: String, selected: String }
  const closed = vi.fn()
  show(<Dialog open onOpenChange={closed} title="Product" closeLabel="Close"><Field label="Labels"><TagsField labels={labels} /></Field></Dialog>)
  field('Labels').focus()
  await userEvent.keyboard('{Escape}')
  expect(closed).toHaveBeenCalledWith(false)
})
