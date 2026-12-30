import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, FileUpload } from 'paperglass'
import { fn } from 'storybook/test'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Fields/FileUpload',
  component: FileUpload,
  args: { children: 'Drop photos here, PNG or JPEG, up to 5 MB.', maxFiles: 3, accept: ['image/png', 'image/jpeg'], maxFileSize: 5e6, labels: { choose: 'Choose files', remove: (name: string) => `Remove ${name}` }, onFilesChange: fn(), onReject: fn() },
  argTypes: { labels: { control: false }, children: { control: false } },
} satisfies Meta<typeof FileUpload>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = { render: (args) => <Field label="Photos"><FileUpload {...args} /></Field> }

/** Say in the error why a file was turned away. */
export const InAField: Drawn = { render: () => <div style={{ maxWidth: '26rem' }}><Field label="Photos" error="cup.tiff is not a PNG or a JPEG."><FileUpload maxFiles={3} labels={{ choose: 'Choose files', remove: (name) => `Remove ${name}` }}>Drop photos here, PNG or JPEG, up to 5 MB.</FileUpload></Field></div> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '26rem' }}><Field label="Photos"><FileUpload labels={{ choose: 'Choose files', remove: (name) => `Remove ${name}` }}>Drop photos here.</FileUpload></Field></div></FourThemes>,
}
