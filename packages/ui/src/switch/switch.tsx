import { useId, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { switchControl } from '../../styled-system/recipes/switch-control.js'

export interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'role'> {
  /** What is on or off. It is the name of the switch, and a click on it counts too. */
  children: ReactNode
  /** What happens when it is on. */
  description?: ReactNode
  /** Called with the new value. The native `onChange` works too. */
  onCheckedChange?: (checked: boolean) => void
}

/** Turns one thing on or off, at once. For an answer that a form sends later, use a `Checkbox`. */
export function Switch({ children, description, onCheckedChange, onChange, className, style, hidden, ...props }: SwitchProps) {
  const id = useId()
  const styles = switchControl()
  // Without a listener there is no function here, so a server component can render it.
  const change = onCheckedChange
    ? (event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event)
        onCheckedChange(event.currentTarget.checked)
      }
    : onChange
  const describedBy = [props['aria-describedby'], description && id].filter(Boolean).join(' ') || undefined

  return (
    <label className={cx(styles.root, className)} style={style} hidden={hidden}>
      <input {...props} type="checkbox" role="switch" aria-labelledby={props['aria-labelledby'] ?? `${id}-words`} aria-describedby={describedBy} onChange={change} className={styles.track} />
      <span className={styles.words}>
        <span id={`${id}-words`}>{children}</span>
        {description && <span id={id} className={styles.description}>{description}</span>}
      </span>
    </label>
  )
}
