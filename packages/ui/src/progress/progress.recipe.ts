import { defineSlotRecipe } from '@pandacss/dev/define'
import { flow } from '../prefix.ts'
import { forcedColors, whenHidden } from '../states.ts'

const canMove = '@media (prefers-reduced-motion: no-preference)'
const bar = { borderRadius: 'full', backgroundColor: 'accent.default', [canMove]: { transition: 'inline-size token(durations.window) token(easings.standard)' } } as const

export const progressRecipe = defineSlotRecipe({
  className: 'progress',
  description: 'How far something is.',
  slots: ['root', 'label', 'value', 'bar'],
  jsx: ['Progress'],
  staticCss: ['*'],
  base: {
    root: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '1.5', ...whenHidden, color: 'fg.default', textStyle: 'note.default' },
    label: { textStyle: 'note.strong', overflowWrap: 'anywhere' },
    value: { color: 'fg.muted', fontVariantNumeric: 'tabular-nums' },
    bar: {
      appearance: 'none',
      gridColumn: '1 / -1',
      display: 'block',
      width: '100%',
      height: 'token(spacing.1.5)',
      border: '0',
      borderRadius: 'full',
      overflow: 'hidden',
      backgroundColor: 'state.current',
      // Each engine has its own name for the part that grows.
      '&::-webkit-progress-bar': { backgroundColor: 'transparent' },
      '&::-webkit-progress-value': bar,
      '&::-moz-progress-bar': bar,
      // How long it takes is not known, so a part of the bar goes on from side to side.
      '&:indeterminate': {
        backgroundImage: 'linear-gradient(token(colors.accent.default), token(colors.accent.default))',
        backgroundSize: '40% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '50% 0',
        '&::-moz-progress-bar': { backgroundColor: 'transparent' },
        [canMove]: { animation: `${flow} calc(2 * token(durations.turn)) ease-in-out infinite alternate` },
      },
      [forcedColors]: { appearance: 'auto', height: 'token(spacing.4)' },
    },
  },
})
