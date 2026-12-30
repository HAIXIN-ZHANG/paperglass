import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconButton, TextField } from 'paperglass'
import { FourThemes, StateSheet } from './sheet.tsx'
import { Cross, Glass } from './signs.tsx'

const native = (description: string, type: string, value?: string) =>
  ({ description, table: { type: { summary: type }, ...(value && { defaultValue: { summary: value } }) } })

const meta = {
  title: 'Fields/TextField',
  component: TextField,
  args: { 'aria-label': 'Email', placeholder: 'name@example.com' },
  argTypes: {
    type: { control: 'select', options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'] },
    placeholder: { control: 'text', ...native('The native attribute. An example, and never the name: it goes away while typing.', 'string') },
    value: { control: false, ...native('The text, when your app holds it. Set it again in `onChange`.', 'string') },
    defaultValue: { control: false, ...native('The first text, when the field holds it.', 'string') },
    autoComplete: { control: false, ...native('The native attribute. Tells the browser what it can fill in, such as `email`.', 'string') },
    readOnly: { control: 'boolean', ...native('The native attribute. The text can be read, copied and sent, but not changed.', 'boolean', 'false') },
    disabled: { control: 'boolean', ...native('The native attribute. The field cannot be used and is not sent.', 'boolean', 'false') },
    'aria-invalid': { control: 'boolean', ...native('Draws the edge red. A `Field` with an error sets it for you.', 'boolean', 'false') },
    'aria-label': { table: { disable: true } },
    className: { control: false, ...native('Added after the classes of the field. Your styles win.', 'string') },
  },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

const kinds = {
  empty: {},
  filled: { defaultValue: 'Jo Li' },
  invalid: { defaultValue: 'J', 'aria-invalid': true },
  'read-only': { defaultValue: 'Jo Li', readOnly: true },
} as const

const States = () => (
  <StateSheet rows={['rest', 'hover', 'focus', 'disabled']} states={['empty', 'filled', 'invalid', 'read-only']} show={(state, kind) =>
    state === 'disabled' && (kind === 'invalid' || kind === 'read-only') ? null : (
      <TextField {...kinds[kind]} aria-label="Name" placeholder="Name" data-shown={state} disabled={state === 'disabled'} style={{ width: '6rem' }} />
    )
  } />
)

export const Playground: Story = {}

/** The text can be read, copied and sent, but not changed. */
export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'jo@example.com' } }

/** Every state side by side, held in place. */
export const AllStates: Story = { render: () => <States /> }

/** An icon for the eye, and one control. */
export const WithIcon: Story = { render: () => <div style={{ maxWidth: '20rem' }}><TextField type="search" aria-label="Search orders" defaultValue="Mia" icon={<Glass />} action={<IconButton label="Empty the field"><Cross /></IconButton>} /></div> }

/** The four themes at once. */
export const Themes: Story = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><States /></FourThemes>,
}
