import { defineRecipe } from '@pandacss/dev/define'
import { textBox } from '../field-box.ts'

export const textAreaRecipe = defineRecipe({
  className: 'text-area',
  description: 'The box of a text area.',
  jsx: ['TextArea'],
  staticCss: ['*'],
  // Pulled wider, it would leave its place.
  base: { ...textBox, paddingBlock: '2', resize: 'vertical' },
})
