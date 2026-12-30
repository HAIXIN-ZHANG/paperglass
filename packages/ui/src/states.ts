/** How every control answers a pointer, a key and the system. The recipes share it, so it is written once. */
import { overlay } from './overlay.ts'

export const pointer = '@media (hover: hover) and (pointer: fine)'
export const forcedColors = '@media (forced-colors: active)'

/** `aria-disabled` keeps the focus on a button that cannot be used now, so a keyboard finds it. A button that loads has it too. */
const off = ':disabled, [aria-disabled="true"]'
export const hover = `&:hover:not(:active, ${off})`
export const pressed = `&:active:not(${off})`

/** A button that loads cannot be used either, but it keeps its colours. */
export const disabled = '&:is(:disabled, [aria-disabled="true"]:not([data-loading]))'

/**
 * A `display` of our own would show an element that has `hidden`, so every recipe that sets one adds this.
 * What the search of the browser may still find stays laid out. The browser keeps it out of sight.
 */
export const whenHidden = { '&[hidden]:not([hidden="until-found"])': { display: 'none' } }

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
