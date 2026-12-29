/** How every control answers a pointer, a key and the system. The recipes share it, so it is written once. */
import { overlay } from './overlay.ts'

export const pointer = '@media (hover: hover) and (pointer: fine)'
export const forcedColors = '@media (forced-colors: active)'

export const hover = '&:hover:not(:active, :disabled)'
export const pressed = '&:active:not(:disabled)'

export const fade = (...properties: string[]) =>
  properties.map((property) => `${property} token(durations.colour) token(easings.standard)`).join(', ')

export const changeOfColour = fade('color', 'background-color', overlay.name)

/** Two pixels wide, two pixels away. It follows the corners of the control. */
export const focusRing = {
  outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)',
  outlineOffset: '0.5',
}

/** For a control without a solid ground of its own. */
export const quietStates = {
  [pointer]: { [hover]: { [overlay.name]: 'token(colors.state.hover)' } },
  [pressed]: { [overlay.name]: 'token(colors.state.pressed)', color: 'fg.default' },
}
