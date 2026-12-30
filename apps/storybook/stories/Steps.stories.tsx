import type { Meta, StoryObj } from '@storybook/react-vite'
import { Steps } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Navigation/Steps',
  component: Steps,
  args: { label: 'Checkout', steps: ['Cart', 'Address', 'Pay'], current: 1, doneLabel: 'Done' },
} satisfies Meta<typeof Steps>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Steps label="Checkout" steps={['Cart', 'Address', 'Pay']} current={1} doneLabel="Done" /></FourThemes>,
}
