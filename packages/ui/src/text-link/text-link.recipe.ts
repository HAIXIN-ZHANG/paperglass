import { defineRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { changeOfColour, focusRing, hover, pointer, pressed, whenHidden } from '../states.ts'

export const textLinkRecipe = defineRecipe({
  className: 'text-link',
  description: 'A link that stands alone.',
  jsx: ['TextLink'],
  staticCss: ['*'],
  base: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    ...whenHidden,
    position: 'relative',
    // Keeps the ground below on top of whatever the link lies on.
    isolation: 'isolate',
    minHeight: 'control.link',
    borderRadius: 'control',
    color: 'fg.link',
    textStyle: 'label.link',
    textDecoration: 'none',
    WebkitTapHighlightColor: 'transparent',
    transition: changeOfColour,
    // The ground reaches past the words, and the words still line up with the text around them.
    '&::before': {
      content: '""',
      position: 'absolute',
      insetBlock: '0',
      insetInline: 'calc(-1 * token(spacing.1))',
      zIndex: '-1',
      borderRadius: 'inherit',
      backgroundImage: overlay.image,
      transition: changeOfColour,
    },
    [pointer]: {
      [hover]: {
        textDecorationLine: 'underline',
        textDecorationThickness: 'token(borderWidths.stroke.subtle)',
        textUnderlineOffset: 'token(spacing.1)',
      },
    },
    [pressed]: {
      color: 'fg.default',
      '&::before': { [overlay.name]: 'token(colors.state.pressed)' },
    },
    '&:focus-visible': focusRing,
  },
})
