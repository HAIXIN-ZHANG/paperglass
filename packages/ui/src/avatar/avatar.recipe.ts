import { defineSlotRecipe } from '@pandacss/dev/define'
import { forcedColors, whenHidden } from '../states.ts'

export const avatarRecipe = defineSlotRecipe({
  className: 'avatar',
  description: 'A person or a team, as a picture or a letter or two.',
  slots: ['root', 'image', 'letters'],
  jsx: ['Avatar'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      flex: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...whenHidden,
      borderRadius: 'full',
      overflow: 'hidden',
      color: 'fg.link',
      backgroundColor: 'state.current',
      userSelect: 'none',
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
    },
    image: { width: '100%', height: '100%', objectFit: 'cover', '&[hidden]': { display: 'none' } },
    letters: { '&[hidden]': { display: 'none' } },
  },
  variants: {
    size: {
      sm: { root: { width: 'token(spacing.6)', height: 'token(spacing.6)', textStyle: 'caption.strong' } },
      md: { root: { width: 'token(spacing.10)', height: 'token(spacing.10)', textStyle: 'note.strong' } },
    },
  },
  defaultVariants: { size: 'md' },
})
