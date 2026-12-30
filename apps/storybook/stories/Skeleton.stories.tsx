import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  args: { kind: 'text' },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** A picture and two lines. The box around them has `aria-busy` until the real ones are there. */
export const Person: Drawn = { render: () => <div aria-busy="true" style={{ display: 'flex', gap: 'var(--pg-spacing-3)', maxWidth: '20rem' }}><Skeleton kind="circle" /><div style={{ flex: 1 }}><Skeleton style={{ width: '70%' }} /><Skeleton style={{ width: '40%' }} /></div></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ display: 'flex', gap: 'var(--pg-spacing-3)', maxWidth: '20rem' }}><Skeleton kind="circle" /><div style={{ flex: 1 }}><Skeleton style={{ width: '70%' }} /><Skeleton style={{ width: '40%' }} /></div></div></FourThemes>,
}
