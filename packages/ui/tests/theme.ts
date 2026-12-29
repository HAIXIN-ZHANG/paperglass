/** Works out what a token is in one theme, the way a browser would. */
import { primitives } from '../src/tokens/primitives.ts'
import { borderWidths, spacing } from '../src/tokens/scales.ts'
import { colors, fontSizes, lineHeights, radii, shadows, sizes } from '../src/tokens/semantic.ts'

export interface Theme {
  dark?: boolean
  blue?: boolean
  mouse?: boolean
  corners?: 'small' | 'large'
}

export const themes = [
  { name: 'graphite, light', dark: false, blue: false },
  { name: 'graphite, dark', dark: true, blue: false },
  { name: 'blue, light', dark: false, blue: true },
  { name: 'blue, dark', dark: true, blue: true },
]

type Value = string | Partial<Record<'base' | '_dark' | '_accentBlue' | '_accentBlueDark' | '_mouse' | '_cornersSmall' | '_cornersLarge', string>>
interface Tree { [key: string]: Tree | Value }

const tree = { colors, primitives, sizes, fontSizes, lineHeights, radii, shadows, spacing, borderWidths } as unknown as Record<string, Tree>

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

/** Every token by its path, as in "colors.fg.onAccent". */
export const tokens = new Map<string, Value>()
const collect = (node: Tree, path: string) => {
  if ('value' in node) tokens.set(path, node.value as Value)
  else for (const [key, child] of Object.entries(node)) collect(child as Tree, `${path}.${key}`)
}
for (const [category, node] of Object.entries(tree)) collect(node, category === 'primitives' ? 'colors' : category)

export const cssName = (path: string) => path.split('.').map(kebab).join('-').replace('spacing-0-5', 'spacing-0.5').replace('spacing-1-5', 'spacing-1.5')

export function resolve(path: string, theme: Theme = {}): string {
  const value = tokens.get(path)
  if (value === undefined) throw new Error(`There is no token "${path}"`)
  const { dark, blue, mouse, corners } = theme
  const chosen =
    typeof value === 'string'
      ? value
      : ((dark && blue && value._accentBlueDark) ||
          (dark && value._dark) ||
          (blue && value._accentBlue) ||
          (mouse && value._mouse) ||
          (corners === 'small' && value._cornersSmall) ||
          (corners === 'large' && value._cornersLarge) ||
          value.base)
  if (!chosen) throw new Error(`"${path}" has no value here`)
  return chosen.replace(/\{([^}]+)\}/g, (_, reference: string) => resolve(reference, theme))
}

export type Colour = [red: number, green: number, blue: number, alpha: number]

export function parse(text: string): Colour {
  const mix = /^color-mix\(in srgb, (.+) ([\d.]+)%, transparent\)$/.exec(text)
  if (mix?.[1]) {
    const [r, g, b, a] = parse(mix[1])
    return [r, g, b, (a * Number(mix[2])) / 100]
  }
  const hex = /^#(..)(..)(..)$/.exec(text)
  if (hex) return [...hex.slice(1).map((part) => parseInt(part, 16)), 1] as Colour
  const rgb = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(text)
  if (rgb) return rgb.slice(1).map(Number) as Colour
  throw new Error(`Cannot read the colour "${text}"`)
}

export const colour = (path: string, theme?: Theme) => parse(resolve(`colors.${path}`, theme))

/** Lays colours over a solid ground, first one lowest. */
export const layer = (ground: Colour, ...over: Colour[]): Colour =>
  over.reduce<Colour>(([r, g, b], [r2, g2, b2, a]) => [r + (r2 - r) * a, g + (g2 - g) * a, b + (b2 - b) * a, 1], ground)

const luminance = ([r, g, b]: Colour) => {
  const [x, y, z] = [r, g, b].map((channel) => {
    const part = channel / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * x + 0.7152 * y + 0.0722 * z
}

export const contrast = (one: Colour, other: Colour) => {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}
