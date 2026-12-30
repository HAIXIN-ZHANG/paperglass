import { Children, createContext, Fragment, isValidElement, useContext, useLayoutEffect, type ReactNode } from 'react'

/** What Ark has to know of the parts before it writes the first of them: the ids of the app, and what can be chosen. */
export interface Part {
  kind: 'list' | 'tab' | 'panel'
  value: string
  id?: string
  disabled?: boolean
}
interface PartProps { value?: string; id?: string; disabled?: boolean; children?: ReactNode }

/** Which component is which part. `tabs.tsx` fills it in. */
export type KindOf = (type: unknown) => Part['kind'] | undefined

/** The parts that are written between the tags of `Tabs`. A server knows these too. */
export function partsIn(children: ReactNode, kindOf: KindOf): Part[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<PartProps>(child)) return []
    const { value = '', id, disabled, children: inside } = child.props
    const kind = kindOf(child.type)
    const part = kind ? [{ kind, value, id, disabled }] : []
    // What is in a panel may be other tabs. What a component does with its children is not known here.
    return kind === 'list' || typeof child.type === 'string' || child.type === Fragment ? [...part, ...partsIn(inside, kindOf)] : part
  })
}

export const isSame = (a: Part, b: Part) => a.kind === b.kind && a.value === b.value

interface Known {
  written: Part[]
  /** Tells `Tabs` of a part that it could not see. Gives back what takes it out again. */
  add: (part: Part) => () => void
  /** The tab at which Tab stops, when the chosen one cannot be reached. */
  entry: string | undefined
}
export const KnownParts = createContext<Known | null>(null)

/** For a part inside a component of the app. `Tabs` hears of it before the browser paints. */
export function usePart({ kind, value, id, disabled }: Part) {
  const known = useContext(KnownParts)
  const add = known && !known.written.some((part) => isSame(part, { kind, value })) ? known.add : undefined
  useLayoutEffect(() => add?.({ kind, value, id, disabled }), [add, kind, value, id, disabled])
  return { isEntry: kind === 'tab' && known?.entry === value }
}
