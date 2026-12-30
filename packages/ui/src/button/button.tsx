import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { button } from '../../styled-system/recipes/button.js'

export interface ButtonProps extends ComponentProps<'button'> {
  /**
   * How strong the button is. One area has at most one `primary` button. `danger` takes its place where
   * the action destroys something, in the dialog that asks about it.
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'plain' | 'danger'
  /**
   * `md` is 40 px high for a mouse and 44 px for a finger. `lg` is always 44 px, for the first action of a page.
   * @default 'md'
   */
  size?: 'md' | 'lg'
  /**
   * What the button started is not done yet. A ring takes the place of the words, the width stays, and a
   * press does nothing. The button keeps the focus.
   * @default false
   */
  loading?: boolean
}

/** Does one thing on this page: save, send, open a dialog. */
export function Button({ variant = 'primary', size = 'md', loading = false, type = 'button', className, ...props }: ButtonProps) {
  // Not `disabled`, which would throw the focus back to the page. Of type `button` it does not send a form,
  // and without a function here a server component can render it.
  const waiting = loading && { type: 'button' as const, onClick: undefined, 'aria-disabled': true, 'data-loading': '' }
  return <button {...props} type={type} {...waiting} className={cx(button({ variant, size }), className)} />
}
