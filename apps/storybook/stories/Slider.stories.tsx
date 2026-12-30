import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Field, Slider } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const Distance = () => {
  const [far, setFar] = useState(12)
  return (
    <div style={{ maxWidth: '20rem' }}>
      <Field label="Deliver within" description={`${far} kilometres from the studio`}>
        <Slider min={1} max={50} value={far} aria-valuetext={`${far} kilometres`} onChange={(event) => { setFar(event.target.valueAsNumber) }} />
      </Field>
    </div>
  )
}

const meta = {
  title: 'Fields/Slider',
  component: Slider,
  args: { defaultValue: 40, 'aria-label': 'Distance' },
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = {}

/** The value in words stands near it. */
export const InAField: Drawn = { render: () => <Distance /> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><div style={{ maxWidth: '20rem' }}><Field label="Distance"><Slider defaultValue={40} /></Field><Field label="Not now"><Slider defaultValue={40} disabled /></Field></div></FourThemes>,
}
