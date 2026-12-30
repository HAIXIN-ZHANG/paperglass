/** The box that takes an answer. TextField, TextArea and Select share it, so it is written once. */
import { fade, forcedColors, pointer, whenHidden } from './states.ts'

/** `under` is the selector for a pointer on a box that can be changed. */
const fieldBox = (under: string) => ({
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
  [pointer]: { [under]: { borderColor: 'border.control' } },
  // Laid over the edge, and not a thicker edge: the text stays where it is.
  '&:focus-visible': {
    outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)',
    outlineOffset: 'calc(-1 * token(borderWidths.stroke.focus))',
  },
  '&[aria-invalid="true"]': {
    borderColor: 'fg.danger',
    [pointer]: { [under]: { borderColor: 'fg.danger' } },
    '&:focus-visible': { outlineColor: 'fg.danger' },
  },
} as const)

const disabledBox = {
  borderColor: 'border.default',
  color: 'fg.disabled',
  backgroundColor: 'bg.disabled',
  cursor: 'default',
  // Safari on a phone makes these words paler still.
  opacity: '1',
  WebkitTextFillColor: 'currentcolor',
  [forcedColors]: { borderColor: 'GrayText', color: 'GrayText' },
} as const

/** For words that a person types. */
export const textBox = {
  ...fieldBox('&:hover:not(:read-only, :disabled)'),
  '&::placeholder': { color: 'fg.muted', opacity: '1' },
  '&:read-only': { backgroundColor: 'bg.subtle' },
  '&:disabled': { ...disabledBox, '&::placeholder': { color: 'fg.disabled' } },
} as const

/** For a choice. The browser counts it as read-only, so that state has no place here. */
export const choiceBox = { ...fieldBox('&:hover:not(:disabled)'), '&:disabled': disabledBox } as const
