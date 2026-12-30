'use client'

import { Popover as Ark } from '@ark-ui/react/popover'
import type { ReactElement, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { popover } from '../../styled-system/recipes/popover.js'
import { toTopLayer } from '../layer.ts'

export interface PopoverProps {
  /** The button that opens it. */
  trigger: ReactElement
  /** What it is about. It is also its name for a screen reader. */
  title: ReactNode
  children: ReactNode
  /** Whether it is open, when your app holds it. */
  open?: boolean
  /** Whether it is open at first, when the popover holds it. */
  defaultOpen?: boolean
  /** Called when it opens and when it closes. */
  onOpenChange?: (open: boolean) => void
  /** The edge of the button that it lines up with. */
  align?: 'start' | 'center' | 'end'
  className?: string
}

/** More about one thing, or a control or two. The page goes on behind it. */
export function Popover({ trigger, title, children, open, defaultOpen, onOpenChange, align = 'start', className }: PopoverProps) {
  const styles = popover()
  return (
    <Ark.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => { onOpenChange?.(details.open) }}
      positioning={{ placement: align === 'center' ? 'bottom' : `bottom-${align}`, gutter: 8, fitViewport: true }}
      portalled={false}
      lazyMount
      unmountOnExit
    >
      <Ark.Trigger asChild>{trigger}</Ark.Trigger>
      <Ark.Positioner ref={toTopLayer} popover="manual" className={styles.layer}>
        <Ark.Content className={cx(styles.root, className)}>
          <Ark.Title className={styles.title}>{title}</Ark.Title>
          <div className={styles.content}>{children}</div>
        </Ark.Content>
      </Ark.Positioner>
    </Ark.Root>
  )
}
