import type { Meta, StoryObj } from '@storybook/react-vite'
import { DatePicker, Field } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const labels = { open: 'Open the calendar', calendar: 'Calendar', previous: 'Earlier', next: 'Later', wider: 'Choose a month or a year' }

const meta = {
  title: 'Fields/DatePicker',
  component: DatePicker,
  args: { 'aria-label': 'Day', locale: 'en-GB', labels, placeholder: 'dd/mm/yyyy', onValueChange: fn() },
  argTypes: { labels: { control: false }, value: { control: false }, defaultValue: { control: false } },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** Some days cannot be chosen, and they are crossed out. */
export const InAField: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="Day of delivery" description="We send on or after 10 December."><DatePicker locale="en-GB" labels={labels} defaultValue="2026-12-15" min="2026-12-10" placeholder="dd/mm/yyyy" /></Field></div> }

/** The names of the days and months come from the `locale`, and the other words from your app. */
export const Chinese: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="送达日期"><DatePicker locale="zh-CN" labels={{ open: '打开日历', calendar: '日历', previous: '往前', next: '往后', wider: '选择月份或年份' }} defaultValue="2026-12-15" /></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="Day of delivery"><DatePicker locale="en-GB" labels={labels} defaultValue="2026-12-30" /></Field></div></FourThemes>,
}
