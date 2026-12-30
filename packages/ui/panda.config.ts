import { defineConfig } from '@pandacss/dev'
import presetBase from '@pandacss/preset-base'
import { accordionRecipe } from './src/accordion/accordion.recipe.ts'
import { avatarRecipe } from './src/avatar/avatar.recipe.ts'
import { badgeRecipe } from './src/badge/badge.recipe.ts'
import { breadcrumbsRecipe } from './src/breadcrumbs/breadcrumbs.recipe.ts'
import { buttonRecipe } from './src/button/button.recipe.ts'
import { cardRecipe } from './src/card/card.recipe.ts'
import { checkboxRecipe } from './src/checkbox/checkbox.recipe.ts'
import { codeFieldRecipe } from './src/code-field/code-field.recipe.ts'
import { comboboxRecipe } from './src/combobox/combobox.recipe.ts'
import { datePickerRecipe } from './src/date-picker/date-picker.recipe.ts'
import { dialogActionsRecipe, dialogRecipe } from './src/dialog/dialog.recipe.ts'
import { fieldRecipe } from './src/field/field.recipe.ts'
import { fileUploadRecipe } from './src/file-upload/file-upload.recipe.ts'
import { iconButtonRecipe } from './src/icon-button/icon-button.recipe.ts'
import { menuItemRecipe, menuRecipe } from './src/menu/menu.recipe.ts'
import { noticeRecipe } from './src/notice/notice.recipe.ts'
import { numberFieldRecipe } from './src/number-field/number-field.recipe.ts'
import { overlay } from './src/overlay.ts'
import { paginationRecipe } from './src/pagination/pagination.recipe.ts'
import { popoverRecipe } from './src/popover/popover.recipe.ts'
import { flow, prefix, turn } from './src/prefix.ts'
import { progressRecipe } from './src/progress/progress.recipe.ts'
import { radioRecipe } from './src/radio/radio.recipe.ts'
import { segmentedControlRecipe } from './src/segmented-control/segmented-control.recipe.ts'
import { selectRecipe } from './src/select/select.recipe.ts'
import { skeletonRecipe } from './src/skeleton/skeleton.recipe.ts'
import { sliderRecipe } from './src/slider/slider.recipe.ts'
import { stepsRecipe } from './src/steps/steps.recipe.ts'
import { switchRecipe } from './src/switch/switch.recipe.ts'
import { tabsRecipe } from './src/tabs/tabs.recipe.ts'
import { tagsFieldRecipe } from './src/tags-field/tags-field.recipe.ts'
import { textAreaRecipe } from './src/text-area/text-area.recipe.ts'
import { textFieldFrameRecipe, textFieldRecipe } from './src/text-field/text-field.recipe.ts'
import { textLinkRecipe } from './src/text-link/text-link.recipe.ts'
import { toastRecipe } from './src/toast/toast.recipe.ts'
import { primitives } from './src/tokens/primitives.ts'
import { borderWidths, durations, easings, fonts, spacing } from './src/tokens/scales.ts'
import { colors, fontSizes, lineHeights, radii, shadows, sizes } from './src/tokens/semantic.ts'
import { textStyles } from './src/tokens/text-styles.ts'
import { tooltipRecipe } from './src/tooltip/tooltip.recipe.ts'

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
    keyframes: { [turn]: { to: { rotate: '1turn' } }, [flow]: { from: { backgroundPosition: '0 0' }, to: { backgroundPosition: '100% 0' } } },
    recipes: {
      badge: badgeRecipe, button: buttonRecipe, codeField: codeFieldRecipe, dialogActions: dialogActionsRecipe, iconButton: iconButtonRecipe,
      skeleton: skeletonRecipe, slider: sliderRecipe, textArea: textAreaRecipe, textField: textFieldRecipe, textLink: textLinkRecipe,
    },
    slotRecipes: {
      accordion: accordionRecipe, avatar: avatarRecipe, breadcrumbs: breadcrumbsRecipe, card: cardRecipe, checkbox: checkboxRecipe,
      combobox: comboboxRecipe, datePicker: datePickerRecipe, dialog: dialogRecipe, field: fieldRecipe, fileUpload: fileUploadRecipe,
      menu: menuRecipe, menuItem: menuItemRecipe, notice: noticeRecipe, numberField: numberFieldRecipe, pagination: paginationRecipe,
      popover: popoverRecipe, progress: progressRecipe, radio: radioRecipe, segmentedControl: segmentedControlRecipe, select: selectRecipe,
      steps: stepsRecipe, switchControl: switchRecipe, tabs: tabsRecipe, tagsField: tagsFieldRecipe, textFieldFrame: textFieldFrameRecipe,
      toast: toastRecipe, tooltip: tooltipRecipe,
    },
  },
})
