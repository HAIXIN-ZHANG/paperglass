import { defineRecipe } from '@pandacss/dev/define'
import { fade, forcedColors, pointer, whenHidden } from '../states.ts'

const invalid = '&[aria-invalid="true"]'

export const textFieldRecipe = defineRecipe({
  className: 'text-field',
  description: 'The box of a text field.',
  jsx: ['TextField'],
  staticCss: ['*'],
  base: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'block',
    ...whenHidden,
    width: '100%',
    minWidth: '0',
    minHeight: 'control.field',
    margin: '0',
    paddingBlock: '1',
    paddingInline: '3',
    border: 'token(borderWidths.stroke.subtle) solid token(colors.border.field)',
    borderRadius: 'control',
    color: 'fg.default',
    backgroundColor: 'bg.canvas',
    textStyle: 'body.default',
    // What the browser draws inside, such as the ground of a field it has filled in, follows the theme.
    colorScheme: 'light',
    _dark: { colorScheme: 'dark' },
    transition: fade('border-color', 'background-color'),
    '&::placeholder': { color: 'fg.muted', opacity: '1' },
    [pointer]: { '&:hover:not(:read-only, :disabled)': { borderColor: 'border.control' } },
    // Laid over the edge, and not a thicker edge: the text stays where it is.
    '&:focus-visible': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)',
      outlineOffset: 'calc(-1 * token(borderWidths.stroke.focus))',
    },
    [invalid]: {
      borderColor: 'fg.danger',
      [pointer]: { '&:hover:not(:read-only, :disabled)': { borderColor: 'fg.danger' } },
      '&:focus-visible': { outlineColor: 'fg.danger' },
    },
    '&:read-only': { backgroundColor: 'bg.subtle' },
    '&:disabled': {
      borderColor: 'border.default',
      color: 'fg.disabled',
      backgroundColor: 'bg.disabled',
      cursor: 'default',
      // Safari on a phone makes these words paler still.
      opacity: '1',
      WebkitTextFillColor: 'currentcolor',
      '&::placeholder': { color: 'fg.disabled' },
      [forcedColors]: { borderColor: 'GrayText', color: 'GrayText' },
    },
  },
})
