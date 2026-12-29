import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { button } from '../../styled-system/recipes/button.js'

export interface ButtonProps extends ComponentProps<'button'> {
  /**
   * How strong the button is. One area has at most one `primary` button.
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'plain'
  /**
   * `md` is 40 px high for a mouse and 44 px for a finger. `lg` is always 44 px, for the first action of a page.
   * @default 'md'
   */
  size?: 'md' | 'lg'
}

/** Does one thing on this page: save, send, open a dialog. */
export function Button({ variant = 'primary', size = 'md', type = 'button', className, ...props }: ButtonProps) {
  return <button {...props} type={type} className={cx(button({ variant, size }), className)} />
}
