'use client'

import { Tabs as Ark } from '@ark-ui/react/tabs'
import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { tabs } from '../../styled-system/recipes/tabs.js'
import { isSame, KnownParts, partsIn, usePart, type KindOf, type Part } from './parts.ts'

export interface TabsProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'dir'> {
  /** One `TabList`, and a `TabPanel` for each tab. */
  children: ReactNode
  /** The tab in sight, when your app holds it. */
  value?: string
  /**
   * The first tab in sight, when the tabs hold it. Without it, that is the first one that is not `disabled`. Give it
   * when the tabs are inside a component of yours or come from a server component: a server cannot look in there.
   *
   * When the tab in sight goes or is switched off later, the first one that can be used takes its place, and stays when
   * the other one comes back.
   */
  defaultValue?: string
  /** Called with the `value` of the tab that a person chose. What the tabs choose by themselves is not told. */
  onValueChange?: (value: string) => void
}

const kindOf: KindOf = (type) => (type === TabList ? 'list' : type === Tab ? 'tab' : type === TabPanel ? 'panel' : undefined)

/** Parts of one page, of which one is in sight. */
export function Tabs({ value, defaultValue, onValueChange, children, className, ...props }: TabsProps) {
  const ownId = useId()
  const written = partsIn(children, kindOf)
  const [found, setFound] = useState<Part[]>([])
  const [add] = useState(() => (part: Part) => {
    setFound((parts) => [...parts, part])
    return () => { setFound((parts) => parts.filter((other) => other !== part)) }
  })
  const parts = [...written, ...found]
  const first = parts.find(({ kind, disabled }) => kind === 'tab' && !disabled)?.value
  const [own, setOwn] = useState(defaultValue ?? first)
  const chosen = value ?? own
  const named = parts.filter((part) => part.kind === 'tab' && part.value === chosen)
  const canBeUsed = named.some((part) => !part.disabled)
  // A `defaultValue` may be the name of a tab that is not known yet. Only one that was there can go.
  const [seen, setSeen] = useState<string>()
  if (named.length > 0 && seen !== chosen) setSeen(chosen)
  // While none can be used, the last one stays.
  if (value === undefined && first !== undefined && !canBeUsed && (own === undefined || named.length > 0 || seen === own)) setOwn(first)
  // Ark looks for the parts by these ids, for the arrow keys and for what names what.
  const idOf = (kind: Part['kind'], of = '') => parts.find((part) => isSame(part, { kind, value: of }))?.id ?? `${ownId}${kind}-${of}`
  return (
    <KnownParts value={{ written, add, entry: canBeUsed ? undefined : first }}>
      <Ark.Root
        {...props}
        value={chosen ?? null}
        onValueChange={(details) => { setOwn(details.value); onValueChange?.(details.value) }}
        ids={{ list: idOf('list'), trigger: (of) => idOf('tab', of), content: (of) => idOf('panel', of) }}
        className={cx(tabs().root, className)}
      >
        {children}
      </Ark.Root>
    </KnownParts>
  )
}

export interface TabListProps extends ComponentProps<'div'> {
  /** What the parts have in common. Nobody sees it, but a screen reader says it. */
  label: string
}

/** The row of tabs. */
export function TabList({ label, className, ...props }: TabListProps) {
  usePart({ kind: 'list', value: '', id: props.id })
  return <Ark.List {...props} aria-label={label} className={cx(tabs().list, className)} />
}

export interface TabProps extends Omit<ComponentProps<'button'>, 'value'> {
  /** The same as the `value` of its `TabPanel`. */
  value: string
  /** The name of the part. An `svg` before it is 20 px wide. */
  children: ReactNode
  /** How many things are in it. */
  count?: number
}

/** The name of one part. */
export function Tab({ count, children, className, ...props }: TabProps) {
  const { isEntry } = usePart({ kind: 'tab', value: props.value, id: props.id, disabled: props.disabled })
  const styles = tabs()
  return <Ark.Trigger {...(isEntry && { tabIndex: 0 })} {...props} className={cx(styles.tab, className)}>{children}{count !== undefined && <span className={styles.count}>{count}</span>}</Ark.Trigger>
}

export interface TabPanelProps extends ComponentProps<'div'> {
  /** The same as the `value` of its `Tab`. */
  value: string
}

/** What is in one part. All parts stay on the page, so a form in one keeps its answers. */
export function TabPanel({ className, ...props }: TabPanelProps) {
  usePart({ kind: 'panel', value: props.value, id: props.id })
  return <Ark.Content {...props} className={cx(tabs().panel, className)} />
}
