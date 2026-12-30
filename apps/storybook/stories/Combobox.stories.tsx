import type { Meta, StoryObj } from '@storybook/react-vite'
import { Combobox, Field } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const cities = ['Adelaide', 'Brisbane', 'Canberra', 'Darwin', 'Hobart', 'Melbourne', 'Perth', 'Sydney', 'Wollongong'].map((label) => ({ value: label.toLowerCase(), label }))
const labels = { open: 'Show cities', empty: 'No city fits', results: (count: number) => (count === 1 ? '1 city' : `${count} cities`) }

const meta = {
  title: 'Fields/Combobox',
  component: Combobox,
  args: { 'aria-label': 'City', options: cities, labels, placeholder: 'Write or choose', onValueChange: fn() },
  argTypes: { labels: { control: false }, options: { control: false }, value: { control: false }, defaultValue: { control: false } },
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The name, a hint and an error come from the `Field`. */
export const InAField: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="City" description="Where the parcel goes."><Combobox options={cities} labels={labels} placeholder="Write or choose" /></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="City"><Combobox options={cities} labels={labels} defaultValue="sydney" /></Field><br /><Field label="City" error="We do not send there."><Combobox options={cities} labels={labels} defaultValue="darwin" /></Field></div></FourThemes>,
}
