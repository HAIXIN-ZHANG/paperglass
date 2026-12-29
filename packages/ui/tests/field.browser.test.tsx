import type { ComponentProps } from 'react'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Checkbox, Field, TextField } from '../src/index.ts'
import { show } from './browser.ts'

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

test('what the app gave the control stays', async () => {
  show(<><p id="rule">Work address only.</p><Field label="Email" error="Enter an address."><TextField id="mail" aria-describedby="rule" /></Field></>)
  expect(input().id).toBe('mail')
  await expect.element(email).toHaveAccessibleDescription('Work address only. Enter an address.')
  show(<Field label="Email"><TextField aria-invalid /></Field>)
  expect(input().getAttribute('aria-invalid')).toBe('true')
})

test('it reaches a control inside a component of the app, and refuses an element around it', async () => {
  const Weight = (props: ComponentProps<typeof TextField>) => <div><TextField {...props} type="number" /> kg</div>
  show(<Field label="Weight" error="Enter a weight."><Weight name="weight" /></Field>)
  const weight = page.getByRole('spinbutton', { name: 'Weight' })
  await expect.element(weight).toHaveAccessibleDescription('Enter a weight.')
  expect(() => Field({ label: 'Weight', children: <div><TextField /></div> })).toThrow()
})

test('around a checkbox there is one label, and the error lines up with its words', async () => {
  show(<Field error="Accept the terms to go on."><Checkbox required>I accept the terms</Checkbox></Field>)
  const terms = page.getByRole('checkbox', { name: 'I accept the terms' })
  await expect.element(terms).toHaveAccessibleDescription('Accept the terms to go on.')
  expect(document.querySelectorAll('label').length).toBe(1)
  const left = (words: string) => page.getByText(words).element().getBoundingClientRect().left
  expect(left('Accept the terms to go on.')).toBe(left('I accept the terms'))
})
