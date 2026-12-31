import type { ChangeEvent, ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { checkbox } from '../../styled-system/recipes/checkbox.js'
import { MixedWords } from './mixed-words.tsx'

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** The label beside the checkbox. Clicking it also toggles the checkbox. */
  children: ReactNode
  /**
   * Whether only some of the related items are selected. It shows a dash and changes nothing else: a form
   * submits `checked`. On a server-rendered page the dash appears after hydration, because HTML has no attribute for it.
   */
  indeterminate?: boolean
  /** Called with the new value. The native `onChange` is also supported. */
  onCheckedChange?: (checked: boolean) => void
}

/** Selects a single option, or several options from a list. */
export function Checkbox({ children, indeterminate, onCheckedChange, onChange, className, style, hidden, ...props }: CheckboxProps) {
  const styles = checkbox()
  // Without a listener there is no function here, so a server component can render the box.
  const change = onCheckedChange
    ? (event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event)
        onCheckedChange(event.currentTarget.checked)
      }
    : onChange

  return (
    <label className={cx(styles.root, className)} style={style} hidden={hidden}>
      <input {...props} type="checkbox" onChange={change} className={styles.box} />
      {indeterminate === undefined
        ? <span className={styles.words}>{children}</span>
        : <MixedWords mixed={indeterminate} className={styles.words}>{children}</MixedWords>}
    </label>
  )
}
