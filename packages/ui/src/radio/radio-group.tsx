'use client'

import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { field } from '../../styled-system/recipes/field.js'
import { radio } from '../../styled-system/recipes/radio.js'
import { Notes, notesOf } from '../field/notes.tsx'

interface Group {
  name: string
  value?: string
  defaultValue?: string
  required?: boolean
  disabled?: boolean
  onValueChange?: (value: string) => void
}
const GroupContext = createContext<Group | null>(null)

export interface RadioGroupProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'role'> {
  /** The label of the group. */
  label: ReactNode
  /** One `Radio` for each option. */
  children: ReactNode
  /** Help text that stays visible. */
  description?: ReactNode
  /** The error message. Describe the problem and how to fix it. */
  error?: ReactNode
  /** The name under which the value is submitted with a form. */
  name?: string
  /** The selected value. Use it when your app controls the selection. */
  value?: string
  /** The initial value. Use it when the group controls its own value. */
  defaultValue?: string
  /** Called with the `value` of the selected `Radio`. */
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
}

/** Selects one option from a short, fully visible list. */
export function RadioGroup({ label, children, description, error, name, value, defaultValue, onValueChange, required, disabled, className, ...props }: RadioGroupProps) {
  const id = useId()
  const styles = field({ labelled: true })
  const notes = notesOf(id, { description, error, describedBy: props['aria-describedby'] })
  return (
    <div {...props} role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={notes.describedBy} aria-invalid={notes.errorId ? true : undefined} aria-required={required} className={cx(styles.root, className)}>
      <div id={`${id}-label`} className={styles.label}>{label}</div>
      <div>
        <GroupContext value={{ name: name ?? id, value, defaultValue, onValueChange, required, disabled }}>{children}</GroupContext>
      </div>
      <Notes {...notes} error={error} description={description} styles={styles} />
    </div>
  )
}

export interface RadioProps extends Omit<ComponentProps<'input'>, 'type' | 'name' | 'value' | 'checked' | 'defaultChecked' | 'required'> {
  /** The value of this option in your app. */
  value: string
  /** The label of the option. Clicking it also selects the option. */
  children: ReactNode
  /** Additional information about this option, such as its price. */
  description?: ReactNode
}

/** One option in a `RadioGroup`. */
export function Radio({ value, children, description, disabled, onChange, className, style, hidden, ...props }: RadioProps) {
  const group = useContext(GroupContext)
  if (!group) throw new Error('Radio needs a RadioGroup around it, which holds the question and the answer.')
  const id = useId()
  const styles = radio()
  const describedBy = [props['aria-describedby'], description && id].filter(Boolean).join(' ') || undefined
  const checked = group.value === undefined ? { defaultChecked: group.defaultValue === value } : { checked: group.value === value }
  return (
    <label className={cx(styles.root, className)} style={style} hidden={hidden}>
      <input
        {...props}
        {...checked}
        type="radio"
        name={group.name}
        value={value}
        required={group.required}
        disabled={group.disabled || disabled}
        aria-labelledby={`${id}-words`}
        aria-describedby={describedBy}
        onChange={(event) => {
          onChange?.(event)
          group.onValueChange?.(value)
        }}
        className={styles.ring}
      />
      <span className={styles.words}>
        <span id={`${id}-words`}>{children}</span>
        {description && <span id={id} className={styles.description}>{description}</span>}
      </span>
    </label>
  )
}
