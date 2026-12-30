import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, PasswordField } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/PasswordField',
  component: PasswordField,
  args: { 'aria-label': 'Password', showLabel: 'Show the password', autoComplete: 'current-password', defaultValue: 'clay and kiln' },
} satisfies Meta<typeof PasswordField>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** In a `Field`, as every control. */
export const WithError: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="New password" error="Use 12 letters or more."><PasswordField showLabel="Show the password" autoComplete="new-password" defaultValue="clay" /></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="Password"><PasswordField showLabel="Show the password" defaultValue="clay and kiln" /></Field></div></FourThemes>,
}
