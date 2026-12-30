import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, Drawer, Field, Select, Switch } from 'paperglass'
import { fn } from 'storybook/test'

const Filters = ({ side }: { side?: 'start' | 'end' | 'bottom' }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => { setOpen(true) }}>Filter the orders</Button>
      <Drawer open={open} onOpenChange={setOpen} side={side} title="Filters" closeLabel="Close">
        <Field label="State"><Select defaultValue="all"><option value="all">All of them</option><option value="paid">Paid</option></Select></Field>
        <Switch>Only from this week</Switch>
        <Button onClick={() => { setOpen(false) }}>Show 12 orders</Button>
      </Drawer>
    </>
  )
}

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  args: { title: 'Filters', closeLabel: 'Close', side: 'end', open: false, onOpenChange: fn(), children: null },
  argTypes: { open: { control: false }, children: { control: false } },
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = { render: (args) => <Filters side={args.side} /> }

/** On a phone, from the lower edge, where a thumb reaches it. */
export const FromBelow: Drawn = { render: () => <Filters side="bottom" /> }
