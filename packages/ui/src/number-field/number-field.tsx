'use client'

import { useRef, type ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { numberField } from '../../styled-system/recipes/number-field.js'
import { textField } from '../../styled-system/recipes/text-field.js'
import { IconButton } from '../icon-button/icon-button.tsx'
import { Minus, Plus } from '../signs.tsx'

export interface NumberFieldProps extends Omit<ComponentProps<'input'>, 'type' | 'ref'> {
  /** The accessible names of the two buttons, such as "Fewer" and "More". */
  labels: { less: string; more: string }
}

/** A numeric field with buttons that change the value by one `step`. The browser validates `min` and `max`. Use it inside a `Field`. */
export function NumberField({ labels, className, style, hidden, ...props }: NumberFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  const styles = numberField()
  const move = (by: 1 | -1) => {
    const field = input.current
    if (!field) return
    const before = field.value
    if (by === 1) field.stepUp()
    else field.stepDown()
    // The browser says nothing when a script moves it, and the app has to hear it.
    if (field.value !== before) field.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const off = props.disabled || props.readOnly
  return (
    <span className={cx(styles.root, className)} style={style} hidden={hidden}>
      <input inputMode="decimal" {...props} ref={input} type="number" className={textField()} />
      {/* The arrow keys do the same in the field, so a keyboard does not have to pass by here. */}
      <span className={styles.steps}>
        <IconButton label={labels.less} tabIndex={-1} disabled={off} onClick={() => { move(-1) }}><Minus /></IconButton>
        <IconButton label={labels.more} tabIndex={-1} disabled={off} onClick={() => { move(1) }}><Plus /></IconButton>
      </span>
    </span>
  )
}
