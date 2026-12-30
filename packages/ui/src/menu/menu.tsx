'use client'

import { Menu as Ark, useMenuContext } from '@ark-ui/react/menu'
import { useId, useRef, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { menu } from '../../styled-system/recipes/menu.js'
import { menuItem } from '../../styled-system/recipes/menu-item.js'
import { toTopLayer } from '../layer.ts'

export interface MenuProps {
  /** The button that opens it, such as a `Button` or an `IconButton`. Its words are the name of the menu. */
  trigger: ReactElement
  /** `MenuItem`, `MenuGroup` and `MenuSeparator`. */
  children: ReactNode
  /** Whether it is open, when your app holds it. */
  open?: boolean
  /** Whether it is open at first, when the menu holds it. */
  defaultOpen?: boolean
  /** Called when it opens and when it closes. */
  onOpenChange?: (open: boolean) => void
  /** The edge of the button that it lines up with. */
  align?: 'start' | 'end'
  className?: string
}

/** Things to do with what is on the page. It opens over the page, and over a dialog. */
export function Menu({ trigger, children, open, defaultOpen, onOpenChange, align = 'start', className }: MenuProps) {
  const styles = menu()
  // Ark finds the button by its id, to stand beside it, to be named by it and to give the focus back.
  const { id } = trigger.props as { id?: string }
  return (
    <Ark.Root
      ids={id ? { trigger: id } : undefined}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => { onOpenChange?.(details.open) }}
      positioning={{ placement: `bottom-${align}`, gutter: 6, fitViewport: true }}
      lazyMount
      unmountOnExit
    >
      <Ark.Trigger asChild>{trigger}</Ark.Trigger>
      <Ark.Positioner ref={toTopLayer} popover="manual" className={styles.layer}>
        <Ark.Content className={cx(styles.root, className)}>{children}</Ark.Content>
      </Ark.Positioner>
    </Ark.Root>
  )
}

export interface MenuItemProps extends Omit<ComponentProps<'div'>, 'onSelect' | 'ref'> {
  /** Called when the person chooses it. The menu closes. */
  onSelect?: () => void
  /** Makes it a link to another page. */
  href?: string
  /** An icon before the words, for the eye only. */
  icon?: ReactNode
  /** `danger` is for what destroys something. */
  tone?: 'neutral' | 'danger'
  disabled?: boolean
}

/** One thing to do in a `Menu`. */
export function MenuItem({ onSelect, href, icon, tone, disabled, children, className, ...props }: MenuItemProps) {
  const value = useId()
  const element = useRef<HTMLDivElement>(null)
  const { getTriggerProps } = useMenuContext()
  const styles = menuItem({ tone })
  const choose = () => {
    // The button gets the focus back before the app hears of it. When the app opens a dialog now, that is
    // where the dialog goes back to, and not to a menu that is gone.
    const { id } = getTriggerProps() as { id: string }
    const root = element.current?.getRootNode() as Document | ShadowRoot | undefined
    root?.getElementById(id)?.focus({ preventScroll: true })
    onSelect?.()
  }
  const content = <>{icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}<span className={styles.words}>{children}</span></>
  const shared = { ...props, value, disabled, onSelect: choose, ref: element, className: cx(styles.root, className) }
  return href === undefined || disabled
    ? <Ark.Item {...shared}>{content}</Ark.Item>
    : <Ark.Item {...shared} asChild><a href={href}>{content}</a></Ark.Item>
}

export interface MenuGroupProps extends Omit<ComponentProps<'div'>, 'id'> {
  /** What the things in it have in common. */
  label: ReactNode
}

/** Things in a `Menu` that belong together, under a label. */
export function MenuGroup({ label, children, className, ...props }: MenuGroupProps) {
  const styles = menu()
  return (
    <Ark.ItemGroup {...props} className={cx(styles.group, className)}>
      <Ark.ItemGroupLabel className={styles.label}>{label}</Ark.ItemGroupLabel>
      {children}
    </Ark.ItemGroup>
  )
}

/** A line between two parts of a `Menu`. */
export function MenuSeparator({ className, ...props }: ComponentProps<'hr'>) {
  return <Ark.Separator {...props} className={cx(menu().separator, className)} />
}
