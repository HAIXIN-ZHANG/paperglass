import { defineRecipe, defineSlotRecipe } from '@pandacss/dev/define'
import { prefix } from '../prefix.ts'
import { forcedColors, whenHidden } from '../states.ts'

const canMove = '@media (prefers-reduced-motion: no-preference)'
const opens = 'token(durations.window) token(easings.standard)'
const margins = 'calc(2 * token(spacing.4))'

/** From edge to edge, and a strip of the page stays in sight, which closes it. */
const atTheSide = {
  width: `min(token(sizes.window.dialog), 100% - token(spacing.10))`,
  maxWidth: 'none',
  height: `var(--${prefix}-dialog-room, 100dvh)`,
  maxHeight: 'none',
  marginBlock: '0',
}
const slidesFrom = (transform: string) => ({ '@starting-style': { transform } })

export const dialogRecipe = defineSlotRecipe({
  className: 'dialog',
  description: 'A window over the page.',
  slots: ['root', 'panel', 'header', 'title', 'close', 'content'],
  jsx: ['Dialog'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      width: 'window.dialog',
      maxWidth: `calc(100% - ${margins})`,
      // `stay-in-sight.ts` says how much a keyboard on the screen leaves.
      maxHeight: `calc(var(--${prefix}-dialog-room, 100dvh) - ${margins})`,
      '&:modal': { insetBlock: `var(--${prefix}-dialog-above, 0px) var(--${prefix}-dialog-below, 0px)` },
      margin: 'auto',
      padding: '0',
      border: '0',
      borderRadius: 'window',
      overflow: 'hidden',
      color: 'fg.default',
      backgroundColor: 'bg.surface',
      boxShadow: 'window',
      textStyle: 'body.default',
      // Closed, it takes no room. Without the condition this would undo what the browser does.
      '&[open]': { display: 'flex' },
      '&::backdrop': { backgroundColor: 'bg.scrim' },
      [canMove]: {
        transition: `opacity ${opens}, transform ${opens}`,
        '&::backdrop': { transition: `opacity ${opens}` },
        '@starting-style': {
          opacity: '0',
          transform: 'translateY(token(spacing.2))',
          '&::backdrop': { opacity: '0' },
        },
      },
    },
    // All of it scrolls, so the arrow keys work from the cross too. The header stays on top while there is room.
    panel: {
      boxSizing: 'border-box',
      flex: '1',
      minWidth: '0',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      overflowWrap: 'anywhere',
      outline: 'none',
      // The system removes shadows and grounds here.
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText', borderRadius: 'window' },
    },
    header: {
      position: 'sticky',
      top: '0',
      zIndex: '1',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '6',
      paddingInline: '6',
      paddingBlockStart: '6',
      paddingBlockEnd: '2',
      backgroundColor: 'bg.surface',
    },
    title: {
      flex: '1',
      minWidth: '0',
      margin: '0',
      // One line stands in the middle of the cross, and of two lines the first does.
      paddingBlock: 'calc((token(sizes.control.tool) - 1lh) / 2)',
      textStyle: 'title.item',
    },
    // As wide as the cross, which lines up with the content. The area that answers reaches past it.
    close: { flex: 'none', display: 'flex', justifyContent: 'center', width: 'token(spacing.3)' },
    content: {
      display: 'flex',
      flexDirection: 'column',
      gap: '5',
      paddingInline: '6',
      paddingBlockEnd: '6',
      '& > p': { margin: '0' },
    },
  },
  variants: {
    place: {
      center: {},
      start: { root: { ...atTheSide, marginInline: '0 auto', borderStartStartRadius: '0', borderEndStartRadius: '0', [canMove]: slidesFrom('translateX(calc(-1 * token(spacing.12)))') } },
      end: { root: { ...atTheSide, marginInline: 'auto 0', borderStartEndRadius: '0', borderEndEndRadius: '0', [canMove]: slidesFrom('translateX(token(spacing.12))') } },
      bottom: {
        root: {
          width: '100%',
          maxWidth: '100%',
          marginBlock: 'auto 0',
          borderEndStartRadius: '0',
          borderEndEndRadius: '0',
          boxShadow: 'sheet',
          [canMove]: slidesFrom('translateY(token(spacing.12))'),
        },
        // Clear of the bar at the lower edge of a phone.
        content: { paddingBlockEnd: 'max(token(spacing.6), env(safe-area-inset-bottom))' },
      },
    },
  },
  defaultVariants: { place: 'center' },
})

export const dialogActionsRecipe = defineRecipe({
  className: 'dialog-actions',
  description: 'The buttons at the end of a dialog.',
  jsx: ['DialogActions'],
  staticCss: ['*'],
  base: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: '2',
    ...whenHidden,
    '@media (width < 480px)': { '& > *': { flex: '1' } },
  },
})
