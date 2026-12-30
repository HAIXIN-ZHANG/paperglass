import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { textField } from '../../styled-system/recipes/text-field.js'
import { textFieldFrame } from '../../styled-system/recipes/text-field-frame.js'
import { says } from '../field/notes.tsx'

export interface TextFieldProps extends ComponentProps<'input'> {
  /**
   * The kinds of one line of text. A phone shows the keyboard that fits.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
  /** An icon at the start, for the eye only. The `Field` or `aria-label` still has to say what to write. */
  icon?: ReactNode
  /**
   * One `IconButton` at the end, such as a cross that empties it. One that comes and goes is always written,
   * `action={words ? <IconButton … /> : undefined}`, so that the `input` stays the same one.
   */
  action?: ReactNode
}

/**
 * One line of text. Put it in a `Field`, which gives it a name, a hint and an error. With `icon` or `action`
 * there is a `span` around the `input`, and it takes `className`, `style` and `hidden`.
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
