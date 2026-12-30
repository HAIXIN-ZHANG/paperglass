import { defineRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { changeOfColour, disabled, focusRing, forcedColors, pressed, quietStates, whenHidden } from '../states.ts'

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
    // What it opened is still there.
    '&[aria-expanded="true"]': { [overlay.name]: 'token(colors.state.hover)' },
    // Something stays on. The tint of a pointer or a press is laid over this ground.
    '&[aria-pressed="true"]': { color: 'fg.link', backgroundColor: 'state.current', [pressed]: { color: 'fg.link' } },
    [disabled]: { color: 'fg.disabled', cursor: 'default', '&[aria-pressed="true"]': { backgroundColor: 'bg.disabled' } },
    '& > svg': { flex: 'none', width: 'icon.default', height: 'icon.default' },
    // The system removes grounds here, so the button needs an edge of its own.
    [forcedColors]: {
      border: 'token(borderWidths.stroke.subtle) solid ButtonText',
      '&[aria-pressed="true"]': { color: 'HighlightText', backgroundColor: 'Highlight', borderColor: 'Highlight', [pressed]: { color: 'HighlightText' } },
      [disabled]: { color: 'GrayText', borderColor: 'GrayText', '&[aria-pressed="true"]': { backgroundColor: 'ButtonFace' } },
    },
  },
})
