import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, TagsField } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const labels = { remove: (tag: string) => `Remove ${tag}`, added: (tag: string) => `Added ${tag}`, removed: (tag: string) => `Removed ${tag}`, selected: (tag: string) => `${tag}, press Delete to remove` }

const meta = {
  title: 'Fields/TagsField',
  component: TagsField,
  args: { 'aria-label': 'Labels', defaultValue: ['cup', 'sand'], labels, placeholder: 'Add a label', onValueChange: fn() },
  argTypes: { labels: { control: false }, value: { control: false }, defaultValue: { control: false } },
} satisfies Meta<typeof TagsField>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** Enter or a comma ends a label. */
export const InAField: Drawn = { render: () => <div style={{ maxWidth: '20rem' }}><Field label="Labels" description="Enter or a comma ends a label."><TagsField labels={labels} defaultValue={['cup', 'sand']} /></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="Labels"><TagsField labels={labels} defaultValue={['cup', 'sand', 'made by hand']} /></Field><br /><Field label="Labels"><TagsField disabled labels={labels} defaultValue={['plate']} /></Field></div></FourThemes>,
}
