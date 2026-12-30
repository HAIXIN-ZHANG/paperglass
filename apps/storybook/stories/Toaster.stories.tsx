import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect } from 'react'
import { Button, createToaster, Toaster } from 'paperglass'
import { Row } from './sheet.tsx'

const news = createToaster()

const meta = {
  title: 'Feedback/Toaster',
  component: Toaster,
  args: { queue: news, label: 'News', closeLabel: 'Close' },
  argTypes: { queue: { control: false } },
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = { render: (args) => <><Row><Button variant="secondary" onClick={() => { news.show({ title: 'Address saved', tone: 'success' }) }}>Good news</Button><Button variant="secondary" onClick={() => { news.show({ title: 'Order moved to the archive', action: { label: 'Undo', onClick: () => { news.show({ title: 'It is back' }) } } }) }}>With one thing to do</Button><Button variant="secondary" onClick={() => { news.show({ title: 'Not saved', description: 'There is no connection.', tone: 'danger' }) }}>Bad news</Button></Row><Toaster {...args} /></> }

const first = createToaster()
const Waiting = () => {
  useEffect(() => {
    const close = [first.show({ title: 'Not saved', description: 'There is no connection.', tone: 'danger' })]
    return () => { close.forEach((it) => { it() }) }
  }, [])
  return <Toaster queue={first} label="News" closeLabel="Close" />
}

/** Bad news stays until the person closes it. */
export const BadNews: Drawn = { render: () => <Waiting /> }
