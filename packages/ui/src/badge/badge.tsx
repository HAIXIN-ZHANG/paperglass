import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { badge } from '../../styled-system/recipes/badge.js'

export interface BadgeProps extends ComponentProps<'span'> {
  /**
   * What kind of news it is. The words have to say it too, for whoever does not see the colour.
   * @default 'neutral'
   */
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'
}

/** A word or two about the state of something, such as "Paid". An `svg` in it is 14 px wide. */
export function Badge({ tone, className, ...props }: BadgeProps) {
  return <span {...props} className={cx(badge({ tone }), className)} />
}
