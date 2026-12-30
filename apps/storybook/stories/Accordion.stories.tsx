import type { Meta, StoryObj } from '@storybook/react-vite'
import { Accordion, AccordionItem } from 'paperglass'
import { FourThemes } from './sheet.tsx'

const meta = {
  title: 'Content/Accordion',
  component: Accordion,
  args: { children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>
/** For stories that write out their own example. */
type Drawn = StoryObj

export const Playground: Story = { render: (args) => <Accordion {...args}><AccordionItem title="How do I wash it?">By hand, or in the dishwasher at 50 degrees.</AccordionItem><AccordionItem title="Can it go in the oven?">Yes, up to 200 degrees.</AccordionItem><AccordionItem title="What if it breaks?">Write to us within 30 days.</AccordionItem></Accordion> }

/** Items with the same `name` close each other. */
export const OneAtATime: Drawn = { render: () => <Accordion><AccordionItem title="How do I wash it?" name="care">By hand, or in the dishwasher at 50 degrees.</AccordionItem><AccordionItem title="Can it go in the oven?" name="care">Yes, up to 200 degrees.</AccordionItem><AccordionItem title="What if it breaks?" name="care">Write to us within 30 days.</AccordionItem></Accordion> }

/** The four themes at once. */
export const Themes: Drawn = {
  globals: { theme: 'light', accent: 'graphite' },
  parameters: { layout: 'fullscreen' },
  render: () => <FourThemes><Accordion><AccordionItem title="How do I wash it?" open>By hand, or in the dishwasher at 50 degrees.</AccordionItem><AccordionItem title="Can it go in the oven?">Yes, up to 200 degrees.</AccordionItem><AccordionItem title="What if it breaks?">Write to us within 30 days.</AccordionItem></Accordion></FourThemes>,
}
