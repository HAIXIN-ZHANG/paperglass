import { useState } from 'react'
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
