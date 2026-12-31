import { useEffect, useState } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Button, Field, FileUpload } from '../src/index.ts'
import { button, show } from './browser.ts'

const form = () => document.querySelector('form') as HTMLFormElement
const choose = (name: string) => page.getByRole('button', { name: 'Choose files' }).elements()[name === 'Photos' ? 0 : 1] as HTMLButtonElement
const native = (name: string) => page.getByLabelText(name, { exact: true }).elements().find((element) => (element as HTMLInputElement).type === 'file') as HTMLInputElement
const said = (element: Element) => (element.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')
const png = (name: string) => new File(['a'], name, { type: 'image/png' })
const names = (part: string) => new FormData(form()).getAll(part).map((file) => (file as File).name)

const sent = vi.fn()
function Example({ disabled }: { disabled?: boolean }) {
  const [error, setError] = useState<string>()
  const upload = (name: string) => <FileUpload name={name} required disabled={disabled} maxFiles={2} accept={['image/png']} onReject={() => { setError('Only PNG.') }} labels={{ choose: 'Choose files', remove: (file) => `Remove ${file}` }}>PNG, up to two.</FileUpload>
  return (
    <form onSubmit={(event) => { event.preventDefault(); sent() }}>
      <Field label="Photos" description="Of the front." error={error}>{upload('photo')}</Field>
      <Field label="Papers" error="Still missing.">{upload('paper')}</Field>
      <Button type="submit">Send</Button>
    </form>
  )
}

/** The focus is on the button of this one, a person can see it, and nothing hides it from a screen reader. */
const holdsFocus = (name: string) => {
  expect(document.activeElement).toBe(choose(name))
  expect(choose(name).closest('[aria-hidden="true"]')).toBe(null)
  const { outlineStyle, outlineWidth } = getComputedStyle(choose(name))
  expect([outlineStyle, outlineWidth]).toEqual(['solid', '2px'])
}

test('a form without its files does not go, and the focus is on the button that is in sight', async () => {
  sent.mockClear()
  show(<Example />)
  await userEvent.click(button('Send'))
  expect(sent).not.toHaveBeenCalled()
  holdsFocus('Photos')
  expect(said(choose('Photos'))).toBe('Photos PNG, up to two. Of the front.')
  expect(choose('Photos').getAttribute('aria-invalid')).toBe(null)

  await userEvent.upload(native('Photos'), png('cup.png'))
  await expect.poll(() => names('photo')).toEqual(['cup.png'])
  // Now the second one is missing, with the words of its own field.
  await userEvent.click(button('Send'))
  expect(sent).not.toHaveBeenCalled()
  holdsFocus('Papers')
  expect(said(choose('Papers'))).toBe('Papers PNG, up to two. Still missing.')
  expect(choose('Papers').getAttribute('aria-invalid')).toBe('true')

  await userEvent.upload(native('Papers'), [png('one.png'), png('two.png')])
  await expect.poll(() => names('paper')).toEqual(['one.png', 'two.png'])
  await userEvent.click(button('Send'))
  expect(sent).toHaveBeenCalledOnce()

  await userEvent.click(button('Remove cup.png'))
  await expect.poll(() => native('Photos').files?.length).toBe(0)
  await userEvent.click(button('Send'))
  expect(sent).toHaveBeenCalledOnce()
  holdsFocus('Photos')
})

test('a file that is turned away is not there, and its error is said by the same button', async () => {
  show(<Example />)
  await userEvent.upload(native('Photos'), new File(['a'], 'cup.txt', { type: 'text/plain' }))
  await expect.poll(() => said(choose('Photos'))).toBe('Photos PNG, up to two. Only PNG. Of the front.')
  expect(choose('Photos').getAttribute('aria-invalid')).toBe('true')
  expect(form().checkValidity()).toBe(false)
})

test('the keyboard stops once at each, and a disabled one is passed over and not asked for', async () => {
  show(<Example />)
  choose('Photos').focus()
  await userEvent.tab()
  expect(document.activeElement).toBe(choose('Papers'))
  sent.mockClear()
  show(<Example disabled />)
  expect([choose('Photos').disabled, form().checkValidity()]).toEqual([true, true])
  await userEvent.click(button('Send'))
  expect(sent).toHaveBeenCalledOnce()
})

const labels = { choose: 'Choose files', remove: (file: string) => `Remove ${file}` }
/** What a screen reader says about each of the two buttons after their name, which is the same. Every id leads to something. */
const both = () => ['Photos', 'Papers'].map((name) => {
  const ids = (choose(name).getAttribute('aria-describedby') ?? '').split(' ')
  expect(ids.map((id) => document.querySelectorAll(`[id="${id}"]`).length)).toEqual(ids.map(() => 1))
  return said(choose(name))
})

test('the button says the label of its field, also one that comes later, changes or goes', async () => {
  const Two = ({ label }: { label?: string }) => (
    <form>
      <Field label={label} description="Of both sides." error={label === 'Passport' ? 'Too dark.' : undefined}><FileUpload required labels={labels}>PNG.</FileUpload></Field>
      <Field label="Papers"><FileUpload labels={labels}>PDF.</FileUpload></Field>
      <Button type="submit">Send</Button>
    </form>
  )
  const steps: [label: string | undefined, first: string][] = [
    ['', 'PNG. Of both sides.'], ['Proof of identity', 'Proof of identity PNG. Of both sides.'], ['Passport', 'Passport PNG. Too dark. Of both sides.'],
    [undefined, 'PNG. Of both sides.'], ['Proof of identity', 'Proof of identity PNG. Of both sides.'],
  ]
  for (const [label, first] of steps) {
    show(<Two label={label} />)
    await expect.poll(both, { message: String(label) }).toEqual([first, 'Papers PDF.'])
  }
  await userEvent.click(button('Send'))
  holdsFocus('Photos')
})

test('the button says a label from outside, also when only that label is put in, replaced or taken away', async () => {
  let put: (label: { key: string; text: string; id?: string } | undefined) => void = () => undefined
  // It has a state of its own, so the upload does not render again with it.
  const Label = () => {
    const [label, setLabel] = useState<Parameters<typeof put>[0]>({ key: 'a', text: 'Photos' })
    useEffect(() => { put = setLabel }, [])
    return label && <label key={label.key} htmlFor="proof" id={label.id}>{label.text}</label>
  }
  show(
    <form>
      <Label /><p id="hint">Of both sides.</p>
      <FileUpload id="proof" required aria-describedby="hint" labels={labels}>PNG.</FileUpload>
      <Field label="Papers"><FileUpload labels={labels}>PDF.</FileUpload></Field>
      <Button type="submit">Send</Button>
    </form>,
  )
  await expect.poll(both).toEqual(['Photos PNG. Of both sides.', 'Papers PDF.'])
  for (const label of [{ key: 'b', text: 'Proof of identity' }, { key: 'c', text: 'Passport', id: 'own' }, { key: 'c', text: 'Passport', id: 'other' }, undefined, { key: 'd', text: 'Visa' }]) {
    put(label)
    // An id of the app stays.
    if (label?.id) await expect.poll(() => document.querySelector('label')?.id).toBe(label.id)
    await expect.poll(both, { message: label?.text }).toEqual([[label?.text, 'PNG. Of both sides.'].filter(Boolean).join(' '), 'Papers PDF.'])
  }
  await userEvent.click(button('Send'))
  holdsFocus('Photos')
})

test('a name that the app gives itself goes before the label', async () => {
  const Named = ({ label }: { label?: string }) => (
    <>
      <p id="title">Of the car</p>
      <Field label={label}><FileUpload aria-labelledby="title" labels={labels}>PNG.</FileUpload></Field>
      <Field label={label}><FileUpload aria-label="Papers" labels={labels}>PDF.</FileUpload></Field>
    </>
  )
  for (const label of [undefined, 'Proof of identity']) {
    show(<Named label={label} />)
    await expect.poll(() => said(choose('Photos'))).toBe('Of the car PNG.')
    // The input has this name, and the button points at the input.
    const named = document.getElementById((choose('Papers').getAttribute('aria-describedby') ?? '').split(' ')[0] ?? '')
    expect([named?.getAttribute('aria-label'), (named as HTMLInputElement).type]).toEqual(['Papers', 'file'])
  }
})
