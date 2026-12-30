import { defineTokens } from '@pandacss/dev/define'

const px = (value: number) => ({ value: `${value}px` })

export const spacing = defineTokens.spacing({
  0.5: px(2),
  1: px(4),
  1.5: px(6),
  2: px(8),
  3: px(12),
  4: px(16),
  5: px(20),
  6: px(24),
  8: px(32),
  10: px(40),
  12: px(48),
  16: px(64),
})

export const borderWidths = defineTokens.borderWidths({
  stroke: {
    subtle: { value: '1px', description: 'A hairline.' },
    control: { value: '1.5px', description: 'The edge of a checkbox.' },
    focus: { value: '2px', description: 'The focus ring. It stands 2 px away from the control.' },
  },
})

export const fonts = defineTokens.fonts({
  ui: {
    value: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif',
    description: 'The interface font: the one of the system.',
  },
})

export const durations = defineTokens.durations({
  press: { value: '80ms', description: 'A press.' },
  colour: { value: '120ms', description: 'A change of colour.' },
  popover: { value: '200ms', description: 'A menu or a popover opens.' },
  window: { value: '320ms', description: 'A dialog, a sheet or a side panel opens.' },
  turn: { value: '900ms', description: 'One turn of the ring while something loads.' },
})

export const easings = defineTokens.easings({
  standard: { value: 'cubic-bezier(.2, .8, .2, 1)', description: 'Everything else. It stops on its target.' },
  sheet: { value: 'cubic-bezier(.18, .86, .24, 1.08)', description: 'What slides in from the lower edge.' },
})
