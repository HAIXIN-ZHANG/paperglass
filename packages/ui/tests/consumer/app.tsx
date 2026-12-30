/** An app that knows the package only from npm. `scripts/try-package.ts` installs it and builds this. */
import { useState, type ComponentProps } from 'react'
import { Button, ButtonLink, Checkbox, Combobox, createToaster, DatePicker, Dialog, DialogActions, Field, IconButton, Menu, MenuItem, Select, Switch, Tab, TabList, TabPanel, Tabs, TextArea, TextField, TextLink, Toaster } from 'paperglass'

const RouterLink = ({ to, ...props }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={to} />

const news = createToaster()

export function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <ButtonLink href="/guide" size="lg">Read the guide</ButtonLink>
      <TextLink as={RouterLink} to="/updates">See all updates</TextLink>
      <IconButton label="Search"><svg /></IconButton>
      <Button loading={open} onClick={() => { setOpen(true) }}>Sign up</Button>
      <Menu trigger={<Button variant="secondary">More</Button>}><MenuItem onSelect={() => { news.show({ title: 'Copied' }) }}>Copy</MenuItem></Menu>
      <Tabs defaultValue="a"><TabList label="Parts"><Tab value="a">One</Tab></TabList><TabPanel value="a"><Switch>Send news</Switch></TabPanel></Tabs>
      <Field label="City"><Combobox options={[{ value: 'syd', label: 'Sydney' }]} labels={{ open: 'Show', empty: 'None', results: String }} /></Field>
      <Field label="Day"><DatePicker locale="en-AU" defaultValue="2026-12-30" labels={{ open: 'Open', calendar: 'Calendar', previous: 'Back', next: 'On', wider: 'Months' }} /></Field>
      <Toaster queue={news} label="News" closeLabel="Close" />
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
