import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textArea } from '../../styled-system/recipes/text-area.js'

export interface TextAreaProps extends ComponentProps<'textarea'> {
  /**
   * How many lines it shows at first. The reader can make it higher.
   * @default 3
   */
  rows?: number
}

/** More than one line of text. Put it in a `Field`, which gives it a name, a hint and an error. */
export function TextArea({ rows = 3, className, ...props }: TextAreaProps) {
  return <textarea {...props} rows={rows} className={cx(textArea(), className)} />
}
