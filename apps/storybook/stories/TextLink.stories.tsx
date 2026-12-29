import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink, TextLink, type TextLinkProps } from 'paperglass'
import { FourThemes, Row, StateSheet } from './sheet.tsx'

const meta = {
  title: 'Components/TextLink',
  component: TextLink,
  args: { children: 'See all updates', href: '#updates' },
  argTypes: {
    children: { control: 'text', description: 'The words. Say where the link goes, so that they make sense alone.', table: { type: { summary: 'ReactNode' } } },
    href: { control: 'text', description: 'Where it goes. Required, unless `as` is a component that takes something else.', table: { type: { summary: 'string' } } },
    as: { control: false, description: 'The link component of your router. Its own props are then allowed and checked.', table: { type: { summary: 'ElementType' }, defaultValue: { summary: "'a'" } } },
    className: { control: false, description: 'Added after the classes of the link. Your styles win.', table: { type: { summary: 'string' } } },
  },
} satisfies Meta<TextLinkProps>

export default meta
type Story = StoryObj<typeof meta>

const States = () => (
  <StateSheet rows={['link']} states={['rest', 'hover', 'pressed', 'focus']} show={(_, state) => (
    <TextLink href="#updates" data-shown={state}>See all</TextLink>
  )} />
)

export const Playground: Story = {}

/** The second way to go, beside the first. */
export const BesideAButton: Story = {
  render: () => (
    <Row>
      <ButtonLink href="#guide">Read the guide</ButtonLink>
      <TextLink href="#examples" style={{ marginInlineStart: 'var(--pg-spacing-2)' }}>See examples</TextLink>
    </Row>
  ),
}

/** The words line up with the list. The ground of a pressed link reaches 4 px past them. */
export const UnderAList: Story = {
  render: () => (
    <div style={{ font: '400 1rem/1.5rem var(--pg-fonts-ui)' }}>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <li>Dark theme</li>
        <li>Smaller corners</li>
      </ul>
      <TextLink href="#updates">See all updates</TextLink>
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
