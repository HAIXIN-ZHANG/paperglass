import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textField } from '../../styled-system/recipes/text-field.js'

export interface TextFieldProps extends ComponentProps<'input'> {
  /**
   * The kinds of one line of text. A phone shows the keyboard that fits.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
}

/** One line of text. Put it in a `Field`, which gives it a name, a hint and an error. */
export function TextField({ type = 'text', className, ...props }: TextFieldProps) {
  return <input {...props} type={type} className={cx(textField(), className)} />
}
