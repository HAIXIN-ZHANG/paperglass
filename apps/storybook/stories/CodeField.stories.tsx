import type { Meta, StoryObj } from '@storybook/react-vite'
import { CodeField, Field } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/CodeField',
  component: CodeField,
  args: { 'aria-label': 'Code', length: 6 },
} satisfies Meta<typeof CodeField>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** A phone offers the code by itself. */
export const InAField: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="Code from your email" description="It is good for ten minutes."><CodeField /></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="Code from your email"><CodeField defaultValue="4027" /></Field></div></FourThemes>,
}
