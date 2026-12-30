import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, Dialog, IconButton, Menu, MenuGroup, MenuItem, MenuSeparator } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const Dots = () => <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="16" cy="10" r="1.6" /></svg>
const more = <IconButton label="More"><Dots /></IconButton>

const meta = {
  title: 'Overlays/Menu',
  component: Menu,
  args: { trigger: <Button variant="secondary">Order</Button>, children: null },
  argTypes: { trigger: { control: false }, children: { control: false }, open: { control: false }, defaultOpen: { control: false }, className: { control: false } },
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own menu. */
type Drawn = StoryObj

export const Playground: Story = {
  render: (args) => (
    <Menu {...args}>
      <MenuItem>Edit the address</MenuItem>
      <MenuItem>Copy the link</MenuItem>
      <MenuItem disabled>Print the label</MenuItem>
      <MenuSeparator />
      <MenuItem tone="danger">Cancel the order</MenuItem>
    </Menu>
  ),
}

/** A label over the things that belong together. An item with `href` is a link. */
export const Groups: Drawn = {
  render: () => (
    <Menu trigger={more}>
      <MenuGroup label="Order"><MenuItem>Edit</MenuItem><MenuItem>Copy</MenuItem></MenuGroup>
      <MenuSeparator />
      <MenuGroup label="Customer"><MenuItem href="mailto:mia@example.com">Write to Mia</MenuItem></MenuGroup>
    </Menu>
  ),
}

const InDialog = () => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => { setOpen(true) }}>Open the order</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Order 1042" closeLabel="Close">
        <p>Two parcels, sent on 28 December.</p>
        <Menu trigger={<Button variant="secondary">What next?</Button>}><MenuItem>Edit</MenuItem><MenuItem>Copy</MenuItem><MenuItem tone="danger">Cancel the order</MenuItem></Menu>
      </Dialog>
    </>
  )
}

/** The menu lies over the dialog, also where it reaches past the edge. Escape closes one thing at a time. */
export const InsideADialog: Drawn = { render: () => <InDialog /> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ minHeight: '14rem' }}><Menu defaultOpen trigger={more}><MenuItem>Edit</MenuItem><MenuItem disabled>Print</MenuItem><MenuSeparator /><MenuItem tone="danger">Cancel the order</MenuItem></Menu></div></FourThemes>,
}
