import { defineSlotRecipe } from '@pandacss/dev/define'
import { layerRoot } from '../layer.ts'
import { menuPanel } from '../menu/menu.recipe.ts'
import { whenHidden } from '../states.ts'

export const comboboxRecipe = defineSlotRecipe({
  className: 'combobox',
  description: 'A field that finds an answer in a long list.',
  slots: ['root', 'layer', 'panel', 'list', 'sign', 'empty'],
  jsx: ['Combobox'],
  staticCss: ['*'],
  base: {
    root: { display: 'block', width: '100%', minWidth: '0', ...whenHidden },
    layer: layerRoot,
    // As wide as the field, and about eight rows high.
    panel: { ...menuPanel, width: '100%', minWidth: '0', maxWidth: 'none', maxHeight: 'min(18rem, var(--available-height, 100dvh))' },
    list: { outline: 'none' },
    sign: { flex: 'none', color: 'fg.link', '&[hidden]': { display: 'none' } },
    empty: { paddingInline: '2', paddingBlock: '1.5', color: 'fg.muted', textStyle: 'note.default' },
  },
})
