import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox, Field, Select, TextArea, TextField } from 'paperglass'
import { expect, fn, userEvent, within } from 'storybook/test'
import { ExampleForm } from './example-form.tsx'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Components/Field',
  component: Field,
  argTypes: {
    label: { control: 'text', table: { type: { summary: 'ReactNode' } } },
    description: { control: 'text', table: { type: { summary: 'ReactNode' } } },
    error: { control: 'text', table: { type: { summary: 'ReactNode' } } },
    children: { control: false, table: { type: { summary: 'ReactElement' } } },
    className: { control: false, description: 'Goes on the `div` around everything. Your styles win.', table: { type: { summary: 'string' } } },
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own fields. */
type Drawn = StoryObj

export const Playground: Story = {
  args: { label: 'Email', description: 'We send the receipt here.', error: '', children: <></> },
  render: ({ label, description, error }) => (
    <Field label={label} description={description} error={error}>
      <TextField name="email" type="email" autoComplete="email" />
    </Field>
  ),
}

/** The words of the checkbox are its name, so the field has no label. */
export const AroundACheckbox: Drawn = {
  render: () => (
    <Field error="Accept the terms to go on.">
      <Checkbox name="terms" required>I accept the terms</Checkbox>
    </Field>
  ),
}

/** Try to send it empty. */
export const Form: Drawn = { render: () => <ExampleForm onDone={fn()} /> }

const done = fn()

/** The same form, filled in with the keyboard alone. A test, so it is not in the list. */
export const FormByKeyboard: Drawn = {
  tags: ['!dev', '!autodocs'],
  render: () => <ExampleForm onDone={done} />,
  play: async ({ canvasElement }) => {
    done.mockClear()
    const form = within(canvasElement)
    const email = form.getByRole('textbox', { name: 'Email' })
    const password = form.getByLabelText('Password')
    const terms = form.getByRole('checkbox', { name: 'I accept the terms' })

    await userEvent.tab()
    await expect(email).toHaveFocus()
    await userEvent.keyboard('jo{Enter}')
    await expect(email).toHaveFocus()
    await expect(email).toHaveAccessibleDescription('Enter an address with an @ sign.')

    await userEvent.keyboard('@example.com{Enter}')
    await expect(email).not.toHaveAttribute('aria-invalid')
    await expect(password).toHaveFocus()
    await expect(password).toHaveAccessibleDescription('This password is too short. 8 characters or more.')

    await userEvent.keyboard('12345678')
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(terms).toHaveFocus()
    await expect(terms).toHaveAccessibleDescription('Accept the terms to go on.')
    await expect(done).not.toHaveBeenCalled()

    await userEvent.keyboard(' ')
    await expect(terms).not.toHaveAttribute('aria-invalid')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(done).toHaveBeenCalledTimes(1)
  },
}

/** Everything wraps and nothing is cut. */
export const LongWords: Drawn = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', maxWidth: '18rem' }}>
      <Field
        label="The address where we can reach you when something changes about your order"
        error="This address is used by another account. Sign in there, or enter another address."
        description="Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft"
      >
        <TextField defaultValue="a.very.long.name.that.does.not.fit@example.com" />
      </Field>
      <Field error="Accept the terms to go on. Without them we may not keep your address.">
        <Checkbox>I have read the terms and accept them for me and for everybody I invite</Checkbox>
      </Field>
    </div>
  ),
}

const Kinds = () => (
  <div style={{ display: 'grid', gap: '1.25rem', width: '16rem', maxWidth: '100%' }}>
    <Field label="Email"><TextField placeholder="name@example.com" /></Field>
    <Field label="Email" description="We send the receipt here."><TextField defaultValue="jo@example.com" /></Field>
    <Field label="Email" description="We send the receipt here." error="Enter an address with an @ sign."><TextField defaultValue="jo.example.com" /></Field>
    <Field label="Team" description="Set by your team."><TextField disabled defaultValue="Design" /></Field>
    <Field error="Accept the terms to go on."><Checkbox>I accept the terms</Checkbox></Field>
    <Field label="What happened?" description="Two lines are enough."><TextArea defaultValue="One of the cups was broken." /></Field>
    <Field label="Country" error="Choose a country."><Select><option value="">Choose one</option><option value="au">Australia</option></Select></Field>
  </div>
)

/** With a hint, with an error, disabled, around a checkbox, a text area and a select. */
export const AllStates: Drawn = { render: () => <Kinds /> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Kinds /></FourThemes>,
}
