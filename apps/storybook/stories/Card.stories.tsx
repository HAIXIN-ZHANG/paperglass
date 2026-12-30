import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card, TextLink } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Content/Card',
  component: Card,
  args: { title: 'Customer', children: 'Mia Chen, 12 Harbour Lane, North Bay' },
  argTypes: { action: { control: false }, children: { control: false } },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** One control at the end of the title. */
export const WithAction: Drawn = { render: () => <Card title="Customer" action={<TextLink href="#edit">Edit</TextLink>} style={{ maxWidth: '22rem' }}><strong>Mia Chen</strong><span>12 Harbour Lane, North Bay</span></Card> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Card title="Customer" action={<TextLink href="#edit">Edit</TextLink>} style={{ maxWidth: '22rem' }}><strong>Mia Chen</strong><span>12 Harbour Lane, North Bay</span></Card></FourThemes>,
}
