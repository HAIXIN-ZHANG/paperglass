import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, type ButtonProps } from 'paperglass'
import { useEffect, useState } from 'react'
import { fn } from 'storybook/test'
import { FourThemes, Row, StateSheet } from './sheet.tsx'

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
  argTypes: {
    children: { control: 'text', description: 'The words, and an icon before them if it helps.', table: { type: { summary: 'ReactNode' } } },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'plain', 'danger'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    loading: { control: 'boolean' },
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
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

const variants = ['primary', 'secondary', 'plain', 'danger'] as const
const states = ['rest', 'hover', 'pressed', 'focus', 'disabled', 'loading'] as const

const PlusIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M10 4v12M4 10h12" />
  </svg>
)

const States = (props: Pick<ButtonProps, 'size'>) => (
  <StateSheet rows={variants} states={states} show={(variant, state) => (
    <Button {...props} variant={variant} data-shown={state} disabled={state === 'disabled'} loading={state === 'loading'}>Add</Button>
  )} />
)

export const Playground: Story = {}

/** One area has at most one primary button. */
export const Variants: Story = {
  render: () => (
    <Row>
      <Button>Save</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="plain">Cancel</Button>
    </Row>
  ),
}

/** The large size is for the first action of a page. */
export const Large: Story = {
  render: () => (
    <Row>
      <Button size="lg">Continue</Button>
      <Button size="lg" variant="secondary">Continue</Button>
      <Button size="lg" variant="plain">Continue</Button>
    </Row>
  ),
}

/** An icon goes in front of the words. It takes their colour and is 20 px wide. */
export const WithIcon: Story = {
  render: () => (
    <Row>
      <Button><PlusIcon />New</Button>
      <Button variant="secondary"><PlusIcon />New</Button>
      <Button variant="plain"><PlusIcon />New</Button>
    </Row>
  ),
}

/** The ring takes the place of the words, and the button keeps its width and the focus. Press it. */
export const Loading: Story = {
  render: function Saves() {
    const [saving, setSaving] = useState(false)
    useEffect(() => {
      if (!saving) return
      const done = setTimeout(() => { setSaving(false) }, 2000)
      return () => { clearTimeout(done) }
    }, [saving])
    return (
      <Row>
        <Button loading={saving} onClick={() => { setSaving(true) }}>Save changes</Button>
        <span role="status">{saving ? 'Saving…' : ''}</span>
      </Row>
    )
  },
}

export const Disabled: Story = {
  render: () => (
    <Row>
      <Button disabled>Save</Button>
      <Button disabled variant="secondary">Preview</Button>
      <Button disabled variant="plain">Cancel</Button>
    </Row>
  ),
}

/** Every state side by side, held in place. */
export const AllStates: Story = { render: () => <States /> }

export const AllStatesLarge: Story = { render: () => <States size="lg" /> }

/** The four themes at once. */
export const Themes: Story = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><States /></FourThemes>,
}
