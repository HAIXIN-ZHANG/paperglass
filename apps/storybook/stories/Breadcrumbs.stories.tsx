import type { Meta, StoryObj } from '@storybook/react-vite'
import { Breadcrumbs, TextLink } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  args: { label: 'You are here', children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = { render: (args) => <Breadcrumbs {...args}><TextLink href="#shop">Shop</TextLink><TextLink href="#orders">Orders</TextLink><span aria-current="page">Order 1042</span></Breadcrumbs> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  // Four rows with one name, which no page would have.
  parameters: { layout: 'fullscreen', a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } } },
  render: () => <FourThemes><Breadcrumbs label="You are here"><TextLink href="#shop">Shop</TextLink><TextLink href="#orders">Orders</TextLink><span aria-current="page">Order 1042</span></Breadcrumbs></FourThemes>,
}
