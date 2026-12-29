import type { ElementType } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textLink } from '../../styled-system/recipes/text-link.js'
import type { LinkProps } from '../link.ts'

export type TextLinkProps<As extends ElementType = 'a'> = LinkProps<As>

/** A second way to go, beside a button or under a list. Pass the link component of a router as `as`. */
export function TextLink<As extends ElementType = 'a'>({ as, className, ...props }: TextLinkProps<As>) {
  const Link: ElementType = as ?? 'a'
  return <Link {...props} className={cx(textLink(), className)} />
}
