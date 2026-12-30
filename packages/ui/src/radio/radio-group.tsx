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
  /** The question. */
  label: ReactNode
  /** `Radio`, one for each answer. */
  children: ReactNode
  /** A hint that stays. */
  description?: ReactNode
  /** What is wrong and how to put it right. */
  error?: ReactNode
  /** The answer is sent with its form under this name. */
  name?: string
  /** The answer, when your app holds it. */
  value?: string
  /** The first answer, when the group holds it. */
  defaultValue?: string
  /** Called with the `value` of the chosen `Radio`. */
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
}

/** One answer from a few that are all in sight. */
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
  /** What this answer is called in your app. */
  value: string
  /** The answer in words. A click on them counts too. */
  children: ReactNode
  /** More about this answer, such as its price. */
  description?: ReactNode
}

/** One answer in a `RadioGroup`. */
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
