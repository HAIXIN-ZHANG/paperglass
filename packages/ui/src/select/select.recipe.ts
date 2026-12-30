import { defineSlotRecipe } from '@pandacss/dev/define'
import { choiceBox } from '../field-box.ts'
import { forcedColors, whenHidden } from '../states.ts'

export const selectRecipe = defineSlotRecipe({
  className: 'select',
  description: 'A box that opens a list, and the sign that says so.',
  slots: ['root', 'control', 'sign'],
  jsx: ['Select'],
  staticCss: ['*'],
  base: {
    root: { display: 'block', position: 'relative', width: '100%', minWidth: '0', ...whenHidden },
    control: {
      ...choiceBox,
      // 12 px, the sign of 20, and 8 before it.
      paddingInlineEnd: '10',
      textOverflow: 'ellipsis',
      cursor: 'pointer',
    },
    sign: {
      position: 'absolute',
      insetBlock: '0',
      insetInlineEnd: 'calc(token(spacing.3) + token(borderWidths.stroke.subtle))',
      width: 'icon.default',
      height: 'icon.default',
      marginBlock: 'auto',
      color: 'fg.muted',
      // A press on it reaches the box below.
      pointerEvents: 'none',
      [forcedColors]: { color: 'FieldText' },
      ':disabled + &': { color: 'fg.disabled', [forcedColors]: { color: 'GrayText' } },
    },
  },
})
