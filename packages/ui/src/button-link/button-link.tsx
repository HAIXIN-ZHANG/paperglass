import type { ElementType, JSX } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { button } from '../../styled-system/recipes/button.js'
import type { ButtonProps } from '../button/button.tsx'
import type { LinkProps } from '../link.ts'

export type ButtonLinkProps<As extends ElementType = 'a'> = LinkProps<As, Pick<ButtonProps, 'variant' | 'size'>>

/** Goes to another page, with the look of a button. `as` is the link component of a router, and the other props are its own. */
export function ButtonLink<As extends ElementType>(props: ButtonLinkProps<As>): JSX.Element
// The plain link stands last, because `ComponentProps<typeof ButtonLink>` reads the last one.
/** Goes to another page, with the look of a button. Pass the link component of a router as `as`. */
export function ButtonLink(props: ButtonLinkProps): JSX.Element
export function ButtonLink({ as: Link = 'a', variant = 'primary', size = 'md', className, ...props }: Pick<ButtonProps, 'variant' | 'size' | 'className'> & { as?: ElementType }) {
  return <Link {...props} className={cx(button({ variant, size }), className)} />
}
