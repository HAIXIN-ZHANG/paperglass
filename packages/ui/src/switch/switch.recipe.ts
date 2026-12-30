import { defineSlotRecipe } from '@pandacss/dev/define'
import { choiceDescription, choiceHover, choiceMark, choicePressed, choiceRoot, choiceWords, edge } from '../choice.ts'
import { overlay } from '../overlay.ts'
import { focusRing, forcedColors, pointer } from '../states.ts'

const canMove = '@media (prefers-reduced-motion: no-preference)'
const slides = 'token(durations.colour) token(easings.standard)'

export const switchRecipe = defineSlotRecipe({
  className: 'switch',
  description: 'Words, and a track with a thumb that says on or off.',
  slots: ['root', 'track', 'words', 'description'],
  jsx: ['Switch'],
  staticCss: ['*'],
  base: {
    // The words come first, so a list of switches reads as a list. In the code the control comes first, for the states.
    root: { ...choiceRoot, gridTemplateColumns: 'minmax(0, 1fr) auto', width: '100%' },
    track: {
      ...choiceMark,
      gridColumn: '2',
      gridRow: '1',
      // Drawn at 40 × 24: narrower than a finger, but the whole row answers.
      width: 'token(spacing.10)',
      height: 'token(spacing.6)',
      marginBlockStart: 'calc((1lh - token(spacing.6)) / 2)',
      boxShadow: edge('border.control'),
      // The thumb grows and moves, so on and off differ without the colour.
      '&::before': {
        content: '""',
        position: 'absolute',
        insetBlock: '0',
        insetInlineStart: '5px',
        width: '14px',
        height: '14px',
        marginBlock: 'auto',
        borderRadius: 'full',
        backgroundColor: 'border.control',
        [canMove]: { transition: `inset-inline-start ${slides}, width ${slides}, height ${slides}` },
      },
      [pointer]: { [choiceHover]: { [overlay.name]: 'token(colors.state.hover)' } },
      [choicePressed]: { [overlay.name]: 'token(colors.state.pressed)' },
      '&:focus-visible': focusRing,
      '&:checked': {
        backgroundColor: 'accent.default',
        boxShadow: 'none',
        '&::before': { insetInlineStart: '19px', width: '18px', height: '18px', backgroundColor: 'fg.onAccent' },
        [pointer]: { [choiceHover]: { [overlay.name]: 'token(colors.button.hover)' } },
        [choicePressed]: { [overlay.name]: 'token(colors.button.pressed)' },
      },
      '&:disabled': {
        backgroundColor: 'bg.disabled',
        boxShadow: edge('border.default'),
        '&::before': { backgroundColor: 'fg.disabled' },
      },
      [forcedColors]: {
        border: 'token(borderWidths.stroke.subtle) solid ButtonText',
        '&::before': { insetInlineStart: '4px', backgroundColor: 'ButtonText', forcedColorAdjust: 'none' },
        '&:checked': { backgroundColor: 'Highlight', forcedColorAdjust: 'none', '&::before': { insetInlineStart: '18px', backgroundColor: 'HighlightText' } },
        '&:disabled': { borderColor: 'GrayText', backgroundColor: 'ButtonFace', '&::before': { backgroundColor: 'GrayText' } },
      },
    },
    words: { ...choiceWords, gridColumn: '1', gridRow: '1' },
    description: choiceDescription,
  },
})
