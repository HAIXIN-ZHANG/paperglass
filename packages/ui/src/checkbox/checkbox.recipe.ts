import { defineSlotRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { fade, focusRing, forcedColors, pointer, whenHidden } from '../states.ts'

// The words belong to the control, so a pointer on them shows on the box too.
const hover = '&:is(:hover, :hover > *):not(:active, :active > *, :disabled)'
const pressed = '&:is(:active, :active > *):not(:disabled)'

const tick = 'polygon(5.11px 10.92px, 8.73px 14.42px, 14.93px 7.89px, 13.47px 6.51px, 8.67px 11.58px, 6.49px 9.48px)'

const dash = 'polygon(5.5px 9px, 14.5px 9px, 14.5px 11px, 5.5px 11px)'

/** Drawn inside the box, so it takes no room and is as thin as designed on every screen. */
const edge = (colour: string) => `inset 0 0 0 token(borderWidths.stroke.control) token(colors.${colour})`

export const checkboxRecipe = defineSlotRecipe({
  className: 'checkbox',
  description: 'A box with a tick or a dash, and the words beside it.',
  slots: ['root', 'box', 'words'],
  jsx: ['Checkbox'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      display: 'grid',
      ...whenHidden,
      gridTemplateColumns: 'auto minmax(0, 1fr)',
      alignContent: 'center',
      alignItems: 'start',
      columnGap: '3',
      width: 'fit-content',
      minHeight: 'control.touch',
      // One line stands in the middle of the 44 px. Two lines or more keep this distance from the next box.
      paddingBlock: '2',
      color: 'fg.default',
      textStyle: 'body.default',
      cursor: 'pointer',
      WebkitTapHighlightColor: 'transparent',
      '&:has(> :disabled)': { color: 'fg.disabled', cursor: 'default', [forcedColors]: { color: 'GrayText' } },
    },
    box: {
      appearance: 'none',
      boxSizing: 'border-box',
      position: 'relative',
      width: 'control.checkbox',
      height: 'control.checkbox',
      margin: '0',
      // In the middle of the first line, whatever the size of the text.
      marginBlockStart: 'calc((1lh - token(sizes.control.checkbox)) / 2)',
      borderRadius: 'label',
      font: 'inherit',
      backgroundColor: 'bg.canvas',
      backgroundImage: overlay.image,
      boxShadow: edge('border.control'),
      cursor: 'inherit',
      transition: fade('background-color', 'box-shadow', overlay.name),
      [pointer]: { [hover]: { [overlay.name]: 'token(colors.state.hover)' } },
      [pressed]: { [overlay.name]: 'token(colors.state.pressed)' },
      '&:focus-visible': focusRing,
      '&[aria-invalid="true"]': { boxShadow: edge('fg.danger') },
      '&:is(:checked, :indeterminate)': {
        backgroundColor: 'accent.default',
        boxShadow: 'none',
        [pointer]: { [hover]: { [overlay.name]: 'token(colors.button.hover)' } },
        [pressed]: { [overlay.name]: 'token(colors.button.pressed)' },
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: '0',
          clipPath: tick,
          backgroundColor: 'fg.onAccent',
        },
      },
      '&:indeterminate::before': { clipPath: dash },
      '&:disabled': {
        backgroundColor: 'bg.disabled',
        boxShadow: edge('border.default'),
        '&::before': { backgroundColor: 'fg.disabled' },
      },
      // The system draws its own box here, with an edge and a tick in its own colours.
      [forcedColors]: { appearance: 'auto', '&::before': { display: 'none' } },
    },
    words: { minWidth: '0', overflowWrap: 'anywhere' },
  },
})
