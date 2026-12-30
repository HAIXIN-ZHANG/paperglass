import { defineSlotRecipe } from '@pandacss/dev/define'
import { layerMotion, layerRoot } from '../layer.ts'
import { forcedColors } from '../states.ts'

/** The ground of a list over the page. A combobox has the same. */
export const menuPanel = {
  boxSizing: 'border-box',
  // Wide enough for two words, and never wider than a phone.
  minWidth: '10rem',
  maxWidth: 'min(20rem, var(--available-width, 100vw))',
  maxHeight: 'var(--available-height, 100dvh)',
  padding: '1',
  borderRadius: 'menu',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  backgroundColor: 'bg.surface',
  boxShadow: 'window',
  textStyle: 'label.plain',
  outline: 'none',
  ...layerMotion,
  [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
} as const

export const menuRecipe = defineSlotRecipe({
  className: 'menu',
  description: 'A list of things to do, over the page.',
  slots: ['layer', 'root', 'group', 'label', 'separator'],
  jsx: ['Menu', 'MenuGroup', 'MenuSeparator'],
  staticCss: ['*'],
  base: {
    layer: layerRoot,
    root: menuPanel,
    group: { display: 'block' },
    label: { paddingInline: '2', paddingBlock: '1.5', color: 'fg.muted', textStyle: 'caption.strong' },
    separator: {
      height: '0',
      marginBlock: '1',
      marginInline: '2',
      border: '0',
      borderBlockStart: 'token(borderWidths.stroke.subtle) solid token(colors.border.default)',
    },
  },
})

export const menuItemRecipe = defineSlotRecipe({
  className: 'menu-item',
  description: 'One thing to do in a menu.',
  slots: ['root', 'icon', 'words'],
  jsx: ['MenuItem'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      minHeight: 'control.menuRow',
      paddingInline: '2',
      paddingBlock: '1',
      // Follows the corner of the menu, which is 4 px away.
      borderRadius: 'control',
      color: 'fg.default',
      textDecoration: 'none',
      outline: 'none',
      cursor: 'pointer',
      userSelect: 'none',
      WebkitTapHighlightColor: 'transparent',
      // The arrow keys and the pointer move the same mark, so there is only ever one.
      '&[data-highlighted]': { backgroundColor: 'state.hover' },
      '&[data-disabled]': { color: 'fg.disabled', cursor: 'default' },
      [forcedColors]: {
        '&[data-highlighted]': { color: 'HighlightText', backgroundColor: 'Highlight', forcedColorAdjust: 'none' },
        '&[data-disabled]': { color: 'GrayText' },
      },
    },
    icon: {
      flex: 'none',
      display: 'inline-flex',
      color: 'fg.muted',
      '& > svg': { width: 'icon.default', height: 'icon.default' },
      '[data-disabled] > &': { color: 'inherit' },
      [forcedColors]: { color: 'inherit' },
    },
    words: { flex: '1', minWidth: '0', overflowWrap: 'anywhere' },
  },
  variants: {
    tone: {
      neutral: {},
      danger: {
        root: { color: 'fg.danger', '&[data-highlighted]': { backgroundColor: 'bg.danger' } },
        icon: { color: 'inherit' },
      },
    },
  },
  defaultVariants: { tone: 'neutral' },
})
