'use client'

import { Tooltip as Ark, useTooltipContext } from '@ark-ui/react/tooltip'
import { useEffect, type ReactElement } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { tooltip } from '../../styled-system/recipes/tooltip.js'
import { isOverAnother, toTopLayer } from '../layer.ts'

export interface TooltipProps {
  /** A few words. Do not include essential information, because touch devices do not show tooltips. */
  words: string
  /** The control that the tooltip describes. */
  children: ReactElement<{ label?: string }>
  /**
   * The preferred side of the control, if there is enough space.
   * @default 'bottom'
   */
  side?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
}

/**
 * Escape takes the words away, and nothing else. Ark keeps the key from the page, but a browser closes a dialog by
 * itself unless the key is marked as used.
 */
function EscapeIsUsed() {
  const { open, setOpen } = useTooltipContext()
  useEffect(() => {
    if (!open) return
    const use = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing) return
      event.preventDefault()
      if (!isOverAnother()) return
      // Ark's combobox and calendar close with a key that is marked as used too, so they must not get it. The tooltip
      // does not get it either then, and closes here.
      event.stopPropagation()
      setOpen(false)
    }
    // The window comes before the document. There Ark takes the words away at once, and with them this listener.
    window.addEventListener('keydown', use, true)
    return () => { window.removeEventListener('keydown', use, true) }
  }, [open, setOpen])
  return null
}

/** A short label for a control, shown on hover and keyboard focus. */
export function Tooltip({ words, children, side = 'bottom', className }: TooltipProps) {
  const styles = tooltip()
  // An IconButton with the same words has said them already. An empty description is none.
  const said = children.props.label === words ? { 'aria-describedby': '' } : {}
  return (
    // The pointer may move onto the words without losing them.
    <Ark.Root positioning={{ placement: side, gutter: 6 }} openDelay={400} closeDelay={100} interactive lazyMount unmountOnExit>
      <EscapeIsUsed />
      <Ark.Trigger asChild {...said}>{children}</Ark.Trigger>
      <Ark.Positioner ref={toTopLayer} popover="manual" className={styles.layer}>
        <Ark.Content className={cx(styles.root, className)}>{words}</Ark.Content>
      </Ark.Positioner>
    </Ark.Root>
  )
}
