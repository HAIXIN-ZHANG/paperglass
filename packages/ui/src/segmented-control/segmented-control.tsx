'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { segmentedControl } from '../../styled-system/recipes/segmented-control.js'

export interface SegmentedControlOption {
  /** The value of this option in your app. */
  value: string
  /** A word or two, with an optional icon. */
  label: ReactNode
  disabled?: boolean
}

export interface SegmentedControlProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue' | 'onChange' | 'role'> {
  /** The accessible name of the control, such as "View". It is not visible. */
  label: string
  /** Two to four options. For more, use a `Select`. */
  options: readonly SegmentedControlOption[]
  /** The selected value. Use it when your app controls the selection. */
  value?: string
  /** The initial value. Use it when the component controls its own value. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The name under which the value is submitted with a form. */
  name?: string
}

/** Switches between a few short options and applies the choice immediately. For sections of a page, use `Tabs`. */
export function SegmentedControl({ label, options, value, defaultValue, onValueChange, name, className, ...props }: SegmentedControlProps) {
  const id = useId()
  const styles = segmentedControl()
  return (
    <div {...props} role="radiogroup" aria-label={label} className={cx(styles.root, className)}>
      {options.map((option) => (
        <label key={option.value} className={styles.choice}>
          <input
            type="radio"
            name={name ?? id}
            value={option.value}
            disabled={option.disabled}
            {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
            onChange={() => { onValueChange?.(option.value) }}
            className={styles.input}
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
