import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, NumberField } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/NumberField',
  component: NumberField,
  args: { 'aria-label': 'Cups', defaultValue: 2, min: 1, max: 12, labels: { less: 'Fewer', more: 'More' } },
  argTypes: { labels: { control: false } },
} satisfies Meta<typeof NumberField>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** With a hint. */
export const InAField: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="Cups" description="Up to 12 in one parcel."><NumberField defaultValue={2} min={1} max={12} labels={{ less: 'Fewer', more: 'More' }} /></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="Cups"><NumberField defaultValue={2} min={1} labels={{ less: 'Fewer', more: 'More' }} /></Field><br /><Field label="Plates" description="Sold out."><NumberField defaultValue={0} disabled labels={{ less: 'Fewer', more: 'More' }} /></Field></div></FourThemes>,
}
