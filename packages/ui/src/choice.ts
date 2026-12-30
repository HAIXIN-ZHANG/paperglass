/** A mark with words beside it that a person switches on. Radio and Switch share it, so it is written once. */
import { overlay } from './overlay.ts'
import { fade, forcedColors, whenHidden } from './states.ts'

/** The words belong to the control, so a pointer on them shows on the mark too. */
export const choiceHover = '&:is(:hover, :hover > *):not(:active, :active > *, :disabled)'
export const choicePressed = '&:is(:active, :active > *):not(:disabled)'

/** Drawn inside the mark, so it takes no room and is as thin as designed on every screen. */
export const edge = (colour: string) => `inset 0 0 0 token(borderWidths.stroke.control) token(colors.${colour})`

export const choiceRoot = {
  boxSizing: 'border-box',
  display: 'grid',
  ...whenHidden,
  alignContent: 'center',
  alignItems: 'start',
  columnGap: '3',
  minHeight: 'control.touch',
  // One line stands in the middle of the 44 px. Two lines or more keep this distance from the next one.
  paddingBlock: '2',
  color: 'fg.default',
  textStyle: 'body.default',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  '&:has(> :disabled)': { color: 'fg.disabled', cursor: 'default', [forcedColors]: { color: 'GrayText' } },
} as const

export const choiceMark = {
  appearance: 'none',
  boxSizing: 'border-box',
  position: 'relative',
  margin: '0',
  borderRadius: 'full',
  font: 'inherit',
  backgroundColor: 'bg.canvas',
  backgroundImage: overlay.image,
  cursor: 'inherit',
  transition: fade('background-color', 'box-shadow', overlay.name),
} as const

export const choiceWords = { minWidth: '0', overflowWrap: 'anywhere' } as const
export const choiceDescription = {
  display: 'block',
  color: 'fg.muted',
  textStyle: 'note.default',
  ':disabled ~ * > &': { color: 'inherit' },
} as const
