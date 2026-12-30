import { defineSlotRecipe } from '@pandacss/dev/define'
import { forcedColors } from '../states.ts'

const canMove = '@media (prefers-reduced-motion: no-preference)'
const moves = 'token(durations.window) token(easings.standard)'

export const toastRecipe = defineSlotRecipe({
  className: 'toast',
  description: 'News about what just happened, over the page.',
  slots: ['region', 'root', 'sign', 'words', 'title', 'description', 'action'],
  jsx: ['Toaster'],
  staticCss: ['*'],
  base: {
    region: { outline: 'none' },
    root: {
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '3',
      width: 'min(380px, 100vw - 2 * token(spacing.4))',
      paddingBlock: '2',
      paddingInlineStart: '4',
      paddingInlineEnd: '2',
      borderRadius: 'menu',
      overflowWrap: 'anywhere',
      color: 'fg.default',
      backgroundColor: 'bg.surface',
      boxShadow: 'window',
      // Where it stands among the others comes from the script.
      translate: 'var(--x) var(--y)',
      opacity: 'var(--opacity)',
      zIndex: 'var(--z-index)',
      height: 'var(--height)',
      [canMove]: { transition: `translate ${moves}, opacity ${moves}, height ${moves}` },
      '&:focus-visible': { outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)', outlineOffset: '0.5' },
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
    },
    // In the middle of the first line, which is as high as the cross.
    sign: { flex: 'none', display: 'flex', alignItems: 'center', height: 'control.tool', '& > svg': { width: 'icon.default', height: 'icon.default' } },
    words: { flex: '1', minWidth: '0', paddingBlock: 'calc((token(sizes.control.tool) - 1lh) / 2)', textStyle: 'note.default' },
    title: { textStyle: 'note.strong' },
    description: { color: 'fg.muted' },
    action: { flex: 'none', display: 'flex', alignItems: 'center', height: 'control.tool' },
  },
  variants: {
    tone: {
      info: { sign: { color: 'fg.muted' } },
      success: { sign: { color: 'fg.success' } },
      danger: { sign: { color: 'fg.danger' } },
    },
  },
  defaultVariants: { tone: 'info' },
})
