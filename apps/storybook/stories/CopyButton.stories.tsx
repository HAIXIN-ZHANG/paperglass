import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyButton } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Actions/CopyButton',
  component: CopyButton,
  args: { label: 'Copy the link', copiedLabel: 'Copied', value: 'https://example.com/orders/1042' },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><CopyButton label="Copy the link" copiedLabel="Copied" value="https://example.com" /></FourThemes>,
}
