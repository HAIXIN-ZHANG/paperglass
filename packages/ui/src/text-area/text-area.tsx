import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textArea } from '../../styled-system/recipes/text-area.js'

export interface TextAreaProps extends ComponentProps<'textarea'> {
  /**
   * The initial number of visible lines. Users can increase the height.
   * @default 3
   */
  rows?: number
}

/** A field for several lines of text. Use it inside a `Field`, which adds a label, a description and an error. */
export function TextArea({ rows = 3, className, ...props }: TextAreaProps) {
  return <textarea {...props} rows={rows} className={cx(textArea(), className)} />
}
