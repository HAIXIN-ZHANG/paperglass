import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { select } from '../../styled-system/recipes/select.js'

export interface SelectProps extends Omit<ComponentProps<'select'>, 'multiple' | 'size'> {
  /** The choices, as native `option` elements. An `optgroup` with a `label` puts some of them together. */
  children: ReactNode
}

/** Chooses one from a list that opens. Put it in a `Field`, which gives it a name, a hint and an error. */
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
