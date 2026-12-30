import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pagination } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const labels = { root: 'Pages of orders', previous: 'Previous page', next: 'Next page', page: (page: number) => `Page ${page}` }

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  args: { pages: 12, defaultPage: 4, labels, onPageChange: fn() },
  argTypes: { labels: { control: false }, page: { control: false }, hrefOf: { control: false } },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** With `hrefOf` each page has an address, so it opens in a new tab too. */
export const AsLinks: Drawn = { render: () => <Pagination pages={3} page={1} labels={labels} hrefOf={(page) => `#page-${page}`} /> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  // Four rows with one name, which no page would have.
  parameters: { layout: 'fullscreen', a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } } },
  render: () => <FourThemes><Pagination pages={12} defaultPage={4} labels={labels} /></FourThemes>,
}
