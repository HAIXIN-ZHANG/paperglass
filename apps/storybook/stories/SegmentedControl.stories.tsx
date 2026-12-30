import type { Meta, StoryObj } from '@storybook/react-vite'
import { SegmentedControl } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/SegmentedControl',
  component: SegmentedControl,
  args: { label: 'View', defaultValue: 'list', options: [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }, { value: 'map', label: 'Map' }], onValueChange: fn() },
  argTypes: { value: { control: false }, defaultValue: { control: false }, name: { control: false } },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><SegmentedControl label="View" defaultValue="list" options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }, { value: 'map', label: 'Map', disabled: true }]} /></FourThemes>,
}
