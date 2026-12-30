import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from 'paperglass'
import { FourThemes, Row } from './sheet.tsx'

const meta = {
  title: 'Content/Avatar',
  component: Avatar,
  args: { name: 'Mia Chen', letters: 'MC' },
  argTypes: { src: { control: false } },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The name is in words, so the picture has none. */
export const BesideAName: Drawn = { render: () => <Row><Avatar name="" letters="MC" />Mia Chen</Row> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Row><Avatar name="Mia Chen" letters="MC" /><Avatar name="Lena Koch" letters="LK" size="sm" /></Row></FourThemes>,
}
