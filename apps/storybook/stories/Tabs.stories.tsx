import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tab, TabList, TabPanel, Tabs } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: { children: null, defaultValue: 'overview', onValueChange: fn() },
  argTypes: { children: { control: false }, value: { control: false }, defaultValue: { control: false } },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = { render: (args) => <Tabs {...args}><TabList label="Order"><Tab value="overview">Overview</Tab><Tab value="messages" count={2}>Messages</Tab><Tab value="history" disabled>History</Tab></TabList><TabPanel value="overview">Three things, 224.50 in all.</TabPanel><TabPanel value="messages">Two messages from Mia.</TabPanel><TabPanel value="history">Placed on 28 December.</TabPanel></Tabs> }

/** More than fit scroll sideways, and the page does not. */
export const Many: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Tabs defaultValue="Monday"><TabList label="Week">{days.map((day) => <Tab key={day} value={day}>{day}</Tab>)}</TabList>{days.map((day) => <TabPanel key={day} value={day}>Open on {day}.</TabPanel>)}</Tabs></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Tabs defaultValue="overview"><TabList label="Order"><Tab value="overview">Overview</Tab><Tab value="messages" count={2}>Messages</Tab><Tab value="history" disabled>History</Tab></TabList><TabPanel value="overview">Three things, 224.50 in all.</TabPanel><TabPanel value="messages">Two messages from Mia.</TabPanel><TabPanel value="history">Placed on 28 December.</TabPanel></Tabs></FourThemes>,
}
