import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextStyles, Tokens } from './tokens.tsx'

const meta = { title: 'Foundations/Tokens', component: Tokens, args: { scale: 'colors' }, parameters: { controls: { disable: true } } } satisfies Meta<typeof Tokens>

export default meta
type Story = StoryObj<typeof meta>

export const Colours: Story = {}
export const Type: Story = { render: () => <TextStyles /> }
export const Sizes: Story = { args: { scale: 'sizes' } }
export const Spacing: Story = { args: { scale: 'spacing' } }
export const Corners: Story = { args: { scale: 'radii' } }
export const Shadows: Story = { args: { scale: 'shadows' } }
export const Lines: Story = { args: { scale: 'borderWidths' } }
export const Durations: Story = { args: { scale: 'durations' } }
export const Curves: Story = { args: { scale: 'easings' } }
