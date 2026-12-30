import type { Meta, StoryObj } from '@storybook/react-vite'
import { Switch } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/Switch',
  component: Switch,
  args: { children: 'Send tracking by email', description: 'The customer gets a link once it is sent.', onCheckedChange: fn() },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** Each one takes effect at once. */
export const Several: Drawn = { render: () => <div style={{ maxWidth: '22rem' }}><Switch defaultChecked description="The customer gets a link once it is sent.">Send tracking by email</Switch><Switch description="Somebody has to be at home.">Ask for a signature</Switch><Switch disabled>Pick up from the studio</Switch></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '22rem' }}><Switch>Off</Switch><Switch defaultChecked description="With a line more about it.">On</Switch><Switch disabled>Off, and stays so</Switch><Switch disabled defaultChecked>On, and stays so</Switch></div></FourThemes>,
}
