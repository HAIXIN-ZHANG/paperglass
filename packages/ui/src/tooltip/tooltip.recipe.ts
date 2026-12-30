import { defineSlotRecipe } from '@pandacss/dev/define'
import { layerMotion, layerRoot } from '../layer.ts'
import { forcedColors } from '../states.ts'

export const tooltipRecipe = defineSlotRecipe({
  className: 'tooltip',
  description: 'A few words about a control.',
  slots: ['layer', 'root'],
  jsx: ['Tooltip'],
  staticCss: ['*'],
  base: {
    layer: layerRoot,
    root: {
      boxSizing: 'border-box',
      maxWidth: 'min(18rem, 100vw - 2 * token(spacing.2))',
      paddingInline: '3',
      paddingBlock: '1.5',
      borderRadius: 'control',
      overflowWrap: 'anywhere',
      backgroundColor: 'bg.surface',
      boxShadow: 'card',
      textStyle: 'caption.default',
      ...layerMotion,
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
    },
  },
})
