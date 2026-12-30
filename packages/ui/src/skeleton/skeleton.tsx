import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { skeleton } from '../../styled-system/recipes/skeleton.js'

export interface SkeletonProps extends Omit<ComponentProps<'span'>, 'children'> {
  /**
   * What will stand here. Set the width, or another height, with `style`.
   * @default 'text'
   */
  kind?: 'text' | 'circle' | 'block'
}

/** Keeps the place of something that is on its way, so the page does not jump. A screen reader passes it by. */
export function Skeleton({ kind, className, ...props }: SkeletonProps) {
  return <span aria-hidden="true" {...props} className={cx(skeleton({ kind }), className)} />
}
