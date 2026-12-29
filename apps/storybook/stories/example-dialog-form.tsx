import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button, Dialog, DialogActions, Field, TextField } from 'paperglass'

export function RenameDraft() {
  const [name, setName] = useState('Spring notes')
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const field = useRef<HTMLInputElement>(null)

  const change = (next: boolean) => {
    setOpen(next)
    setError('')
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = String(new FormData(event.currentTarget).get('name')).trim()
    if (next) {
      setName(next)
      change(false)
    } else {
      flushSync(() => { setError('Enter a name.') })
      field.current?.focus()
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={() => { change(true) }}>Rename “{name}”</Button>
      <Dialog open={open} onOpenChange={change} title="Rename the draft" closeLabel="Close">
        <form noValidate onSubmit={submit} style={{ display: 'grid', gap: '1rem' }}>
          <Field label="Name" error={error}>
            <TextField ref={field} name="name" defaultValue={name} required onChange={() => { setError('') }} />
          </Field>
          <DialogActions>
            <Button variant="secondary" onClick={() => { change(false) }}>Cancel</Button>
            <Button type="submit">Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}
