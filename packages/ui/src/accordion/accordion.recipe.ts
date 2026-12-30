import { defineSlotRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { changeOfColour, focusRing, forcedColors, quietStates } from '../states.ts'

const canMove = '@media (prefers-reduced-motion: no-preference)'

export const accordionRecipe = defineSlotRecipe({
  className: 'accordion',
  description: 'Titles, each with more under it.',
  slots: ['root', 'item', 'title', 'words', 'sign', 'content'],
  jsx: ['Accordion', 'AccordionItem'],
  staticCss: ['*'],
  base: {
    root: { borderBlockStart: 'token(borderWidths.stroke.subtle) solid token(colors.border.default)' },
    item: { borderBlockEnd: 'token(borderWidths.stroke.subtle) solid token(colors.border.default)' },
    title: {
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      gap: '3',
      minHeight: 'control.row',
      paddingBlock: '3',
      paddingInline: '2',
      borderRadius: 'control',
      color: 'fg.default',
      backgroundImage: overlay.image,
      textStyle: 'body.strong',
      listStyle: 'none',
      cursor: 'pointer',
      WebkitTapHighlightColor: 'transparent',
      transition: changeOfColour,
      ...quietStates,
      '&::-webkit-details-marker': { display: 'none' },
      '&:focus-visible': { ...focusRing, outlineOffset: '-2px' },
    },
    words: { flex: '1', minWidth: '0', overflowWrap: 'anywhere' },
    sign: {
      flex: 'none',
      color: 'fg.muted',
      'details[open] > summary > &': { rotate: '180deg' },
      [canMove]: { transition: 'rotate token(durations.popover) token(easings.standard)' },
      [forcedColors]: { color: 'inherit' },
    },
    content: { paddingInline: '2', paddingBlockEnd: '4', color: 'fg.default', textStyle: 'body.default', overflowWrap: 'anywhere', '& > :first-child': { marginBlockStart: '0' }, '& > :last-child': { marginBlockEnd: '0' } },
  },
})
