import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from 'paperglass'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { FourThemes, StateSheet } from './sheet.tsx'

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { children: 'Keep me signed in', onCheckedChange: fn() },
  argTypes: {
    children: { control: 'text', table: { type: { summary: 'ReactNode' } } },
    onCheckedChange: { control: false, table: { type: { summary: '(checked: boolean) => void' } } },
    indeterminate: { control: 'boolean', table: { type: { summary: 'boolean' } } },
    checked: { control: false, description: 'The value, when your app holds it. Set it again in `onCheckedChange`.', table: { type: { summary: 'boolean' } } },
    defaultChecked: { control: false, description: 'The first value, when the box holds it.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    name: { control: false, description: 'The native attribute. A checked box is sent with its form under this name.', table: { type: { summary: 'string' } } },
    value: { control: false, description: 'The native attribute. What is sent when the box is checked.', table: { type: { summary: 'string' }, defaultValue: { summary: "'on'" } } },
    required: { control: 'boolean', description: 'The native attribute. The form asks for this box to be checked.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    disabled: { control: 'boolean', description: 'The native attribute. The box cannot be changed and is not sent.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    'aria-invalid': { control: 'boolean', description: 'Draws the edge red until the box is checked. A `Field` with an error sets it for you.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    className: { control: false, description: 'Goes on the `label` around the box and the words, as `style` does. Your styles win.', table: { type: { summary: 'string' } } },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

const kinds = {
  empty: {},
  checked: { defaultChecked: true },
  mixed: { indeterminate: true },
  invalid: { 'aria-invalid': true },
} as const

const States = () => (
  <StateSheet rows={['empty', 'checked', 'mixed', 'invalid']} states={['rest', 'hover', 'pressed', 'focus', 'disabled']} show={(kind, state) =>
    kind === 'invalid' && state === 'disabled' ? null : (
      <Checkbox {...kinds[kind]} data-shown={state} disabled={state === 'disabled'}>Add</Checkbox>
    )
  } />
)

export const Playground: Story = {}

/** Several from a list. Each box is sent under the same name with its own value. */
export const Several: Story = {
  render: () => (
    <fieldset style={{ margin: 0, padding: 0, border: 0, font: '400 1rem/1.5rem var(--pg-fonts-ui)' }}>
      <legend style={{ padding: 0, fontWeight: 600 }}>Send me</legend>
      <Checkbox name="mail" value="news" defaultChecked>News</Checkbox>
      <Checkbox name="mail" value="tips">Tips</Checkbox>
      <Checkbox name="mail" value="offers">Offers</Checkbox>
    </fieldset>
  ),
}

const folders = ['Letters', 'Invoices', 'Photos']

/** The box above stands for the list. It is mixed while only some of the list are chosen. */
export const Mixed: Story = {
  render: function Folders() {
    const [chosen, setChosen] = useState(['Letters'])
    const all = chosen.length === folders.length
    return (
      <fieldset style={{ margin: 0, padding: 0, border: 0, font: '400 1rem/1.5rem var(--pg-fonts-ui)' }}>
        <legend style={{ padding: 0, fontWeight: 600 }}>Keep a copy of</legend>
        <Checkbox checked={all} indeterminate={chosen.length > 0 && !all} onCheckedChange={(checked) => { setChosen(checked ? folders : []) }}>All folders</Checkbox>
        <div style={{ paddingInlineStart: 'var(--pg-spacing-8)' }}>
          {folders.map((name) => (
            <Checkbox key={name} checked={chosen.includes(name)} onCheckedChange={(checked) => { setChosen(checked ? [...chosen, name] : chosen.filter((other) => other !== name)) }}>{name}</Checkbox>
          ))}
        </div>
      </fieldset>
    )
  },
}

/** Long words wrap beside the box, and the box stays on the first line. */
export const LongWords: Story = {
  render: () => (
    <div style={{ maxWidth: '20rem' }}>
      <Checkbox>Tell me when a page that I follow changes, when somebody answers me, and once a week what I missed</Checkbox>
      <Checkbox>Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft</Checkbox>
    </div>
  ),
}

/** Every state side by side, held in place. */
export const AllStates: Story = { render: () => <States /> }

/** The four themes at once. */
export const Themes: Story = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><States /></FourThemes>,
}
