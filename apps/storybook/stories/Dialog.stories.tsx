import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Dialog, DialogActions, type DialogProps } from 'paperglass'
import { expect, fn, screen, userEvent } from 'storybook/test'
import { DeleteDraft } from './example-dialog.tsx'
import { RenameDraft } from './example-dialog-form.tsx'
import { FourThemes } from './sheet.tsx'

/** Until a dialog has faded in, it does not count as visible, and axe would measure pale colours. */
const fadeIn = (dialog: HTMLElement) => Promise.allSettled(dialog.getAnimations({ subtree: true }).map(({ finished }) => finished))

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  argTypes: {
    open: { control: false, table: { type: { summary: 'boolean' } } },
    onOpenChange: { control: false, table: { type: { summary: '(open: boolean) => void' } } },
    title: { control: 'text', table: { type: { summary: 'ReactNode' } } },
    closeLabel: { control: 'text', table: { type: { summary: 'string' } } },
    children: { control: false, description: 'What there is to settle. It scrolls when it is too long.', table: { type: { summary: 'ReactNode' } } },
    className: { control: false, description: 'Goes on the native `dialog`. Your styles win.', table: { type: { summary: 'string' } } },
  },
  // On its own page a story opens its dialog. On the docs page a dialog would cover the text.
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getAllByRole('button')[0] as HTMLElement)
    const dialog = await screen.findByRole('dialog')
    await expect(dialog).toHaveAttribute('open')
    await fadeIn(dialog)
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that hold their own state. */
type Drawn = StoryObj

function OpenedByAButton({ button = 'Open', ...props }: Pick<DialogProps, 'title' | 'closeLabel' | 'children'> & { button?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => { setOpen(true) }}>{button}</Button>
      <Dialog {...props} open={open} onOpenChange={setOpen} />
    </>
  )
}

export const Playground: Story = {
  args: { open: false, onOpenChange: fn(), title: 'Your trial has ended', closeLabel: 'Close', children: <p>Choose a plan to go on.</p> },
  render: ({ title, closeLabel, children }) => <OpenedByAButton title={title} closeLabel={closeLabel}>{children}</OpenedByAButton>,
}

/** The focus starts on the safe choice. */
export const Confirmation: Drawn = { render: () => <DeleteDraft onDelete={fn()} /> }

/** The focus starts on the first field. Try to save an empty name. */
export const Form: Drawn = { render: () => <RenameDraft /> }

/** The content scrolls, and the title and the cross stay. */
export const LongContent: Drawn = {
  render: () => (
    <OpenedByAButton button="Read the terms" title="The terms have changed since you last read them" closeLabel="Close">
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>{i + 1}. We keep what you write for as long as you have an account, and we delete it a month after you close it.</p>
      ))}
      <DialogActions>
        <Button variant="secondary">Not now</Button>
        <Button>Accept the new terms</Button>
      </DialogActions>
    </OpenedByAButton>
  ),
}

/** A dialog takes the theme of the place where it is written. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><DeleteDraft onDelete={fn()} /></FourThemes>,
}

// Tests, so they are not in the list. An error inside the dialog, in the other three themes.
const withError: Drawn = {
  tags: ['!dev', '!autodocs'],
  render: () => <RenameDraft />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'))
    const name = await screen.findByRole('textbox', { name: 'Name' })
    await expect(name).toHaveFocus()
    await userEvent.clear(name)
    await userEvent.keyboard('{Enter}')
    await expect(name).toHaveFocus()
    await expect(name).toHaveAccessibleDescription('Enter a name.')
    await fadeIn(screen.getByRole('dialog'))
  },
}
export const ErrorInDark: Drawn = { ...withError, globals: { theme: 'dark', accent: 'graphite' } }
export const ErrorInBlue: Drawn = { ...withError, globals: { theme: 'light', accent: 'blue' } }
export const ErrorInBlueDark: Drawn = { ...withError, globals: { theme: 'dark', accent: 'blue' } }
