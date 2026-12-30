import { defineSlotRecipe } from '@pandacss/dev/define'
import { forcedColors, whenHidden } from '../states.ts'

const tone = (name: 'info' | 'success' | 'warning' | 'danger') => ({ root: { backgroundColor: `bg.${name}` }, sign: { color: `fg.${name}` }, title: { color: `fg.${name}` } }) as const

export const noticeRecipe = defineSlotRecipe({
  className: 'notice',
  description: 'Something to know, in its place on the page.',
  slots: ['root', 'sign', 'words', 'title'],
  jsx: ['Notice'],
  staticCss: ['*'],
  base: {
    root: {
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '3',
      ...whenHidden,
      paddingBlock: '3',
      paddingInline: '4',
      borderRadius: 'menu',
      color: 'fg.default',
      textStyle: 'note.default',
      overflowWrap: 'anywhere',
      [forcedColors]: { border: 'token(borderWidths.stroke.subtle) solid CanvasText' },
    },
    // In the middle of the first line.
    sign: { flex: 'none', marginBlockStart: 'calc((1lh - token(sizes.icon.default)) / 2)' },
    words: { flex: '1', minWidth: '0', '& > p': { margin: '0' } },
    title: { textStyle: 'note.strong' },
  },
  variants: { tone: { info: tone('info'), success: tone('success'), warning: tone('warning'), danger: tone('danger') } },
  defaultVariants: { tone: 'info' },
})
