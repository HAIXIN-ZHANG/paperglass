import { useState, type ChangeEvent, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button, Checkbox, Field, TextField } from 'paperglass'

interface Errors {
  email?: string
  password?: string
  terms?: string
}

const check = (data: FormData): Errors => ({
  email: String(data.get('email')).includes('@') ? undefined : 'Enter an address with an @ sign.',
  password: String(data.get('password')).length >= 8 ? undefined : 'This password is too short.',
  terms: data.has('terms') ? undefined : 'Accept the terms to go on.',
})

export function ExampleForm({ onDone }: { onDone: () => void }) {
  const [errors, setErrors] = useState<Errors>({})

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    // The errors are on the page first, so a screen reader reads them with the field that takes the focus.
    flushSync(() => setErrors(check(new FormData(form))))
    const wrong = form.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (wrong) wrong.focus()
    else onDone()
  }

  // The answer has changed, so what was said about it is no longer true.
  const change = (event: ChangeEvent<HTMLFormElement>) => {
    const { name } = event.target as unknown as HTMLInputElement
    setErrors((old) => ({ ...old, [name]: undefined }))
  }

  return (
    // `noValidate` turns off the messages of the browser, because the fields show their own.
    <form noValidate onSubmit={submit} onChange={change} style={{ display: 'grid', gap: '1rem', maxWidth: '24rem' }}>
      <Field label="Email" error={errors.email}>
        <TextField name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Password" description="8 characters or more." error={errors.password}>
        <TextField name="password" type="password" autoComplete="new-password" required />
      </Field>
      <Field error={errors.terms}>
        <Checkbox name="terms" required>I accept the terms</Checkbox>
      </Field>
      <Button type="submit" variant="primary" style={{ justifySelf: 'start' }}>Create account</Button>
    </form>
  )
}
