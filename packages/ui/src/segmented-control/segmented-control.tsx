'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { segmentedControl } from '../../styled-system/recipes/segmented-control.js'

export interface SegmentedControlOption {
  /** What this choice is called in your app. */
  value: string
  /** A word or two, with or without an icon. */
  label: ReactNode
  disabled?: boolean
}

export interface SegmentedControlProps extends Omit<ComponentProps<'div'>, 'children' | 'defaultValue' | 'onChange' | 'role'> {
  /** What is chosen, such as "View". Nobody sees it, but a screen reader says it. */
  label: string
  /** Two to four choices. For more, use a `Select`. */
  options: readonly SegmentedControlOption[]
  /** The choice, when your app holds it. */
  value?: string
  /** The first choice, when the control holds it. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The choice is sent with its form under this name. */
  name?: string
}

/** A few short choices side by side that change what is in sight at once. For parts of a page, use `Tabs`. */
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
