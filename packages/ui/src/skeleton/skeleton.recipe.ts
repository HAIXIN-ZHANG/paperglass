import { defineRecipe } from '@pandacss/dev/define'
import { forcedColors, whenHidden } from '../states.ts'

export const skeletonRecipe = defineRecipe({
  className: 'skeleton',
  description: 'The place of something that has not arrived.',
  jsx: ['Skeleton'],
  staticCss: ['*'],
  base: { display: 'block', ...whenHidden, maxWidth: '100%', backgroundColor: 'state.current', [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid GrayText' } },
  variants: {
    kind: {
      // As high as small letters, in the middle of a line.
      text: { height: '14px', marginBlock: 'calc((1lh - 14px) / 2)', borderRadius: 'label' },
      circle: { flex: 'none', width: 'token(spacing.10)', height: 'token(spacing.10)', borderRadius: 'full' },
      block: { height: 'token(spacing.16)', borderRadius: 'control' },
    },
  },
  defaultVariants: { kind: 'text' },
})
