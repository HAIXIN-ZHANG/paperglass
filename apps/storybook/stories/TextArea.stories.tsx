import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextArea } from 'paperglass'
import { FourThemes, StateSheet } from './sheet.tsx'

const native = (description: string, type: string, value?: string) =>
  ({ description, table: { type: { summary: type }, ...(value && { defaultValue: { summary: value } }) } })

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  args: { 'aria-label': 'What happened?', placeholder: 'What happened?' },
  argTypes: {
    rows: { control: 'number' },
    placeholder: { control: 'text', ...native('The native attribute. An example, and never the name: it goes away while typing.', 'string') },
    value: { control: false, ...native('The text, when your app holds it. Set it again in `onChange`.', 'string') },
    defaultValue: { control: false, ...native('The first text, when the area holds it.', 'string') },
    maxLength: { control: false, ...native('The native attribute. The browser stops there without a word, so say the limit in the hint.', 'number') },
    readOnly: { control: 'boolean', ...native('The native attribute. The text can be read, copied and sent, but not changed.', 'boolean', 'false') },
    disabled: { control: 'boolean', ...native('The native attribute. The area cannot be used and is not sent.', 'boolean', 'false') },
    'aria-invalid': { control: 'boolean', ...native('Draws the edge red. A `Field` with an error sets it for you.', 'boolean', 'false') },
    'aria-label': { table: { disable: true } },
    className: { control: false, ...native('Added after the classes of the area. Your styles win.', 'string') },
  },
} satisfies Meta<typeof TextArea>

export default meta
type Story = StoryObj<typeof meta>

const words = 'One of the cups was broken.'
const kinds = {
  empty: {},
  filled: { defaultValue: words },
  invalid: { defaultValue: words, 'aria-invalid': true },
  'read-only': { defaultValue: words, readOnly: true },
} as const

const States = () => (
  <StateSheet rows={['rest', 'hover', 'focus', 'disabled']} states={['empty', 'filled', 'invalid', 'read-only']} show={(state, kind) =>
    state === 'disabled' && (kind === 'invalid' || kind === 'read-only') ? null : (
      <TextArea {...kinds[kind]} aria-label="What happened?" placeholder="What happened?" data-shown={state} disabled={state === 'disabled'} style={{ width: '10rem' }} />
    )
  } />
)

export const Playground: Story = {}

/** Every state side by side, held in place. */
export const AllStates: Story = { render: () => <States /> }

/** The four themes at once. */
export const Themes: Story = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><States /></FourThemes>,
}
