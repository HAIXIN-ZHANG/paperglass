import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { badge } from '../../styled-system/recipes/badge.js'

export interface BadgeProps extends ComponentProps<'span'> {
  /**
   * The tone of the badge. The text must convey the meaning too, because not everyone sees the colour.
   * @default 'neutral'
   */
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'
}

/** A short label that shows a status, such as "Paid". An `svg` inside it is 14 px wide. */
export function Badge({ tone, className, ...props }: BadgeProps) {
  return <span {...props} className={cx(badge({ tone }), className)} />
}
