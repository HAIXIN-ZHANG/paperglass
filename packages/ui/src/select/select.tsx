import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { select } from '../../styled-system/recipes/select.js'

export interface SelectProps extends Omit<ComponentProps<'select'>, 'multiple' | 'size'> {
  /** The options, as native `option` elements. Group them with an `optgroup` and its `label`. */
  children: ReactNode
}

/** Selects one option from a native drop-down list. Use it inside a `Field`, which adds a label, a description and an error. */
export function Select({ children, className, style, hidden, ...props }: SelectProps) {
  const styles = select()
  return (
    <span className={cx(styles.root, className)} style={style} hidden={hidden}>
      <select {...props} className={styles.control}>{children}</select>
      <svg className={styles.sign} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8l4 4 4-4" />
      </svg>
    </span>
  )
}
