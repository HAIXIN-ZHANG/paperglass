import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Popover } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  args: { trigger: <Button variant="secondary">Two parcels</Button>, title: 'Two parcels', children: <p>The plates are large, so they travel on their own. Both arrive on the same day.</p>, onOpenChange: fn() },
  argTypes: { trigger: { control: false }, children: { control: false }, open: { control: false }, defaultOpen: { control: false } },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ minHeight: '11rem' }}><Popover defaultOpen trigger={<Button variant="secondary">Two parcels</Button>} title="Two parcels"><p>The plates are large, so they travel on their own. Both arrive on the same day.</p></Popover></div></FourThemes>,
}
