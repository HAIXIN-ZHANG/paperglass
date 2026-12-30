import { defineSlotRecipe } from '@pandacss/dev/define'
import { whenHidden } from '../states.ts'

/** Where the words of a checkbox begin. */
const besideTheBox = 'calc(token(sizes.control.checkbox) + token(spacing.3))'

export const fieldRecipe = defineSlotRecipe({
  className: 'field',
  description: 'A control with its name, a hint and an error.',
  slots: ['root', 'label', 'error', 'sign', 'words', 'description'],
  jsx: ['Field'],
  staticCss: ['*'],
  base: {
    root: { display: 'flex', flexDirection: 'column', minWidth: '0', overflowWrap: 'anywhere', ...whenHidden },
    label: { alignSelf: 'flex-start', color: 'fg.default', textStyle: 'note.strong' },
    error: { display: 'flex', alignItems: 'flex-start', color: 'fg.danger', textStyle: 'note.default' },
    sign: {
      flex: 'none',
      width: 'icon.default',
      height: 'icon.default',
      // Nothing at the usual size of 22 px a line. With larger text the sign stays in the middle of the first line.
      marginBlockStart: 'calc((1lh - 22px) / 2)',
    },
    words: { minWidth: '0' },
    description: { color: 'fg.muted', textStyle: 'note.default' },
  },
  variants: {
    labelled: {
      true: { root: { gap: '1.5' }, error: { gap: '1.5' } },
      // Only a checkbox has no label, and what is said about it lines up with its own words.
      false: { error: { gap: '3' }, description: { paddingInlineStart: besideTheBox } },
    },
  },
})
