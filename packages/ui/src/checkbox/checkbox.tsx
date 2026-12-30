import type { ChangeEvent, ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { checkbox } from '../../styled-system/recipes/checkbox.js'

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** The words beside the box. They are its name, and a click on them counts too. */
  children: ReactNode
  /** Called with the new value. The native `onChange` works too. */
  onCheckedChange?: (checked: boolean) => void
}

/** Chooses one thing, or several from a list. */
export function Checkbox({ children, onCheckedChange, onChange, className, style, hidden, ...props }: CheckboxProps) {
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
      <span className={styles.words}>{children}</span>
    </label>
  )
}
