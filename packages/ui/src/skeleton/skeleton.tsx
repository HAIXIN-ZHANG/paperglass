import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { skeleton } from '../../styled-system/recipes/skeleton.js'

export interface SkeletonProps extends Omit<ComponentProps<'span'>, 'children'> {
  /**
   * The kind of content it represents. Set the width, or a different height, with `style`.
   * @default 'text'
   */
  kind?: 'text' | 'circle' | 'block'
}

/** A placeholder that reserves space for content while it loads, so the page does not shift. Screen readers ignore it. */
export function Skeleton({ kind, className, ...props }: SkeletonProps) {
  return <span aria-hidden="true" {...props} className={cx(skeleton({ kind }), className)} />
}
