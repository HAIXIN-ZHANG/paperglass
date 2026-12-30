import { expect, test } from 'vitest'
import styles from '../dist/styles.css?raw'
import { prefix } from '../src/prefix.ts'
import { cssName, tokens } from './theme.ts'

const variable = `--${prefix}-`
const declarations = [...styles.matchAll(/^\s*([\w\\.-]+):\s*(.+);$/gm)].map(([, name = '', value = '']) => ({ name, value }))
const declared = new Set(declarations.map(({ name }) => name))

// Panda writes a token it does not know into the CSS as it stands, and says nothing.
test('no style asks for a token that does not exist', () => {
  const used = [...styles.matchAll(/var\((--[\w\\.-]+)/g)].map(([, name = '']) => name)
  expect(used.length).toBeGreaterThan(100)
  // `stay-in-sight.ts` sets the last three while a keyboard is on the screen.
  const others = ['overlay', 'dialog-above', 'dialog-below', 'dialog-room'].map((name) => variable + name)
  expect(used.filter((name) => !declared.has(name) && !others.includes(name))).toEqual([])
})

test('the browser understands every declaration', () => {
  const styled = declarations.filter(({ name }) => !name.startsWith('--') && !['syntax', 'inherits', 'initial-value'].includes(name))
  expect(styled.length).toBeGreaterThan(50)
  expect(styled.filter(({ name, value }) => !CSS.supports(name, value))).toEqual([])
})

// A variable may hold anything, so the browser accepts a wrong name there: colors\.fg\.lnk, or a reference left as it was.
test('no variable holds the name of a token instead of its value', () => {
  expect(declarations.filter(({ value }) => /token\(|[{}]|[a-z]\w*\\?\.[a-z]/i.test(value))).toEqual([])
})

test('every token of the source is in the stylesheet', () => {
  const missing = [...tokens.keys()].map((path) => variable + cssName(path).replace('.', '\\.')).filter((name) => !declared.has(name))
  expect(missing).toEqual([])
})
