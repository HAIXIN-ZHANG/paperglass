import { useId, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { switchControl } from '../../styled-system/recipes/switch-control.js'

export interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'role'> {
  /** The label of the switch. Clicking it also toggles the switch. */
  children: ReactNode
  /** A description of the effect when the switch is on. */
  description?: ReactNode
  /** Called with the new value. The native `onChange` is also supported. */
  onCheckedChange?: (checked: boolean) => void
}

/** Turns a setting on or off with immediate effect. For a choice that is submitted with a form, use a `Checkbox`. */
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
