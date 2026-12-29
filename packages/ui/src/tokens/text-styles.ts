import { defineTextStyles } from '@pandacss/dev/define'

const regular = 400
const medium = 500
const semibold = 600

const rem = (px: number) => `${px / 16}rem`

const text = (size: number, line: number, fontWeight: number, letterSpacing = '0') => ({
  value: { fontFamily: 'ui', fontSize: rem(size), lineHeight: rem(line), fontWeight, letterSpacing },
})

const buttonText = (fontWeight: number) => ({
  value: { fontFamily: 'ui', fontSize: 'ui.button', lineHeight: 'ui.button', fontWeight, letterSpacing: '0' },
})

export const textStyles = defineTextStyles({
  display: {
    large: text(52, 65, semibold, '-0.02em'),
    small: text(40, 50, semibold, '-0.02em'),
  },
  title: {
    page: text(32, 40, semibold, '-0.015em'),
    section: text(24, 32, semibold, '-0.01em'),
    item: text(18, 26, semibold, '-0.005em'),
  },
  body: { default: text(16, 24, regular), strong: text(16, 24, semibold) },
  label: {
    button: buttonText(semibold),
    plain: buttonText(medium),
    buttonLarge: text(16, 22, semibold),
    plainLarge: text(16, 22, medium),
    link: text(15, 22, medium),
  },
  note: { default: text(14, 22, regular), strong: text(14, 22, medium) },
  caption: { default: text(13, 20, regular), strong: text(13, 20, medium) },
})
