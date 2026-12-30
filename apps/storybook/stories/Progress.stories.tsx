import type { Meta, StoryObj } from '@storybook/react-vite'
import { Progress } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Feedback/Progress',
  component: Progress,
  args: { label: 'Uploading photos', value: 3, max: 8, valueText: '3 of 8' },
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** Nobody knows how long it takes, so there is no value. */
export const Unknown: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Progress label="Looking for orders" /></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Progress label="Uploading photos" value={3} max={8} valueText="3 of 8" /><br /><Progress label="Looking for orders" /></div></FourThemes>,
}
