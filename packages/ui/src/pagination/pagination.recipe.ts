import { defineSlotRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { changeOfColour, focusRing, forcedColors, quietStates, whenHidden } from '../states.ts'

const off = { color: 'fg.disabled', cursor: 'default', [forcedColors]: { color: 'GrayText' } }

export const paginationRecipe = defineSlotRecipe({
  className: 'pagination',
  description: 'The pages of a long list.',
  slots: ['root', 'page', 'more'],
  jsx: ['Pagination'],
  staticCss: ['*'],
  base: {
    root: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1', ...whenHidden },
    page: {
      appearance: 'none',
      boxSizing: 'border-box',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 'control.tool',
      height: 'control.tool',
      margin: '0',
      paddingBlock: '0',
      paddingInline: '2',
      border: '0',
      borderRadius: 'control',
      color: 'fg.default',
      background: 'transparent',
      backgroundImage: overlay.image,
      textStyle: 'label.plain',
      textDecoration: 'none',
      fontVariantNumeric: 'tabular-nums',
      cursor: 'pointer',
      WebkitTapHighlightColor: 'transparent',
      transition: changeOfColour,
      ...quietStates,
      '&:focus-visible': focusRing,
      '&[aria-current="page"]': { color: 'fg.link', backgroundColor: 'state.current', [forcedColors]: { color: 'HighlightText', backgroundColor: 'Highlight', forcedColorAdjust: 'none' } },
      '&[data-disabled]': off,
    },
    more: { minWidth: 'token(spacing.5)', textAlign: 'center', color: 'fg.muted' },
  },
})
