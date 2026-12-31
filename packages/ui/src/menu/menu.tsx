'use client'

import { Menu as Ark, useMenuContext } from '@ark-ui/react/menu'
import { useId, useRef, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { menu } from '../../styled-system/recipes/menu.js'
import { menuItem } from '../../styled-system/recipes/menu-item.js'
import { toTopLayer } from '../layer.ts'

export interface MenuProps {
  /** The button that opens it, such as a `Button` or an `IconButton`. Its text is also the accessible name of the menu. */
  trigger: ReactElement
  /** `MenuItem`, `MenuGroup` and `MenuSeparator`. */
  children: ReactNode
  /** Whether it is open. Use it when your app controls the state. */
  open?: boolean
  /** Whether it is open initially. Use it when the menu controls its own state. */
  defaultOpen?: boolean
  /** Called when it opens and when it closes. */
  onOpenChange?: (open: boolean) => void
  /** The edge of the button with which it is aligned. */
  align?: 'start' | 'end'
  className?: string
}

/** A list of actions that opens from a button. It can also be used inside a dialog. */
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
  /** Called when the user selects the item. The menu then closes. */
  onSelect?: () => void
  /** A URL. It turns the item into a link. */
  href?: string
  /** A decorative icon before the text. */
  icon?: ReactNode
  /** Use `danger` for a destructive action. */
  tone?: 'neutral' | 'danger'
  disabled?: boolean
}

/** One action in a `Menu`. */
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
  /** The label of the group. */
  label: ReactNode
}

/** Groups related items in a `Menu` under a label. */
export function MenuGroup({ label, children, className, ...props }: MenuGroupProps) {
  const styles = menu()
  return (
    <Ark.ItemGroup {...props} className={cx(styles.group, className)}>
      <Ark.ItemGroupLabel className={styles.label}>{label}</Ark.ItemGroupLabel>
      {children}
    </Ark.ItemGroup>
  )
}

/** A line that separates two sections of a `Menu`. */
export function MenuSeparator({ className, ...props }: ComponentProps<'hr'>) {
  return <Ark.Separator {...props} className={cx(menu().separator, className)} />
}
