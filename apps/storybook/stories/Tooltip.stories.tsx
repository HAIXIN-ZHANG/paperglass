import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, IconButton, Tooltip } from 'paperglass'
import { FourThemes } from './sheet.tsx'
import { Page } from './signs.tsx'

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: { words: 'Print the label', children: <IconButton label="Print the label"><Page /></IconButton> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** More than the name of the control. */
export const MoreWords: Drawn = { render: () => <Tooltip words="Mia gets an email too"><Button>Mark as sent</Button></Tooltip> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Tooltip words="Print the label"><IconButton label="Print the label"><Page /></IconButton></Tooltip></FourThemes>,
}
