import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { button } from '../../styled-system/recipes/button.js'

export interface ButtonProps extends ComponentProps<'button'> {
  /**
   * The visual emphasis of the button. Use at most one `primary` button in each area. Use `danger` instead
   * for a destructive action, in the dialog that confirms it.
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'plain' | 'danger'
  /**
   * `md` is 40 px high for a mouse and 44 px on touch devices. `lg` is always 44 px, for the main action of a page.
   * @default 'md'
   */
  size?: 'md' | 'lg'
  /**
   * Whether the action is in progress. A spinner replaces the text, the width stays the same, and further
   * presses are ignored. The button keeps the focus.
   * @default false
   */
  loading?: boolean
}

/** Performs an action on the current page, such as saving, sending or opening a dialog. */
export function Button({ variant = 'primary', size = 'md', loading = false, type = 'button', className, ...props }: ButtonProps) {
  // Not `disabled`, which would throw the focus back to the page. Of type `button` it does not send a form,
  // and without a function here a server component can render it.
  const waiting = loading && { type: 'button' as const, onClick: undefined, 'aria-disabled': true, 'data-loading': '' }
  return <button {...props} type={type} {...waiting} className={cx(button({ variant, size }), className)} />
}
