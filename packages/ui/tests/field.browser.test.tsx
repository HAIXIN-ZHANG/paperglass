import { StrictMode, useId, type ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Checkbox, Field, Select, TextArea, TextField } from '../src/index.ts'
import { failure, show } from './browser.ts'

const email = page.getByRole('textbox', { name: 'Email' })
const input = () => email.element() as HTMLInputElement

test('the label names the control, and a click on it moves the focus there', async () => {
  show(<Field label="Email"><TextField /></Field>)
  await userEvent.click(page.getByText('Email'))
  expect(document.activeElement).toBe(input())
  expect(input().hasAttribute('aria-describedby')).toBe(false)
  expect(input().hasAttribute('aria-invalid')).toBe(false)
})

test('an error is read with the hint, and both go when they are gone', async () => {
  show(<Field label="Email" description="We send the receipt here." error="Enter an address."><TextField /></Field>)
  await expect.element(email).toHaveAccessibleDescription('Enter an address. We send the receipt here.')
  expect(input().getAttribute('aria-invalid')).toBe('true')
  show(<Field label="Email" description="We send the receipt here."><TextField /></Field>)
  await expect.element(email).toHaveAccessibleDescription('We send the receipt here.')
  expect(input().hasAttribute('aria-invalid')).toBe(false)
  expect(document.querySelector('svg')).toBe(null)
})

test.each([
  ['nothing', undefined], ['null', null], ['false', false], ['an empty text', ''], ['spaces', '  \n'],
  ['an empty list', []], ['a list of nothing', [null, '', false]], ['an empty fragment', <></>], ['a fragment of nothing', <>{false}{' '}</>],
])('%s is no error', (_, error) => {
  show(<Field label="Email" error={error}><TextField /></Field>)
  expect(input().hasAttribute('aria-invalid')).toBe(false)
  expect(input().hasAttribute('aria-describedby')).toBe(false)
  expect(document.querySelector('svg')).toBe(null)
})

test.each([['a number', 0, '0'], ['a list', ['Enter ', <b key="an">an @ sign</b>], 'Enter an @ sign'], ['a fragment', <>No</>, 'No']])('%s is an error', async (_, error, words) => {
  show(<Field label="Email" error={error}><TextField /></Field>)
  await expect.element(email).toHaveAccessibleDescription(words)
})

test('a component counts as an error even when it renders nothing, so the app leaves it out', async () => {
  const Message = ({ text }: { text?: string }) => text ?? null
  show(<Field label="Email" error={<Message />}><TextField /></Field>)
  expect(input().getAttribute('aria-invalid')).toBe('true')
  const wrong = (text?: string) => { show(<Field label="Email" error={text ? <Message text={text} /> : null}><TextField /></Field>) }
  wrong()
  expect(input().hasAttribute('aria-invalid')).toBe(false)
  expect(input().hasAttribute('aria-describedby')).toBe(false)
  expect(document.querySelector('svg')).toBe(null)
  wrong('Enter an address.')
  await expect.element(email).toHaveAccessibleDescription('Enter an address.')
})

test('what the app gave the control stays', async () => {
  show(<><p id="rule">Work address only.</p><Field label="Email" error="Enter an address."><TextField id="mail" aria-describedby="rule" /></Field></>)
  expect(input().id).toBe('mail')
  await expect.element(email).toHaveAccessibleDescription('Work address only. Enter an address.')
  show(<Field label="Email"><TextField aria-invalid /></Field>)
  expect(input().getAttribute('aria-invalid')).toBe('true')
})

test('the ids of its words never meet an id of the app', async () => {
  show(
    <>
      <p id="email-error">Ask us when it bounces.</p>
      <Field label="Email" description="For the receipt." error="Enter an address."><TextField id="email" aria-describedby="email-error" /></Field>
      <Field label="Backup" error="Enter another one."><TextField id="email-description" /></Field>
    </>,
  )
  await expect.element(email).toHaveAccessibleDescription('Ask us when it bounces. Enter an address. For the receipt.')
  const backup = page.getByRole('textbox', { name: 'Backup' })
  await expect.element(backup).toHaveAccessibleDescription('Enter another one.')
  await userEvent.click(page.getByText('Backup'))
  expect(document.activeElement).toBe(backup.element())
  const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id)
  expect(ids.length).toBe(6)
  expect(new Set(ids).size).toBe(6)
})

test.each([['alone', false], ['in StrictMode', true]])('its ids are the same on a server, %s', async (_, strict) => {
  const fields = <><Field label="Email" error="Enter an address."><TextField id="email" /></Field><Field label="Backup" description="Optional."><TextField /></Field></>
  const app = strict ? <StrictMode>{fields}</StrictMode> : fields
  const place = document.body.appendChild(document.createElement('div'))
  place.innerHTML = renderToString(app)
  const ids = () => [...place.querySelectorAll('[id]')].map(({ id }) => id)
  const before = ids()
  const error = vi.spyOn(console, 'error')
  let root: ReturnType<typeof hydrateRoot> | undefined
  flushSync(() => { root = hydrateRoot(place, app) })
  expect(error).not.toHaveBeenCalled()
  expect(ids()).toEqual(before)
  await expect.element(email).toHaveAccessibleDescription('Enter an address.')
  flushSync(() => root?.unmount())
})

test('it reaches a control inside a component of the app, which can add a description of its own', async () => {
  const Weight = ({ 'aria-describedby': describedBy, ...props }: ComponentProps<typeof TextField>) => {
    const unitId = useId()
    return <div><TextField {...props} type="number" aria-describedby={[describedBy, unitId].filter(Boolean).join(' ')} /> <span id={unitId}>In kg.</span></div>
  }
  show(<Field label="Weight" error="Enter a weight."><Weight name="weight" /></Field>)
  const weight = page.getByRole('spinbutton', { name: 'Weight' })
  await expect.element(weight).toHaveAccessibleDescription('Enter a weight. In kg.')
  expect(weight.element().getAttribute('aria-invalid')).toBe('true')
})

test.each([
  ['a text area', <TextArea key="it" />, 'textbox'],
  ['a select', <Select key="it"><option>Mail</option></Select>, 'combobox'],
] as const)('it names %s and shows its error', async (_, control, role) => {
  show(<Field label="Reason" error="Give a reason.">{control}</Field>)
  const found = page.getByRole(role, { name: 'Reason' })
  await expect.element(found).toHaveAccessibleDescription('Give a reason.')
  expect(found.element().getAttribute('aria-invalid')).toBe('true')
})

test.each([
  ['an element', <div key="it"><TextField /></div>, /^Field needs the control itself.*<div>/],
  ['a fragment', <><TextField /></>, /^Field needs the control itself.*fragment/],
  ['an empty fragment', <></>, /^Field needs the control itself.*fragment/],
])('it refuses %s around the control', (_, children, message) => {
  expect(failure(<Field label="Weight" error="Enter a weight.">{children}</Field>)).toMatch(message)
})

test('around a checkbox there is one label, and the error lines up with its words', async () => {
  show(<Field error="Accept the terms to go on."><Checkbox required>I accept the terms</Checkbox></Field>)
  const terms = page.getByRole('checkbox', { name: 'I accept the terms' })
  await expect.element(terms).toHaveAccessibleDescription('Accept the terms to go on.')
  expect(document.querySelectorAll('label').length).toBe(1)
  const left = (words: string) => page.getByText(words).element().getBoundingClientRect().left
  expect(left('Accept the terms to go on.')).toBe(left('I accept the terms'))
})
