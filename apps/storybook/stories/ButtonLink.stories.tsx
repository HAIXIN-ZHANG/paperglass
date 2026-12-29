import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink, type ButtonLinkProps } from 'paperglass'
import { FourThemes, Row, StateSheet } from './sheet.tsx'

const meta = {
  title: 'Components/ButtonLink',
  component: ButtonLink,
  args: { children: 'Read the guide', href: '#guide' },
  argTypes: {
    children: { control: 'text', description: 'The words, and an icon before them if it helps.', table: { type: { summary: 'ReactNode' } } },
    href: { control: 'text', description: 'Where it goes. Required, unless `as` is a component that takes something else.', table: { type: { summary: 'string' } } },
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'plain'],
      description: 'How strong the link is. One area has at most one `primary`, and a `Button` counts too.',
      table: { type: { summary: "'primary' | 'secondary' | 'plain'" }, defaultValue: { summary: "'primary'" } },
    },
    size: {
      control: 'inline-radio',
      options: ['md', 'lg'],
      description: '`md` is 40 px high for a mouse and 44 px for a finger. `lg` is always 44 px, for the first action of a page.',
      table: { type: { summary: "'md' | 'lg'" }, defaultValue: { summary: "'md'" } },
    },
    as: { control: false, description: 'The link component of your router. Its own props are then allowed and checked.', table: { type: { summary: 'ElementType' }, defaultValue: { summary: "'a'" } } },
    className: { control: false, description: 'Added after the classes of the link. Your styles win.', table: { type: { summary: 'string' } } },
  },
} satisfies Meta<ButtonLinkProps>

export default meta
type Story = StoryObj<typeof meta>

const variants = ['primary', 'secondary', 'plain'] as const
const states = ['rest', 'hover', 'pressed', 'focus'] as const

const States = (props: Pick<ButtonLinkProps, 'size'>) => (
  <StateSheet rows={variants} states={states} show={(variant, state) => (
    <ButtonLink {...props} href="#guide" variant={variant} data-shown={state}>Start</ButtonLink>
  )} />
)

export const Playground: Story = {}

/** Primary is the main way on. The others lead to other places. */
export const Variants: Story = {
  render: () => (
    <Row>
      <ButtonLink href="#guide">Read the guide</ButtonLink>
      <ButtonLink href="#examples" variant="secondary">See examples</ButtonLink>
      <ButtonLink href="#back" variant="plain">Back</ButtonLink>
    </Row>
  ),
}

/** The large size is for the first action of a page. */
export const Large: Story = {
  render: () => (
    <Row>
      <ButtonLink href="#guide" size="lg">Read the guide</ButtonLink>
      <ButtonLink href="#examples" size="lg" variant="secondary">See examples</ButtonLink>
      <ButtonLink href="#back" size="lg" variant="plain">Back</ButtonLink>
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
