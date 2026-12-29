import { defineRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'

const pointer = '@media (hover: hover) and (pointer: fine)'
const canMove = '@media (prefers-reduced-motion: no-preference)'
const forcedColors = '@media (forced-colors: active)'

const hover = '&:hover:not(:active, :disabled)'
const pressed = '&:active:not(:disabled)'

const changeOfColour = ['color', 'background-color', overlay.name]
  .map((property) => `${property} token(durations.colour) token(easings.standard)`)
  .join(', ')

const quietStates = {
  [pointer]: { [hover]: { [overlay.name]: 'token(colors.state.hover)' } },
  [pressed]: { [overlay.name]: 'token(colors.state.pressed)', color: 'fg.default' },
}

// Each variant sets its own colour, and a variant wins over the base, so this belongs to the variants too.
const disabledWords = { color: 'fg.disabled', [forcedColors]: { color: 'GrayText' } }

const disabledCapsule = {
  ...disabledWords,
  background: 'token(colors.bg.disabled)',
  // Drawn inside the box, so a button keeps its width when it is disabled.
  boxShadow: 'inset 0 0 0 token(borderWidths.stroke.subtle) token(colors.border.default)',
}

export const buttonRecipe = defineRecipe({
  className: 'button',
  description: 'The capsule of a button, and of a link that looks like one.',
  jsx: ['Button', 'ButtonLink'],
  // An app may choose a variant at run time, which Panda cannot see in its source.
  // Without this the button would lose its style there, and nothing would say so.
  staticCss: ['*'],
  base: {
    appearance: 'none',
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    margin: '0',
    paddingBlock: '1',
    border: '0',
    borderRadius: 'full',
    background: 'transparent',
    backgroundImage: overlay.image,
    textAlign: 'center',
    textDecoration: 'none',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: changeOfColour,
    [canMove]: {
      transition: `${changeOfColour}, scale token(durations.press) token(easings.standard)`,
      [pressed]: { scale: '0.98' },
    },
    '&:focus-visible': {
      outline: 'token(borderWidths.stroke.focus) solid token(colors.focus.ring)',
      outlineOffset: '0.5',
    },
    '&:disabled': { cursor: 'default' },
    '& > svg': { flex: 'none', width: 'icon.default', height: 'icon.default' },
    // The system removes grounds and shadows here, so every variant needs an edge of its own.
    [forcedColors]: {
      border: 'token(borderWidths.stroke.subtle) solid ButtonText',
      '&:disabled': { borderColor: 'GrayText' },
    },
  },
  variants: {
    variant: {
      primary: {
        color: 'fg.onAccent',
        backgroundColor: 'accent.default',
        backgroundImage: `linear-gradient(token(colors.white.8), token(colors.white.0) 75%), ${overlay.image}`,
        boxShadow: 'button.main',
        [pointer]: { [hover]: { [overlay.name]: 'token(colors.button.hover)' } },
        [pressed]: { [overlay.name]: 'token(colors.button.pressed)' },
        '&:disabled': disabledCapsule,
      },
      secondary: {
        color: 'fg.link',
        backgroundColor: 'bg.raised',
        boxShadow: 'button.quiet',
        ...quietStates,
        '&:disabled': disabledCapsule,
      },
      plain: { color: 'fg.link', ...quietStates, '&:disabled': disabledWords },
    },
    size: {
      md: { minHeight: 'control.button', paddingInline: '5', textStyle: 'label.button' },
      lg: { minHeight: 'control.buttonLarge', paddingInline: '6', textStyle: 'label.buttonLarge' },
    },
  },
  compoundVariants: [
    { variant: 'plain', size: 'md', css: { paddingInline: '3', textStyle: 'label.plain' } },
    { variant: 'plain', size: 'lg', css: { paddingInline: '4', textStyle: 'label.plainLarge' } },
  ],
  defaultVariants: { variant: 'primary', size: 'md' },
})
