import type { Meta, StoryObj } from '@storybook/react-vite'
import { Notice } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Feedback/Notice',
  component: Notice,
  args: { tone: 'warning', title: 'Two days late', children: 'The studio was closed. We send it on Monday.' },
} satisfies Meta<typeof Notice>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The sign differs too, and the words say it. */
export const Tones: Drawn = { render: () => <div style={{ display: 'grid', gap: 'var(--pg-spacing-3)', maxWidth: '28rem' }}><Notice title="New address">Mia moved on 20 December.</Notice><Notice tone="success" title="Paid">We got 224.50 today.</Notice><Notice tone="warning" title="Two days late">The studio was closed.</Notice><Notice tone="danger" title="Not sent">The address is not complete.</Notice></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ display: 'grid', gap: 'var(--pg-spacing-3)', maxWidth: '28rem' }}><Notice title="New address">Mia moved on 20 December.</Notice><Notice tone="success" title="Paid">We got 224.50 today.</Notice><Notice tone="warning" title="Two days late">The studio was closed.</Notice><Notice tone="danger" title="Not sent">The address is not complete.</Notice></div></FourThemes>,
}
