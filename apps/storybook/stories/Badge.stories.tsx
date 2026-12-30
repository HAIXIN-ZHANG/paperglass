import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from 'paperglass'
import { FourThemes, Row } from './sheet.tsx'
import { Tick } from './signs.tsx'

const meta = {
  title: 'Content/Badge',
  component: Badge,
  args: { children: 'Paid', tone: 'success' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The colour helps, and the words say it. */
export const Tones: Drawn = { render: () => <Row><Badge>Draft</Badge><Badge tone="info">Sent</Badge><Badge tone="success"><Tick />Paid</Badge><Badge tone="warning">Late</Badge><Badge tone="danger">Refused</Badge></Row> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Row><Badge>Draft</Badge><Badge tone="info">Sent</Badge><Badge tone="success"><Tick />Paid</Badge><Badge tone="warning">Late</Badge><Badge tone="danger">Refused</Badge></Row></FourThemes>,
}
