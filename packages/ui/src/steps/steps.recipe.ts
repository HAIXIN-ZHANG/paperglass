import { defineSlotRecipe } from '@pandacss/dev/define'
import { forcedColors } from '../states.ts'

export const stepsRecipe = defineSlotRecipe({
  className: 'steps',
  description: 'The parts of a longer way, and where one is.',
  slots: ['root', 'step', 'mark', 'words'],
  jsx: ['Steps'],
  staticCss: ['*'],
  base: {
    root: { display: 'flex', gap: '3', margin: '0', padding: '0', listStyle: 'none', textStyle: 'note.strong', '@media (width < 480px)': { flexDirection: 'column', gap: '2' } },
    step: {
      flex: '1',
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      minWidth: '0',
      color: 'fg.muted',
      '&[aria-current="step"]': { color: 'fg.default' },
      // A line on to the next one.
      '&:last-child': { flex: 'none' },
      '&:not(:last-child)::after': { content: '""', flex: '1', minWidth: 'token(spacing.3)', height: '1px', backgroundColor: 'border.default', '@media (width < 480px)': { display: 'none' } },
    },
    mark: {
      boxSizing: 'border-box',
      flex: 'none',
      display: 'grid',
      placeItems: 'center',
      width: 'token(spacing.6)',
      height: 'token(spacing.6)',
      borderRadius: 'full',
      border: 'token(borderWidths.stroke.control) solid token(colors.border.control)',
      textStyle: 'caption.strong',
      '& > svg': { width: 'token(spacing.4)', height: 'token(spacing.4)' },
      '[aria-current="step"] > &': { borderColor: 'accent.default', color: 'fg.onAccent', backgroundColor: 'accent.default', [forcedColors]: { color: 'HighlightText', backgroundColor: 'Highlight', forcedColorAdjust: 'none' } },
      '[data-done] > &': { borderColor: 'transparent', color: 'fg.link', backgroundColor: 'state.current' },
    },
    words: { minWidth: '0', overflowWrap: 'anywhere' },
  },
})
