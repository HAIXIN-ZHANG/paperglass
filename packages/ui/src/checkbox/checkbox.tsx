import type { ChangeEvent, ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { checkbox } from '../../styled-system/recipes/checkbox.js'
import { MixedWords } from './mixed-words.tsx'

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** The words beside the box. They are its name, and a click on them counts too. */
  children: ReactNode
  /**
   * Some of what this box stands for is chosen, and some is not. It draws a dash and changes nothing else: a
   * form sends `checked`. From a server the dash comes only once the page runs, because HTML has no word for it.
   */
  indeterminate?: boolean
  /** Called with the new value. The native `onChange` works too. */
  onCheckedChange?: (checked: boolean) => void
}

/** Chooses one thing, or several from a list. */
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
