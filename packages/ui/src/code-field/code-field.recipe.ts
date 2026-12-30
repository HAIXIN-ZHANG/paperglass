import { defineRecipe } from '@pandacss/dev/define'
import { textBox } from '../field-box.ts'
import { prefix } from '../prefix.ts'

const gap = '0.75ch'

export const codeFieldRecipe = defineRecipe({
  className: 'code-field',
  description: 'A short code, with room for each of its letters.',
  jsx: ['CodeField'],
  staticCss: ['*'],
  base: {
    ...textBox,
    // One gap comes after each letter, and one more letter of room keeps the last one from moving the rest.
    width: `calc(var(--${prefix}-code-length) * (1ch + ${gap}) + 1ch + 2 * token(spacing.3))`,
    maxWidth: '100%',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontSize: '1.25rem',
    letterSpacing: gap,
    // A line under the place of each letter.
    backgroundImage: `repeating-linear-gradient(90deg, token(colors.border.control) 0 1ch, transparent 1ch calc(1ch + ${gap}))`,
    backgroundRepeat: 'no-repeat',
    backgroundOrigin: 'content-box',
    backgroundPosition: '0 calc(100% - 2px)',
    backgroundSize: `calc(var(--${prefix}-code-length) * (1ch + ${gap}) - ${gap}) 1.5px`,
  },
})
