import { defineTokens } from '@pandacss/dev/define'

const raw = <T extends string>(value: T) => ({
  value,
  description: 'Raw value, private to the library. It may change in any release: use a colour role instead.',
})

/** Raw colours. Only the semantic tokens may point at them. */
export const primitives = defineTokens.colors({
  neutral: {
    0: raw('#ffffff'),
    50: raw('#f7f9fc'),
    100: raw('#e8ecf4'),
    150: raw('#e7e9ee'),
    200: raw('#dee6f1'),
    300: raw('#b4bdcc'),
    350: raw('#a9b3c4'),
    400: raw('#7f899a'),
    450: raw('#75839d'),
    500: raw('#768193'),
    600: raw('#5b687c'),
    650: raw('#536175'),
    700: raw('#39424f'),
    750: raw('#2b3443'),
    800: raw('#222834'),
    850: raw('#202530'),
    900: raw('#1c222d'),
    950: raw('#17191f'),
    1000: raw('#0f131a'),
  },
  graphite: { light: raw('#505c70'), dark: raw('#bcc8db') },
  blue: {
    light: raw('#245bd2'),
    dark: raw('#8aaeff'),
    lightSoft: raw('#e9effa'),
    darkSoft: raw('#2e384f'),
  },
  red: {
    light: raw('#b3332b'),
    dark: raw('#ff9d94'),
    lightSoft: raw('#f7ebea'),
    darkSoft: raw('#40363d'),
  },
  green: {
    light: raw('#1f7044'),
    dark: raw('#7fd3a1'),
    lightSoft: raw('#e9f1ec'),
    darkSoft: raw('#2c3e40'),
  },
  amber: {
    light: raw('#8a5a00'),
    dark: raw('#eebf6a'),
    lightSoft: raw('#f3eee6'),
    darkSoft: raw('#3e3b37'),
  },
  white: {
    0: raw('rgb(255 255 255 / 0)'),
    5: raw('rgb(255 255 255 / 0.05)'),
    8: raw('rgb(255 255 255 / 0.08)'),
    14: raw('rgb(255 255 255 / 0.14)'),
    16: raw('rgb(255 255 255 / 0.16)'),
    28: raw('rgb(255 255 255 / 0.28)'),
  },
  black: {
    0: raw('rgb(0 0 0 / 0)'),
    22: raw('rgb(0 0 0 / 0.22)'),
    28: raw('rgb(0 0 0 / 0.28)'),
    40: raw('rgb(0 0 0 / 0.4)'),
    60: raw('rgb(0 0 0 / 0.6)'),
  },
  shadeLight: {
    5: raw('rgb(30 50 90 / 0.05)'),
    7: raw('rgb(30 50 90 / 0.07)'),
    '9-5': raw('rgb(30 50 90 / 0.095)'),
    13: raw('rgb(30 50 90 / 0.13)'),
    20: raw('rgb(30 50 90 / 0.2)'),
    22: raw('rgb(30 50 90 / 0.22)'),
  },
  shadeDark: {
    6: raw('rgb(235 240 255 / 0.06)'),
    10: raw('rgb(235 240 255 / 0.1)'),
    11: raw('rgb(235 240 255 / 0.11)'),
    13: raw('rgb(235 240 255 / 0.13)'),
  },
  navy: { 8: raw('rgb(10 25 70 / 0.08)'), 16: raw('rgb(10 25 70 / 0.16)') },
  navyDeep: { 14: raw('rgb(10 20 50 / 0.14)') },
  navyDrop: { 24: raw('rgb(20 45 110 / 0.24)') },
})
