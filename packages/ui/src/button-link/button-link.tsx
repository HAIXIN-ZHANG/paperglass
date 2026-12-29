import type { ElementType } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { button } from '../../styled-system/recipes/button.js'
import type { ButtonProps } from '../button/button.tsx'
import type { LinkProps } from '../link.ts'

export type ButtonLinkProps<As extends ElementType = 'a'> = LinkProps<As, Pick<ButtonProps, 'variant' | 'size'>>

/** Goes to another page, with the look of a button. Pass the link component of a router as `as`. */
export function ButtonLink<As extends ElementType = 'a'>({ as, variant = 'primary', size = 'md', className, ...props }: ButtonLinkProps<As>) {
  const Link: ElementType = as ?? 'a'
  return <Link {...props} className={cx(button({ variant, size }), className)} />
}
