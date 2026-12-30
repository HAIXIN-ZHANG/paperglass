import { defineSlotRecipe } from '@pandacss/dev/define'
import { choiceDescription, choiceHover, choiceMark, choicePressed, choiceRoot, choiceWords, edge } from '../choice.ts'
import { overlay } from '../overlay.ts'
import { focusRing, forcedColors, pointer } from '../states.ts'

export const radioRecipe = defineSlotRecipe({
  className: 'radio',
  description: 'A ring with a dot, and the words beside it.',
  slots: ['root', 'ring', 'words', 'description'],
  jsx: ['Radio'],
  staticCss: ['*'],
  base: {
    root: { ...choiceRoot, gridTemplateColumns: 'auto minmax(0, 1fr)', width: 'fit-content' },
    ring: {
      ...choiceMark,
      width: 'control.checkbox',
      height: 'control.checkbox',
      // In the middle of the first line, whatever the size of the text.
      marginBlockStart: 'calc((1lh - token(sizes.control.checkbox)) / 2)',
      boxShadow: edge('border.control'),
      [pointer]: { [choiceHover]: { [overlay.name]: 'token(colors.state.hover)' } },
      [choicePressed]: { [overlay.name]: 'token(colors.state.pressed)' },
      '&:focus-visible': focusRing,
      '[aria-invalid="true"] &:not(:disabled)': { boxShadow: edge('fg.danger') },
      '&:checked': {
        backgroundColor: 'accent.default',
        '&:not(:disabled)': { boxShadow: 'none' },
        '&::before': { content: '""', position: 'absolute', inset: '6px', borderRadius: 'full', backgroundColor: 'fg.onAccent' },
        [pointer]: { [choiceHover]: { [overlay.name]: 'token(colors.button.hover)' } },
        [choicePressed]: { [overlay.name]: 'token(colors.button.pressed)' },
      },
      '&:disabled': {
        backgroundColor: 'bg.disabled',
        boxShadow: edge('border.default'),
        '&::before': { backgroundColor: 'fg.disabled' },
      },
      // The system draws its own ring here, in its own colours.
      [forcedColors]: { appearance: 'auto', '&::before': { display: 'none' } },
    },
    words: choiceWords,
    description: choiceDescription,
  },
})
