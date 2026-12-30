import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconButton } from 'paperglass'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { FourThemes, Row, StateSheet } from './sheet.tsx'

const line = { viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true } as const
const CloseIcon = () => <svg {...line}><path d="m5 5 10 10M15 5 5 15" /></svg>
const PinIcon = ({ filled }: { filled: boolean }) => <svg {...line} fill={filled ? 'currentColor' : 'none'} strokeLinejoin="round"><path d="M6 4h8v12l-4-3-4 3z" /></svg>
const SearchIcon = () => <svg {...line}><circle cx="8.75" cy="8.75" r="5.25" /><path d="m12.75 12.75 3.75 3.75" /></svg>

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: { label: 'Close', children: null, onClick: fn() },
  argTypes: {
    label: { control: 'text' },
    children: { control: false, table: { type: { summary: 'ReactNode' } } },
    'aria-label': { table: { disable: true } },
    'aria-pressed': { control: 'boolean', description: 'The native attribute, for an action that stays on. The label stays the same.', table: { type: { summary: 'boolean' } } },
    disabled: {
      control: 'boolean',
      description: 'The native attribute. The button cannot be pressed and Tab passes over it.',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    type: {
      control: false,
      description: 'The native attribute. Set `submit` for the button that sends a form.',
      table: { type: { summary: "'button' | 'submit' | 'reset'" }, defaultValue: { summary: "'button'" } },
    },
    className: { control: false, description: 'Added after the classes of the button. Your styles win.', table: { type: { summary: 'string' } } },
    onClick: { control: false, description: 'Called for a click, a tap, Enter and Space.', table: { type: { summary: 'MouseEventHandler' } } },
  },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

const icons = { close: <CloseIcon />, search: <SearchIcon />, on: <PinIcon filled /> }

const States = () => (
  <StateSheet rows={['close', 'search', 'on']} states={['rest', 'hover', 'pressed', 'focus', 'disabled']} show={(icon, state) => (
    <IconButton label={icon} aria-pressed={icon === 'on' || undefined} data-shown={state} disabled={state === 'disabled'}>{icons[icon]}</IconButton>
  )} />
)

export const Playground: Story = {
  render: (args) => <IconButton {...args}><CloseIcon /></IconButton>,
}

/** Icons that need no words. */
export const Known: Story = {
  render: () => (
    <Row>
      <IconButton label="Search"><SearchIcon /></IconButton>
      <IconButton label="Close"><CloseIcon /></IconButton>
    </Row>
  ),
}

/** Press it. The icon is filled while it is on, and the label stays the same. */
export const StaysOn: Story = {
  render: function Pin() {
    const [pinned, setPinned] = useState(true)
    return <IconButton label="Bookmark" aria-pressed={pinned} onClick={() => { setPinned(!pinned) }}><PinIcon filled={pinned} /></IconButton>
  },
}

/** Every state side by side, held in place. */
export const AllStates: Story = { render: () => <States /> }

/** The four themes at once. */
export const Themes: Story = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><States /></FourThemes>,
}
