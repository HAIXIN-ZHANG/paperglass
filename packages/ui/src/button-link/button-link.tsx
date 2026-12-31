import type { ElementType, JSX } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { button } from '../../styled-system/recipes/button.js'
import type { LinkProps } from '../link.ts'

interface Look {
  /**
   * The visual emphasis of the link. Use at most one `primary` in each area.
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'plain'
  /**
   * `md` is 40 px high for a mouse and 44 px on touch devices. `lg` is always 44 px, for the main action of a page.
   * @default 'md'
   */
  size?: 'md' | 'lg'
}

export type ButtonLinkProps<As extends ElementType = 'a'> = LinkProps<As, Look>

/** A link to another page that looks like a button. `as` is the link component of a router, and the other props are passed to it. */
export function ButtonLink<As extends ElementType>(props: ButtonLinkProps<As>): JSX.Element
// The plain link stands last, because `ComponentProps<typeof ButtonLink>` reads the last one.
/** A link to another page that looks like a button. Pass the link component of a router as `as`. */
export function ButtonLink(props: ButtonLinkProps): JSX.Element
export function ButtonLink({ as: Link = 'a', variant = 'primary', size = 'md', className, ...props }: Look & { as?: ElementType; className?: string }) {
  return <Link {...props} className={cx(button({ variant, size }), className)} />
}
