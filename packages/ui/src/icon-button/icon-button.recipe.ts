import { defineRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { changeOfColour, focusRing, forcedColors, quietStates, whenHidden } from '../states.ts'

export const iconButtonRecipe = defineRecipe({
  className: 'icon-button',
  description: 'A square around an icon.',
  jsx: ['IconButton'],
  staticCss: ['*'],
  base: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...whenHidden,
    flex: 'none',
    width: 'control.tool',
    height: 'control.tool',
    margin: '0',
    padding: '0',
    border: '0',
    borderRadius: 'control',
    color: 'fg.default',
    background: 'transparent',
    backgroundImage: overlay.image,
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: changeOfColour,
    ...quietStates,
    '&:focus-visible': focusRing,
    '&:disabled': { color: 'fg.disabled', cursor: 'default' },
    '& > svg': { flex: 'none', width: 'icon.default', height: 'icon.default' },
    // The system removes grounds here, so the button needs an edge of its own.
    [forcedColors]: {
      border: 'token(borderWidths.stroke.subtle) solid ButtonText',
      '&:disabled': { color: 'GrayText', borderColor: 'GrayText' },
    },
  },
})
