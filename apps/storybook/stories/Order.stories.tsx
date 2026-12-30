import type { Meta, StoryObj } from '@storybook/react-vite'
import { OrderPage } from './example-order.tsx'

const meta = { title: 'Examples/Order page', component: OrderPage, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof OrderPage>

export default meta
type Story = StoryObj<typeof meta>

/** One order in the back office of a small shop. Try the menu, the tooltip and the news with the keyboard. */
export const Order: Story = {}

export const Dark: Story = { globals: { theme: 'dark' } }
