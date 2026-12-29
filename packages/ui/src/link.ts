import type { ComponentProps, ElementType } from 'react'

/**
 * The props of a link: those of `a`, or those of the link component of a router when `as` names one.
 * `Own` holds what the library adds. A plain `a` needs an `href`: without one it is not a link.
 */
export type LinkProps<As extends ElementType, Own = unknown> = Own & { as?: As } & Omit<
    As extends 'a' ? ComponentProps<'a'> & { href: string } : ComponentProps<As>,
    keyof Own | 'as'
  >
