import { defineRecipe } from '@pandacss/dev/define'
import { prefix } from '../prefix.ts'
import { fade, focusRing, forcedColors, pointer, whenHidden } from '../states.ts'

const thumb = 'token(spacing.5)'
const track = 'token(spacing.1.5)'
/** The middle of the thumb: it stays inside the ends of the track. */
const middle = `calc(${thumb} / 2 + (100% - ${thumb}) * var(--${prefix}-slider-part, 0.5))`
const line = (to: 'right' | 'left', colour: string) => `linear-gradient(to ${to}, token(colors.${colour}) ${middle}, token(colors.state.current) 0)`

const theTrack = {
  boxSizing: 'border-box',
  height: track,
  borderRadius: 'full',
  backgroundImage: line('right', 'accent.default'),
} as const
const theThumb = {
  appearance: 'none',
  boxSizing: 'border-box',
  width: thumb,
  height: thumb,
  border: 'token(borderWidths.stroke.focus) solid token(colors.accent.default)',
  borderRadius: 'full',
  backgroundColor: 'bg.canvas',
  transition: fade('background-color', 'box-shadow'),
} as const
const under = { boxShadow: '0 0 0 6px token(colors.state.hover)' }

export const sliderRecipe = defineRecipe({
  className: 'slider',
  description: 'A value between two ends, for when about right is enough.',
  jsx: ['Slider'],
  staticCss: ['*'],
  base: {
    appearance: 'none',
    display: 'block',
    ...whenHidden,
    width: '100%',
    minWidth: '0',
    // As high as a finger needs, and the track is in the middle.
    height: 'control.link',
    margin: '0',
    borderRadius: 'control',
    background: 'none',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    '&:focus-visible': focusRing,
    '&::-webkit-slider-runnable-track': theTrack,
    '&::-moz-range-track': theTrack,
    '&::-webkit-slider-thumb': { ...theThumb, marginBlockStart: `calc((${track} - ${thumb}) / 2)` },
    '&::-moz-range-thumb': theThumb,
    '&:dir(rtl)': { '&::-webkit-slider-runnable-track': { backgroundImage: line('left', 'accent.default') }, '&::-moz-range-track': { backgroundImage: line('left', 'accent.default') } },
    [pointer]: { '&:hover:not(:disabled)': { '&::-webkit-slider-thumb': under, '&::-moz-range-thumb': under } },
    '&:disabled': {
      cursor: 'default',
      '&::-webkit-slider-runnable-track': { backgroundImage: line('right', 'fg.disabled') },
      '&::-moz-range-track': { backgroundImage: line('right', 'fg.disabled') },
      '&::-webkit-slider-thumb': { borderColor: 'fg.disabled' },
      '&::-moz-range-thumb': { borderColor: 'fg.disabled' },
    },
    // The system draws all of it here, in its own colours.
    [forcedColors]: { appearance: 'auto' },
  },
})
