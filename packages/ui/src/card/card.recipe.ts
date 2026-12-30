import { defineSlotRecipe } from '@pandacss/dev/define'
import { whenHidden } from '../states.ts'

export const cardRecipe = defineSlotRecipe({
  className: 'card',
  description: 'What belongs together, inside one line.',
  slots: ['root', 'header', 'title', 'action', 'content'],
  jsx: ['Card'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '4',
      ...whenHidden,
      minWidth: '0',
      padding: '6',
      border: 'token(borderWidths.stroke.subtle) solid token(colors.border.default)',
      borderRadius: 'card',
      color: 'fg.default',
      // It lies on the page, so it has a line and no shadow. A shadow is for what floats.
      backgroundColor: 'bg.surface',
      textStyle: 'body.default',
      overflowWrap: 'anywhere',
      // Less room at the sides on a phone.
      '@media (width < 480px)': { padding: '4' },
    },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4', minHeight: 'control.link' },
    title: { flex: '1', minWidth: '0', margin: '0', textStyle: 'title.item' },
    // A larger control may reach past the line of the title without making it higher.
    action: { flex: 'none', marginBlock: '-1.5' },
    content: { display: 'flex', flexDirection: 'column', gap: '3', minWidth: '0', '& > p': { margin: '0' } },
  },
})
