import { defineSlotRecipe } from '@pandacss/dev/define'
import { layerMotion, layerRoot } from '../layer.ts'
import { forcedColors } from '../states.ts'

export const popoverRecipe = defineSlotRecipe({
  className: 'popover',
  description: 'More about one thing, over the page.',
  slots: ['layer', 'root', 'title', 'content'],
  jsx: ['Popover'],
  staticCss: ['*'],
  base: {
    layer: layerRoot,
    root: {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '2',
      // About 40 letters on a line.
      width: '300px',
      maxWidth: 'var(--available-width, 100vw)',
      maxHeight: 'var(--available-height, 100dvh)',
      padding: '4',
      borderRadius: 'menu',
      overflowY: 'auto',
      overscrollBehavior: 'contain',
      overflowWrap: 'anywhere',
      backgroundColor: 'bg.surface',
      boxShadow: 'window',
      outline: 'none',
      ...layerMotion,
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
    },
    title: { margin: '0', color: 'fg.default', textStyle: 'note.strong' },
    content: { display: 'flex', flexDirection: 'column', gap: '3', color: 'fg.muted', textStyle: 'note.default', '& > p': { margin: '0' } },
  },
})
