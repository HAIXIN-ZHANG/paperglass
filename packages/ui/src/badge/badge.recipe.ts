import { defineRecipe } from '@pandacss/dev/define'
import { forcedColors, whenHidden } from '../states.ts'

const tone = (name: 'info' | 'success' | 'warning' | 'danger') => ({ color: `fg.${name}`, backgroundColor: `bg.${name}` }) as const

export const badgeRecipe = defineRecipe({
  className: 'badge',
  description: 'A word or two about the state of something.',
  jsx: ['Badge'],
  staticCss: ['*'],
  base: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    ...whenHidden,
    maxWidth: '100%',
    minHeight: 'token(spacing.6)',
    paddingInline: '2',
    paddingBlock: '0.5',
    borderRadius: 'full',
    textStyle: 'caption.strong',
    // A little smaller than the 20 px of a control, so it does not outweigh the word.
    '& > svg': { flex: 'none', width: '14px', height: '14px' },
    [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
  },
  variants: {
    tone: {
      neutral: { color: 'fg.muted', backgroundColor: 'bg.subtle', boxShadow: 'inset 0 0 0 token(borderWidths.stroke.subtle) token(colors.border.default)' },
      info: tone('info'),
      success: tone('success'),
      warning: tone('warning'),
      danger: tone('danger'),
    },
  },
  defaultVariants: { tone: 'neutral' },
})
