import { defineRecipe, defineSlotRecipe } from '@pandacss/dev/define'
import { textBox } from '../field-box.ts'
import { overlay } from '../overlay.ts'
import { forcedColors, whenHidden } from '../states.ts'

export const textFieldRecipe = defineRecipe({
  className: 'text-field',
  description: 'The box of a text field.',
  jsx: ['TextField'],
  staticCss: ['*'],
  base: textBox,
})

/** What the box leaves free for an icon: its own padding, 20 px and a gap. */
const besideIcon = 'calc(token(spacing.3) + token(sizes.icon.default) + token(spacing.2))'

export const textFieldFrameRecipe = defineSlotRecipe({
  className: 'text-field-frame',
  description: 'An icon before a text field, or a control at its end.',
  slots: ['root', 'icon', 'action'],
  jsx: ['TextField'],
  staticCss: ['*'],
  base: {
    root: {
      display: 'grid',
      alignItems: 'center',
      ...whenHidden,
      width: '100%',
      minWidth: '0',
      '& > *': { gridArea: '1 / 1' },
      '&:has(> [data-side="start"]) > input': { paddingInlineStart: besideIcon },
      '&:has(> [data-side="end"]) > input': { paddingInlineEnd: 'calc(token(sizes.control.tool) + token(spacing.1))' },
      // The app shows its own cross, so the one of the browser goes.
      '& > input::-webkit-search-cancel-button': { display: 'none' },
    },
    icon: {
      display: 'flex',
      marginInlineStart: 'calc(token(spacing.3) + token(borderWidths.stroke.subtle))',
      color: 'fg.muted',
      // A press on it reaches the box below.
      pointerEvents: 'none',
      zIndex: '1',
      '& > svg': { width: 'icon.default', height: 'icon.default' },
      ':disabled ~ &': { color: 'fg.disabled', [forcedColors]: { color: 'GrayText' } },
    },
    // Two pixels inside the box, so the edge and the ring stay whole.
    action: {
      justifySelf: 'end',
      display: 'flex',
      marginInlineEnd: '0.5',
      zIndex: '1',
      // The list under the box says that it is open, so the sign stays quiet.
      '& > [aria-expanded="true"]:not(:active)': { [overlay.name]: 'transparent' },
    },
  },
})
