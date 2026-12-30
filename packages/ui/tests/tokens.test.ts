import { describe, expect, test } from 'vitest'
import { textStyles } from '../src/tokens/text-styles.ts'
import figma from './figma-variables.json' with { type: 'json' }
import { colour, contrast, cssName, layer, parse, resolve, themes, tokens, type Colour, type Theme } from './theme.ts'

/** The rows of one part of the design file, without its notes. */
const rows = <T>(part: Record<string, unknown>) => Object.entries(part).filter(([name]) => !name.startsWith('$')) as [string, T[]][]

const paths = new Map([...tokens.keys()].map((path) => [cssName(path), path]))
const path = (name: string) => paths.get(name) ?? expect.fail(`The design has "${name}", the code does not`)

const written = ([r, g, b, a]: Colour) => {
  const hex = `#${[r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')}`
  return a === 1 ? hex : `${hex} ${Number((a * 100).toFixed(2))}%`
}

const pixels = (value: string) => parseFloat(value) * (value.endsWith('rem') ? 16 : 1)

describe('the tokens are those of the design', () => {
  test.each(rows<string>(figma.colors))('colour %s', (name, values) => {
    const [light, dark, lightBlue = light, darkBlue = dark] = values
    expect(themes.map((theme) => written(parse(resolve(path(`colors-${name}`), theme))))).toEqual([light, dark, lightBlue, darkBlue])
  })

  test.each(rows<string>(figma.shadows))('shadow %s', (name, values) => {
    const read = (dark: boolean) => resolve(path(`shadows-${name}`), { dark }).replace(/rgb\([^)]+\)/g, (text) => written(parse(text)))
    expect([read(false), read(true)]).toEqual(values)
  })

  test('sizes for a mouse and a finger', () => {
    for (const [name, values] of rows<number>(figma.sizes)) {
      expect([true, false].map((mouse) => pixels(resolve(path(name), { mouse }))), name).toEqual(values)
    }
  })

  test('the three sets of corners', () => {
    for (const [name, values] of rows<number>(figma.radii)) {
      const sets: Theme[] = [{}, { corners: 'small' }, { corners: 'large' }]
      expect(sets.map((theme) => pixels(resolve(path(`radii-${name}`), theme))), name).toEqual(values)
    }
  })

  test('text styles', () => {
    for (const [name, values] of rows<number>(figma.textStyles)) {
      const [group, key] = name.split('.') as [keyof typeof textStyles, string]
      const style = (textStyles[group] as unknown as Record<string, { value: Record<string, string | number> }>)[key]?.value
      if (!style) expect.fail(`The design has the text style "${name}", the code does not`)
      const size = (field: 'fontSize' | 'lineHeight') => {
        const value = String(style[field])
        return pixels(value.startsWith('ui.') ? resolve(`${field}s.${value}`, { mouse: true }) : value)
      }
      expect([size('fontSize'), size('lineHeight'), style.fontWeight, parseFloat(String(style.letterSpacing)) * 100], name).toEqual(values)
    }
  })
})

const text = 4.5
const edge = 3
const disabled = 3.3

describe.each(themes)('contrast in $name', (theme) => {
  const at = (name: string) => colour(name, theme)
  const over = (name: string, ...tints: string[]) => layer(at(name), ...tints.map(at))

  test('solid buttons, along its whole sheen', () => {
    for (const tint of [[], ['button.hover'], ['button.pressed']]) {
      for (const sheen of ['white.8', 'white.0']) {
        for (const ground of ['accent.default', 'button.danger']) {
          expect(contrast(at('fg.onAccent'), over(ground, ...tint, sheen)), [ground, ...tint, sheen].join()).toBeGreaterThanOrEqual(text)
        }
      }
    }
  })

  test('secondary and plain button', () => {
    // bg.groove is left out: the design forbids a plain button there.
    for (const ground of ['bg.raised', 'bg.canvas', 'bg.surface', 'bg.subtle']) {
      expect(contrast(at('fg.link'), over(ground)), ground).toBeGreaterThanOrEqual(text)
      expect(contrast(at('fg.link'), over(ground, 'state.hover')), `${ground}, hover`).toBeGreaterThanOrEqual(text)
      expect(contrast(at('fg.default'), over(ground, 'state.pressed')), `${ground}, pressed`).toBeGreaterThanOrEqual(text)
    }
  })

  test('icon button that stays on', () => {
    for (const ground of ['bg.canvas', 'bg.surface', 'bg.subtle']) {
      for (const tint of [[], ['state.hover'], ['state.pressed']]) {
        expect(contrast(at('fg.link'), over(ground, 'state.current', ...tint)), [ground, ...tint].join()).toBeGreaterThanOrEqual(edge)
      }
    }
  })

  test('text', () => {
    for (const ground of ['bg.canvas', 'bg.surface', 'bg.subtle', 'bg.raised', 'bg.groove']) {
      for (const words of ['fg.default', 'fg.muted', 'fg.link']) {
        expect(contrast(at(words), at(ground)), `${words} on ${ground}`).toBeGreaterThanOrEqual(text)
      }
    }
    for (const status of ['danger', 'success', 'warning', 'info']) {
      expect(contrast(at(`fg.${status}`), at(`bg.${status}`)), status).toBeGreaterThanOrEqual(text)
      expect(contrast(at(`fg.${status}`), at('bg.canvas')), status).toBeGreaterThanOrEqual(text)
    }
  })

  test('disabled words stay readable', () => {
    for (const ground of ['bg.disabled', 'bg.canvas']) {
      expect(contrast(at('fg.disabled'), at(ground)), ground).toBeGreaterThanOrEqual(disabled)
    }
  })

  test('checkbox: its edge, and its tick', () => {
    for (const tint of [[], ['state.hover'], ['state.pressed']]) {
      for (const line of ['border.control', 'fg.danger']) {
        expect(contrast(at(line), over('bg.canvas', ...tint)), [line, ...tint].join()).toBeGreaterThanOrEqual(edge)
      }
    }
    for (const tint of [[], ['button.hover'], ['button.pressed']]) {
      expect(contrast(at('fg.onAccent'), over('accent.default', ...tint)), tint.join()).toBeGreaterThanOrEqual(edge)
      expect(contrast(over('accent.default', ...tint), at('bg.canvas')), tint.join()).toBeGreaterThanOrEqual(edge)
    }
  })

  test('focus ring and the edges of controls', () => {
    for (const ground of ['bg.canvas', 'bg.surface', 'bg.subtle', 'bg.raised']) {
      for (const line of ['focus.ring', 'border.control', 'border.field']) {
        expect(contrast(at(line), at(ground)), `${line} on ${ground}`).toBeGreaterThanOrEqual(edge)
      }
    }
  })
})
