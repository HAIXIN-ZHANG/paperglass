import type { Meta, StoryObj } from '@storybook/react-vite'
import { Radio, RadioGroup } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/RadioGroup',
  component: RadioGroup,
  args: { label: 'Speed', defaultValue: 'standard', onValueChange: fn(), children: [<Radio key="s" value="standard" description="2 to 4 days, 6.50">Standard</Radio>, <Radio key="e" value="express" description="Tomorrow, 14.00">Express</Radio>] },
  argTypes: { children: { control: false }, value: { control: false }, defaultValue: { control: false }, name: { control: false } },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The message says what to do. The rings turn red too. */
export const WithError: Drawn = { render: () => <RadioGroup label="Speed" error="Choose how fast it has to be."><Radio value="standard">Standard</Radio><Radio value="express">Express</Radio></RadioGroup> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><RadioGroup label="Speed" defaultValue="standard"><Radio value="standard" description="2 to 4 days, 6.50">Standard</Radio><Radio value="express" description="Tomorrow, 14.00">Express</Radio><Radio value="drone" disabled>By drone</Radio></RadioGroup></FourThemes>,
}
