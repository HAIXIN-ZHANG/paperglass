import { defineSemanticTokens } from '@pandacss/dev/define'

const role = (light: string, dark: string, description: string) => ({
  value: { base: `{colors.${light}}`, _dark: `{colors.${dark}}` },
  description,
})

/**
 * A colour computed from the accent. It is declared again wherever a theme or an accent begins,
 * because a CSS variable keeps the accent of the element it was declared on.
 */
const fromAccent = (light: string, dark: string, description: string) => ({
  value: { base: light, _dark: dark, _accentBlue: light, _accentBlueDark: dark },
  description,
})

const accent = '{colors.accent.default}'
const accentTint = (amount: string) => `color-mix(in srgb, ${accent} ${amount}, transparent)`

export const colors = defineSemanticTokens.colors({
  bg: {
    canvas: role('neutral.0', 'neutral.950', 'The page itself.'),
    surface: role('neutral.0', 'neutral.900', 'A window over the page, such as a dialog or a menu.'),
    subtle: role('neutral.50', 'neutral.800', 'A quiet area on the page.'),
    raised: role('neutral.0', 'neutral.750', 'A quiet button, or the chosen part of a group.'),
    groove: role('neutral.200', 'neutral.1000', 'The track of a segmented control, and nothing else. Do not put a plain button on it.'),
    disabled: role('neutral.50', 'neutral.800', 'A control that cannot be used now.'),
    scrim: role('black.22', 'black.40', 'The shade between the page and an open dialog.'),
    danger: role('red.lightSoft', 'red.darkSoft', 'The soft ground of a danger message.'),
    success: role('green.lightSoft', 'green.darkSoft', 'The soft ground of a success message.'),
    warning: role('amber.lightSoft', 'amber.darkSoft', 'The soft ground of a warning message.'),
    info: role('blue.lightSoft', 'blue.darkSoft', 'The soft ground of an info message.'),
  },
  fg: {
    default: role('neutral.850', 'neutral.100', 'Text and icons.'),
    muted: role('neutral.650', 'neutral.350', 'Secondary text.'),
    disabled: role('neutral.400', 'neutral.500', 'Words of a control that cannot be used now. At least 3.3:1, by choice.'),
    onAccent: role('neutral.0', 'neutral.950', 'Words on a solid accent ground: white in light, ink in dark.'),
    link: fromAccent(accent, accent, 'Links, and the words of quiet and plain buttons. Follows the accent.'),
    danger: role('red.light', 'red.dark', 'Words and icons of a danger message.'),
    success: role('green.light', 'green.dark', 'Words and icons of a success message.'),
    warning: role('amber.light', 'amber.dark', 'Words and icons of a warning message.'),
    info: role('blue.light', 'blue.dark', 'Words and icons of an info message.'),
  },
  accent: {
    default: {
      value: {
        base: '{colors.graphite.light}',
        _dark: '{colors.graphite.dark}',
        _accentBlue: '{colors.blue.light}',
        _accentBlueDark: '{colors.blue.dark}',
      },
      description: 'The one accent. A theme changes this role.',
    },
  },
  focus: { ring: fromAccent(accent, accent, 'The keyboard focus ring. Follows the accent.') },
  border: {
    default: role('neutral.150', 'neutral.700', 'A hairline between things, and the edge of a disabled control. Decoration only.'),
    control: role('neutral.600', 'neutral.300', 'The edge of a checkbox or a radio.'),
    field: role('neutral.450', 'neutral.450', 'The edge of a text field, a text area or a select. At least 3:1 on every ground.'),
    rim: role('shadeLight.5', 'white.5', 'The faint edge of a groove.'),
  },
  state: {
    hover: role('shadeLight.5', 'shadeDark.6', 'Laid over any ground under the pointer.'),
    pressed: role('shadeLight.9-5', 'shadeDark.11', 'Laid over any ground while pressed.'),
    current: fromAccent(accentTint('10%'), accentTint('16%'), 'The chosen row or option, computed from the accent. In the dark, do not lay it on bg.raised.'),
  },
  button: {
    hover: role('navy.8', 'white.14', 'Laid over a solid button under the pointer. It carries its own transparency: do not multiply it by an opacity.'),
    danger: role('red.light', 'red.dark', 'The ground of a solid button that destroys something.'),
    pressed: role('navy.16', 'navyDeep.14', 'Laid over a solid button while pressed. It carries its own transparency: do not multiply it by an opacity.'),
  },
})

/** A finger is the base, so a device that says nothing gets the larger size. */
const control = (mouse: string, touch: string, description: string) => ({
  value: mouse === touch ? touch : { base: touch, _mouse: mouse },
  description,
})

export const sizes = defineSemanticTokens.sizes({
  control: {
    button: control('40px', '44px', 'A button.'),
    buttonLarge: control('44px', '44px', 'The first action of a page.'),
    tool: control('36px', '44px', 'An icon button.'),
    link: control('32px', '44px', 'A text link that stands alone.'),
    field: control('40px', '44px', 'A text field.'),
    row: control('48px', '52px', 'A row of a list.'),
    menuRow: control('34px', '44px', 'A row of a menu.'),
    choice: control('34px', '38px', 'One part of a segmented choice. The area that answers a finger is 44.'),
    chip: control('32px', '32px', 'A chip. The area that answers a finger is 44.'),
    touch: control('44px', '44px', 'The least a finger can hit.'),
    checkbox: control('20px', '20px', 'The box of a checkbox. The whole row answers, and it is 44 high.'),
  },
  icon: { default: control('20px', '20px', 'An icon inside a control.') },
  window: { dialog: control('420px', '420px', 'The width of a dialog on a wide screen.') },
})

/** Type is in rem, so it follows the text size the reader chose in the browser. */
export const fontSizes = defineSemanticTokens.fontSizes({
  ui: { button: control('0.9375rem', '1rem', 'The words of a button: 15 px, or 16 px for a finger.') },
})

export const lineHeights = defineSemanticTokens.lineHeights({
  ui: { button: control('1.25rem', '1.375rem', 'The line of button words: 20 px with 15 px, 22 px with 16 px.') },
})

const corner = (medium: string, small: string, large: string, description: string) => ({
  value: { base: medium, _cornersSmall: small, _cornersLarge: large },
  description,
})

export const radii = defineSemanticTokens.radii({
  label: corner('6px', '4px', '8px', 'A label or a checkbox.'),
  control: corner('8px', '6px', '12px', 'A row, a field or an icon button.'),
  menu: corner('12px', '8px', '16px', 'A menu.'),
  card: corner('16px', '12px', '20px', 'A card or a panel.'),
  window: corner('20px', '16px', '28px', 'A dialog.'),
  full: { value: '999px', description: 'A button. The same in every theme.' },
})

const shadow = (light: string, dark: string, description: string) => ({ value: { base: light, _dark: dark }, description })

export const shadows = defineSemanticTokens.shadows({
  button: {
    main: shadow(
      'inset 0 1px 0 {colors.white.16}, 0 1px 3px {colors.navyDrop.24}',
      'inset 0 1px 0 {colors.white.28}, 0 1px 3px {colors.black.28}',
      'A solid button.',
    ),
    quiet: shadow(
      '0 0 0 1px {colors.shadeLight.13}, 0 1px 3px {colors.shadeLight.7}',
      '0 0 0 1px {colors.shadeDark.13}, 0 1px 3px {colors.black.28}',
      'A quiet button, or a raised part. The rim is decoration: the words identify the button.',
    ),
  },
  card: shadow(
    '0 0 0 1px {colors.shadeLight.5}, 0 8px 20px -14px {colors.shadeLight.22}',
    '0 0 0 1px {colors.shadeDark.6}, 0 8px 20px -14px {colors.black.60}',
    'A card on the page.',
  ),
  window: shadow(
    '0 0 0 1px {colors.shadeLight.7}, 0 12px 28px -8px {colors.shadeLight.20}',
    '0 0 0 1px {colors.shadeDark.10}, 0 12px 28px -8px {colors.black.60}',
    'A dialog or a menu over the page.',
  ),
  sheet: shadow(
    '0 0 0 1px {colors.black.0}, 0 -8px 28px -8px {colors.shadeLight.20}',
    '0 0 0 1px {colors.shadeDark.10}, 0 -8px 28px -8px {colors.black.60}',
    'A sheet from the lower edge, so its shade falls upwards.',
  ),
})
