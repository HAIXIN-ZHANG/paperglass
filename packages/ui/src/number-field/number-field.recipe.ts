import { defineSlotRecipe } from '@pandacss/dev/define'
import { whenHidden } from '../states.ts'

export const numberFieldRecipe = defineSlotRecipe({
  className: 'number-field',
  description: 'A number with a step down and a step up.',
  slots: ['root', 'steps'],
  jsx: ['NumberField'],
  staticCss: ['*'],
  base: {
    root: {
      display: 'grid',
      alignItems: 'center',
      ...whenHidden,
      width: '100%',
      minWidth: '0',
      '& > *': { gridArea: '1 / 1' },
      '& > input': {
        paddingInlineEnd: 'calc(2 * token(sizes.control.tool) + token(spacing.1))',
        fontVariantNumeric: 'tabular-nums',
        appearance: 'textfield',
        '&::-webkit-inner-spin-button, &::-webkit-outer-spin-button': { appearance: 'none', margin: '0' },
      },
    },
    steps: { justifySelf: 'end', display: 'flex', marginInlineEnd: '0.5', zIndex: '1' },
  },
})
