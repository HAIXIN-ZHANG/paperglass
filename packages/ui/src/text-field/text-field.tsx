import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textField } from '../../styled-system/recipes/text-field.js'
import { textFieldFrame } from '../../styled-system/recipes/text-field-frame.js'
import { says } from '../field/notes.tsx'

export interface TextFieldProps extends ComponentProps<'input'> {
  /**
   * The type of text. Phones show a suitable keyboard.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
  /** A decorative icon at the start. The field still needs a label from `Field` or `aria-label`. */
  icon?: ReactNode
  /**
   * A single `IconButton` at the end, such as a button that clears the field. For a conditional action, always pass the
   * prop, `action={value ? <IconButton … /> : undefined}`, so that the `input` keeps its value and focus.
   */
  action?: ReactNode
}

/**
 * A field for a single line of text. Use it inside a `Field`, which adds a label, a description and an error. With
 * `icon` or `action`, a `span` surrounds the `input` and receives `className`, `style` and `hidden`.
 */
export function TextField(given: TextFieldProps) {
  const { type = 'text', icon, action, className, style, hidden, ...props } = given
  // Whether they are written, and not what is in them now: React would make a new input when the span comes or goes,
  // and the words, the focus and the caret would be lost.
  if (!('icon' in given) && !('action' in given)) return <input {...props} type={type} style={style} hidden={hidden} className={cx(textField(), className)} />
  const styles = textFieldFrame()
  return (
    <span className={cx(styles.root, className)} style={style} hidden={hidden}>
      <input {...props} type={type} className={textField()} />
      {says(icon) && <span className={styles.icon} data-side="start" aria-hidden="true">{icon}</span>}
      {says(action) && <span className={styles.action} data-side="end">{action}</span>}
    </span>
  )
}
