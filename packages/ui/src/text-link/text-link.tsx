import type { ElementType, JSX } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textLink } from '../../styled-system/recipes/text-link.js'
import type { LinkProps } from '../link.ts'

export type TextLinkProps<As extends ElementType = 'a'> = LinkProps<As>

/** A second way to go, beside a button or under a list. `as` is the link component of a router, and the other props are its own. */
export function TextLink<As extends ElementType>(props: TextLinkProps<As>): JSX.Element
// The plain link stands last, because `ComponentProps<typeof TextLink>` reads the last one.
/** A second way to go, beside a button or under a list. Pass the link component of a router as `as`. */
export function TextLink(props: TextLinkProps): JSX.Element
export function TextLink({ as: Link = 'a', className, ...props }: { as?: ElementType; className?: string }) {
  return <Link {...props} className={cx(textLink(), className)} />
}
