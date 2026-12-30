import { defineConfig } from '@pandacss/dev'
import presetBase from '@pandacss/preset-base'
import { buttonRecipe } from './src/button/button.recipe.ts'
import { checkboxRecipe } from './src/checkbox/checkbox.recipe.ts'
import { dialogActionsRecipe, dialogRecipe } from './src/dialog/dialog.recipe.ts'
import { fieldRecipe } from './src/field/field.recipe.ts'
import { iconButtonRecipe } from './src/icon-button/icon-button.recipe.ts'
import { overlay } from './src/overlay.ts'
import { prefix, turn } from './src/prefix.ts'
import { selectRecipe } from './src/select/select.recipe.ts'
import { textAreaRecipe } from './src/text-area/text-area.recipe.ts'
import { textFieldRecipe } from './src/text-field/text-field.recipe.ts'
import { textLinkRecipe } from './src/text-link/text-link.recipe.ts'
import { primitives } from './src/tokens/primitives.ts'
import { borderWidths, durations, easings, fonts, spacing } from './src/tokens/scales.ts'
import { colors, fontSizes, lineHeights, radii, shadows, sizes } from './src/tokens/semantic.ts'
import { textStyles } from './src/tokens/text-styles.ts'

export default defineConfig({
  prefix,
  // Imported, not named, so the published preset carries it and an app does not have to install it.
  presets: [presetBase],
  preflight: false,
  include: ['./src/**/*.{ts,tsx}'],
  outdir: 'styled-system',
  // Node, which renders pages on a server, does not guess a missing extension.
  forceImportExtension: true,
  conditions: {
    dark: '[data-theme="dark"] &',
    accentBlue: '[data-accent="blue"] &',
    // One selector in :is(), so that it outranks each attribute alone.
    accentBlueDark:
      ':is([data-accent="blue"][data-theme="dark"], [data-accent="blue"] [data-theme="dark"], [data-theme="dark"] [data-accent="blue"]) &',
    cornersSmall: '[data-corners="small"] &',
    cornersLarge: '[data-corners="large"] &',
    mouse: '@media (hover: hover) and (pointer: fine)',
  },
  globalVars: { [overlay.name]: overlay.property },
  theme: {
    tokens: { colors: primitives, spacing, borderWidths, fonts, durations, easings },
    semanticTokens: { colors, sizes, fontSizes, lineHeights, radii, shadows },
    textStyles,
    keyframes: { [turn]: { to: { rotate: '1turn' } } },
    recipes: { button: buttonRecipe, textLink: textLinkRecipe, iconButton: iconButtonRecipe, textField: textFieldRecipe, textArea: textAreaRecipe, dialogActions: dialogActionsRecipe },
    slotRecipes: { checkbox: checkboxRecipe, dialog: dialogRecipe, field: fieldRecipe, select: selectRecipe },
  },
})
