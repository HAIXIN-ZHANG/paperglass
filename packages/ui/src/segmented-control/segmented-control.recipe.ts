import { defineSlotRecipe } from '@pandacss/dev/define'
import { fade, focusRing, forcedColors, pointer, whenHidden } from '../states.ts'

export const segmentedControlRecipe = defineSlotRecipe({
  className: 'segmented-control',
  description: 'A few short choices side by side, one of them on.',
  slots: ['root', 'choice', 'input'],
  jsx: ['SegmentedControl'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      display: 'inline-flex',
      ...whenHidden,
      maxWidth: '100%',
      padding: '3px',
      borderRadius: 'full',
      backgroundColor: 'bg.groove',
      boxShadow: 'inset 0 0 0 token(borderWidths.stroke.subtle) token(colors.border.rim)',
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid ButtonText' },
    },
    choice: {
      boxSizing: 'border-box',
      position: 'relative',
      flex: '1 1 auto',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '2',
      minWidth: '0',
      minHeight: 'control.choice',
      paddingInline: '4',
      borderRadius: 'full',
      color: 'fg.muted',
      textStyle: 'label.plain',
      textAlign: 'center',
      cursor: 'pointer',
      WebkitTapHighlightColor: 'transparent',
      transition: fade('color', 'background-color', 'box-shadow'),
      '& > svg': { flex: 'none', width: 'icon.default', height: 'icon.default' },
      [pointer]: { '&:hover:not(:has(:disabled))': { color: 'fg.default' } },
      '&:has(:checked)': { color: 'fg.default', backgroundColor: 'bg.raised', boxShadow: 'button.quiet' },
      '&:has(:focus-visible)': focusRing,
      '&:has(:disabled)': { color: 'fg.disabled', cursor: 'default' },
      [forcedColors]: {
        '&:has(:checked)': { color: 'HighlightText', backgroundColor: 'Highlight', forcedColorAdjust: 'none' },
        '&:has(:disabled)': { color: 'GrayText' },
      },
    },
    // It lies over its words, unseen, so a press and a screen reader find it where it stands.
    input: { appearance: 'none', position: 'absolute', inset: '0', width: '100%', height: '100%', margin: '0', opacity: '0', cursor: 'inherit' },
  },
})
