import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, type ButtonProps } from 'paperglass'
import type { CSSProperties, ReactNode } from 'react'
import { fn } from 'storybook/test'

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
  argTypes: {
    children: { control: 'text', description: 'The words, and an icon before them if it helps.', table: { type: { summary: 'ReactNode' } } },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'plain'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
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

const variants = ['primary', 'secondary', 'plain'] as const
const states = ['rest', 'hover', 'pressed', 'focus', 'disabled'] as const

const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--pg-spacing-3)' }
const Row = ({ children }: { children: ReactNode }) => <div style={row}>{children}</div>

const PlusIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M10 4v12M4 10h12" />
  </svg>
)

/** A sheet of every state. The states are held in place here: in an app they come from the browser. */
function States(props: Pick<ButtonProps, 'size'>) {
  return (
    <div className="scroll-inside">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, max-content)', alignItems: 'center', gap: 'var(--pg-spacing-4) var(--pg-spacing-5)', font: '400 0.8125rem/1.25rem var(--pg-fonts-ui)', color: 'var(--pg-colors-fg-muted)' }}>
        <span />
        {states.map((state) => <span key={state}>{state}</span>)}
        {variants.map((variant) => [
          <span key={variant}>{variant}</span>,
          ...states.map((state) => (
            <span key={`${variant} ${state}`}>
              <Button {...props} variant={variant} data-shown={state} disabled={state === 'disabled'}>Add</Button>
            </span>
          )),
        ])}
      </div>
    </div>
  )
}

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
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(36rem, 100%), 1fr))' }}>
      {(['light', 'dark'] as const).flatMap((theme) =>
        (['graphite', 'blue'] as const).map((accent) => (
          <section
            key={`${theme} ${accent}`}
            aria-label={`${accent}, ${theme}`}
            data-theme={theme}
            data-accent={accent}
            style={{ padding: 'var(--pg-spacing-8)', background: 'var(--pg-colors-bg-canvas)' }}
          >
            <States />
          </section>
        )),
      )}
    </div>
  ),
}
