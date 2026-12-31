import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { iconButton } from '../../styled-system/recipes/icon-button.js'

export interface IconButtonProps extends ComponentProps<'button'> {
  /** The action of the button in a word or two. It is the accessible name and is not visible. */
  label: string
  /** The icon, as an `svg`. It takes the colour of the text and is 20 px wide. */
  children: ReactNode
  /** Use `label`. */
  'aria-label'?: never
}

/** A button that shows a familiar icon instead of text, such as close or search. */
export function IconButton({ label, type = 'button', className, ...props }: IconButtonProps) {
  return <button {...props} type={type} aria-label={label} className={cx(iconButton(), className)} />
}
