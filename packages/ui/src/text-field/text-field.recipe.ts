import { defineRecipe } from '@pandacss/dev/define'
import { textBox } from '../field-box.ts'

export const textFieldRecipe = defineRecipe({
  className: 'text-field',
  description: 'The box of a text field.',
  jsx: ['TextField'],
  staticCss: ['*'],
  base: textBox,
})
