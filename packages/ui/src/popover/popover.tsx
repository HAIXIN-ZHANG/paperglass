'use client'

import { Popover as Ark } from '@ark-ui/react/popover'
import type { ReactElement, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { popover } from '../../styled-system/recipes/popover.js'
import { toTopLayer } from '../layer.ts'

export interface PopoverProps {
  /** The button that opens it. */
  trigger: ReactElement
  /** The title. It is also the accessible name. */
  title: ReactNode
  children: ReactNode
  /** Whether it is open. Use it when your app controls the state. */
  open?: boolean
  /** Whether it is open initially. Use it when the popover controls its own state. */
  defaultOpen?: boolean
  /** Called when it opens and when it closes. */
  onOpenChange?: (open: boolean) => void
  /** The edge of the button with which it is aligned. */
  align?: 'start' | 'center' | 'end'
  className?: string
}

/** A small panel with details or a few controls, opened from a button. The page behind it stays active. */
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
