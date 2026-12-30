import type { CSSProperties, ReactNode } from 'react'
import styles from 'paperglass/styles.css?raw'
import { borderWidths, durations, easings, spacing } from '../../../packages/ui/src/tokens/scales.ts'
import { colors, radii, shadows, sizes } from '../../../packages/ui/src/tokens/semantic.ts'
import { textStyles } from '../../../packages/ui/src/tokens/text-styles.ts'

/** The tables read the source of the package, so they cannot fall behind it. */
const scales = { colors, sizes, spacing, radii, shadows, borderWidths, durations, easings }
type Scale = keyof typeof scales

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

const list = (node: object, path: string[] = []): { path: string[]; description?: string }[] =>
  'value' in node
    ? [{ path, ...('description' in node && { description: String(node.description) }) }]
    : Object.entries(node).flatMap(([key, child]) => list(child as object, [...path, key]))

const variable = (scale: Scale, path: string[]) => `--pg-${[scale, ...path].map(kebab).join('-')}`
const reads = (name: string) => styles.includes(`var(${name.replace('.', '\\.')})`) || styles.includes(`var(${name})`)

const box: CSSProperties = { boxSizing: 'border-box', background: 'var(--pg-colors-accent-default)' }
const samples: Record<Scale, (value: string) => ReactNode> = {
  // The squares below show through a colour that lets the page through.
  colors: (value) => <span style={{ ...box, display: 'block', width: 32, height: 32, borderRadius: 8, background: `linear-gradient(${value}, ${value}), var(--pg-colors-bg-canvas)`, boxShadow: 'inset 0 0 0 1px var(--pg-colors-border-field)' }} />,
  sizes: (value) => <span style={{ ...box, display: 'block', width: `min(${value}, 100%)`, height: 8 }} />,
  spacing: (value) => <span style={{ ...box, display: 'block', width: value, height: 8 }} />,
  radii: (value) => <span style={{ ...box, display: 'block', width: 64, height: 40, borderRadius: value }} />,
  shadows: (value) => <span style={{ display: 'block', width: 64, height: 40, margin: 8, borderRadius: 12, background: 'var(--pg-colors-bg-surface)', boxShadow: value }} />,
  borderWidths: (value) => <span style={{ display: 'block', width: 64, borderBlockStart: `${value} solid var(--pg-colors-accent-default)` }} />,
  durations: () => null,
  easings: () => null,
}

const cell: CSSProperties = { padding: 'var(--pg-spacing-2) var(--pg-spacing-4) var(--pg-spacing-2) 0', textAlign: 'start', borderBlockEnd: '1px solid var(--pg-colors-border-default)' }
const page: CSSProperties = { font: '400 0.875rem/1.375rem var(--pg-fonts-ui)', color: 'var(--pg-colors-fg-default)' }
const muted: CSSProperties = { color: 'var(--pg-colors-fg-muted)' }

/** Every token of one scale: how it looks, what an app writes, and what it is for. */
export function Tokens({ scale }: { scale: Scale }) {
  const value = (name: string) => `var(${name.replace('.', '\\.')})`
  return (
    <div className="scroll-inside" style={page}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr>{['Sample', 'Name', 'Variable', 'For'].map((name) => <th key={name} style={{ ...cell, fontWeight: 500 }}>{name}</th>)}</tr></thead>
        <tbody>
          {list(scales[scale]).map(({ path, description }) => {
            const name = variable(scale, path)
            return (
              <tr key={name}>
                <td style={{ ...cell, minWidth: 80 }}>{samples[scale](value(name))}</td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}>{path.join('.')}</td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}><code>{name}</code></td>
                <td style={cell}>
                  {description}
                  {!reads(name) && <span style={{ ...muted, display: 'block' }}>No component uses it yet, so it may still change.</span>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** The text styles. They are part of the Panda preset, and a component brings its own to a page without Panda. */
export function TextStyles() {
  const token = (part: string, value: string) => (value.startsWith('ui') ? `var(--pg-${part}-${value.replace('.', '-')})` : value)
  return (
    <div style={{ ...page, display: 'grid', gap: 'var(--pg-spacing-4)' }}>
      {list(textStyles).map(({ path }) => {
        const { value } = path.reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], textStyles) as { value: Record<string, string> }
        const { fontFamily = '', fontSize = '', lineHeight = '', fontWeight, letterSpacing } = value
        return (
          <div key={path.join('.')}>
            <div style={muted}>{path.join('.')}</div>
            <div style={{ fontFamily: token('fonts', fontFamily), fontSize: token('font-sizes', fontSize), lineHeight: token('line-heights', lineHeight), fontWeight: Number(fontWeight), letterSpacing, overflowWrap: 'anywhere' }}>Quiet by default</div>
          </div>
        )
      })}
    </div>
  )
}
