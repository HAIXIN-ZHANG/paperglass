import type { ComponentProps, ElementType } from 'react'

/**
 * `as` can be left out for a plain `a` only. With the component of a router it is needed, or the props
 * of the router would end up on an `a` that goes nowhere.
 */
type NamedBy<As extends ElementType> = [As] extends ['a'] ? { as?: As } : { as: As }

/**
 * The props of a link: those of `a`, or those of the link component of a router when `as` names one.
 * `Own` holds what the library adds. A plain `a` needs an `href`: without one it is not a link.
 */
export type LinkProps<As extends ElementType, Own = unknown> = Own & NamedBy<As> & Omit<
    As extends 'a' ? ComponentProps<'a'> & { href: string } : ComponentProps<As>,
    keyof Own | 'as'
  >
