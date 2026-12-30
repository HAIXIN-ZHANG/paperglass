import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, Select } from 'paperglass'
import { FourThemes, StateSheet } from './sheet.tsx'

const native = (description: string, type: string, value?: string) =>
  ({ description, table: { type: { summary: type }, ...(value && { defaultValue: { summary: value } }) } })

const Countries = () => <><option value="">Choose one</option><option value="au">Australia</option><option value="nz">New Zealand</option></>

const meta = {
  title: 'Components/Select',
  component: Select,
  args: { 'aria-label': 'Country', children: null },
  argTypes: {
    children: { control: false, table: { type: { summary: 'ReactNode' } } },
    value: { control: false, ...native('The value, when your app holds it. Set it again in `onChange`.', 'string') },
    defaultValue: { control: false, ...native('The first value, when the select holds it. Without one it is the first choice.', 'string') },
    name: { control: false, ...native('The native attribute. The value is sent with its form under this name.', 'string') },
    required: { control: 'boolean', ...native('The native attribute. The form asks for a choice with a value that is not empty.', 'boolean', 'false') },
    disabled: { control: 'boolean', ...native('The native attribute. The select cannot be used and is not sent.', 'boolean', 'false') },
    'aria-invalid': { control: 'boolean', ...native('Draws the edge red. A `Field` with an error sets it for you.', 'boolean', 'false') },
    'aria-label': { table: { disable: true } },
    className: { control: false, ...native('Goes on the `span` around the select, as `style` does. Your styles win.', 'string') },
  },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own select. */
type Drawn = StoryObj

const States = () => (
  <StateSheet rows={['rest', 'hover', 'focus', 'disabled']} states={['valid', 'invalid']} show={(state, kind) =>
    state === 'disabled' && kind === 'invalid' ? null : (
      <Select aria-label="Country" aria-invalid={kind === 'invalid'} defaultValue={kind === 'invalid' ? '' : 'au'} data-shown={state} disabled={state === 'disabled'} style={{ width: '10rem' }}><Countries /></Select>
    )
  } />
)

export const Playground: Story = { render: (args) => <Select {...args}><Countries /></Select> }

/** The first choice has no value, so the form asks for another one. */
export const InAField: Drawn = {
  render: () => (
    <Field label="Country" error="Choose a country.">
      <Select name="country" required><Countries /></Select>
    </Field>
  ),
}

/** Choices that belong together. What does not fit in the box is cut, and the list shows all of it. */
export const Groups: Drawn = {
  render: () => (
    <Select aria-label="Room" defaultValue="long" style={{ width: '14rem' }}>
      <optgroup label="Ground floor"><option value="garden">Garden room</option><option value="hall">Hall</option></optgroup>
      <optgroup label="First floor"><option value="long">The long room at the end of the corridor</option><option value="off" disabled>Library, closed</option></optgroup>
    </Select>
  ),
}

/** Every state side by side, held in place. */
export const AllStates: Drawn = { render: () => <States /> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><States /></FourThemes>,
}
