import { defineRecipe } from '@pandacss/dev/define'
import { overlay } from '../overlay.ts'
import { turn } from '../prefix.ts'
import { changeOfColour, disabled, focusRing, forcedColors, hover, pointer, pressed, quietStates, whenHidden } from '../states.ts'

const canMove = '@media (prefers-reduced-motion: no-preference)'

// Each variant sets its own colour, and a variant wins over the base, so this belongs to the variants too.
const disabledWords = { color: 'fg.disabled', [forcedColors]: { color: 'GrayText' } }

const disabledCapsule = {
  ...disabledWords,
  background: 'token(colors.bg.disabled)',
  // Drawn inside the box, so a button keeps its width when it is disabled.
  boxShadow: 'inset 0 0 0 token(borderWidths.stroke.subtle) token(colors.border.default)',
}

/** The words go out of sight, not out of the page: they keep the width, and a screen reader still says them. */
const loading = {
  position: 'relative',
  cursor: 'default',
  WebkitTextFillColor: 'transparent',
  '& > *': { opacity: '0' },
  '&::after': {
    content: '""',
    boxSizing: 'border-box',
    position: 'absolute',
    inset: '0',
    // As designed: 18 px in the box of an icon, open for a quarter.
    width: 'calc(token(sizes.icon.default) - token(spacing.0.5))',
    height: 'calc(token(sizes.icon.default) - token(spacing.0.5))',
    margin: 'auto',
    border: 'token(borderWidths.stroke.focus) solid currentcolor',
    borderRadius: 'full',
    maskImage: 'conic-gradient(#000 75%, transparent 0)',
  },
  // The system draws words that have no colour in its own, so here they take the one of the ground.
  [forcedColors]: { WebkitTextFillColor: 'ButtonFace' },
  [canMove]: { '&::after': { animation: `${turn} token(durations.turn) linear infinite` } },
}

/** The ground is its own, and everything else of a solid button is the same. */
const solid = (ground: string) => ({
  color: 'fg.onAccent',
  backgroundColor: ground,
  backgroundImage: `linear-gradient(token(colors.white.8), token(colors.white.0) 75%), ${overlay.image}`,
  boxShadow: 'button.main',
  [pointer]: { [hover]: { [overlay.name]: 'token(colors.button.hover)' } },
  [pressed]: { [overlay.name]: 'token(colors.button.pressed)' },
  [disabled]: disabledCapsule,
})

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
    ...whenHidden,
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
    '&:focus-visible': focusRing,
    [disabled]: { cursor: 'default' },
    '&[data-loading]': loading,
    '& > svg': { flex: 'none', width: 'icon.default', height: 'icon.default' },
    // The system removes grounds and shadows here, so every variant needs an edge of its own.
    [forcedColors]: {
      border: 'token(borderWidths.stroke.subtle) solid ButtonText',
      [disabled]: { borderColor: 'GrayText' },
    },
  },
  variants: {
    variant: {
      primary: solid('accent.default'),
      danger: solid('button.danger'),
      secondary: {
        color: 'fg.link',
        backgroundColor: 'bg.raised',
        boxShadow: 'button.quiet',
        ...quietStates,
        [disabled]: disabledCapsule,
      },
      plain: { color: 'fg.link', ...quietStates, [disabled]: disabledWords },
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
