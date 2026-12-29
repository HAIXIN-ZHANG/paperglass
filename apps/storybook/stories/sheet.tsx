import type { CSSProperties, ReactNode } from 'react'

const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--pg-spacing-3)' }
export const Row = ({ children }: { children: ReactNode }) => <div style={row}>{children}</div>

interface StateSheetProps<Name extends string, State extends string> {
  rows: readonly Name[]
  states: readonly State[]
  /** Draws one control. Give it `data-shown={state}` to hold the state in place. */
  show: (row: Name, state: State) => ReactNode
}

/** A sheet of every state. The states are held in place here: in an app they come from the browser. */
export function StateSheet<Name extends string, State extends string>({ rows, states, show }: StateSheetProps<Name, State>) {
  return (
    <div className="scroll-inside">
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${states.length + 1}, max-content)`, alignItems: 'center', gap: 'var(--pg-spacing-4) var(--pg-spacing-5)', font: '400 0.8125rem/1.25rem var(--pg-fonts-ui)', color: 'var(--pg-colors-fg-muted)' }}>
        <span />
        {states.map((state) => <span key={state}>{state}</span>)}
        {rows.map((name) => [
          <span key={name}>{name}</span>,
          ...states.map((state) => <span key={`${name} ${state}`}>{show(name, state)}</span>),
        ])}
      </div>
    </div>
  )
}

/** The same thing in the four themes at once. Set the globals of the story to light and graphite. */
export function FourThemes({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(36rem, 100%), 1fr))' }}>
      {(['light', 'dark'] as const).flatMap((theme) =>
        (['graphite', 'blue'] as const).map((accent) => (
          <section
            key={`${theme} ${accent}`}
            aria-label={`${accent}, ${theme}`}
            data-theme={theme}
            data-accent={accent}
            style={{ padding: 'var(--pg-spacing-8)', background: 'var(--pg-colors-bg-canvas)' }}
          >
            {children}
          </section>
        )),
      )}
    </div>
  )
}
