/** An app that knows the package only from npm. `scripts/try-package.ts` installs it and builds this. */
import { useState, type ComponentProps } from 'react'
import { Button, ButtonLink, Checkbox, Dialog, DialogActions, Field, IconButton, Select, TextArea, TextField, TextLink } from 'paperglass'

const RouterLink = ({ to, ...props }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={to} />

export function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <ButtonLink href="/guide" size="lg">Read the guide</ButtonLink>
      <TextLink as={RouterLink} to="/updates">See all updates</TextLink>
      <IconButton label="Search"><svg /></IconButton>
      <Button loading={open} onClick={() => { setOpen(true) }}>Sign up</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Sign up" closeLabel="Close">
        <Field label="Email" error="Enter an address."><TextField type="email" /></Field>
        <Field label="Country"><Select><option>Australia</option></Select></Field>
        <Field label="Message"><TextArea /></Field>
        <Checkbox indeterminate>Send me news</Checkbox>
        <DialogActions><Button variant="secondary">Send</Button></DialogActions>
      </Dialog>
    </main>
  )
}
