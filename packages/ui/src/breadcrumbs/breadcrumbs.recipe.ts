import { defineSlotRecipe } from '@pandacss/dev/define'

export const breadcrumbsRecipe = defineSlotRecipe({
  className: 'breadcrumbs',
  description: 'The way from the first page to this one.',
  slots: ['root', 'list', 'step'],
  jsx: ['Breadcrumbs'],
  staticCss: ['*'],
  base: {
    root: { minWidth: '0' },
    list: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', margin: '0', padding: '0', listStyle: 'none', color: 'fg.default', textStyle: 'label.link' },
    step: {
      display: 'inline-flex',
      alignItems: 'center',
      minWidth: '0',
      minHeight: 'control.link',
      overflowWrap: 'anywhere',
      // Drawn, so a screen reader does not say it.
      '& + &::before': { content: '"/" / ""', marginInline: '2', color: 'fg.muted' },
    },
  },
})
