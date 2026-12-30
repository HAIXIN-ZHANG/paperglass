import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { progress } from '../../styled-system/recipes/progress.js'

export interface ProgressProps extends Omit<ComponentProps<'progress'>, 'children'> {
  /** What is going on. It is the name of the bar. */
  label: ReactNode
  /** How far it is. Leave it out when nobody knows. */
  value?: number
  /** @default 1 */
  max?: number
  /** The same in words, such as "3 of 8". */
  valueText?: ReactNode
}

/** How far something is that takes a while. For a page or a button that loads, use a `Skeleton` or `loading`. */
export function Progress({ label, valueText, className, style, hidden, ...props }: ProgressProps) {
  const id = useId()
  const styles = progress()
  return (
    <div className={cx(styles.root, className)} style={style} hidden={hidden}>
      <span id={id} className={styles.label}>{label}</span>
      {valueText !== undefined && <span id={`${id}-value`} className={styles.value}>{valueText}</span>}
      <progress aria-labelledby={id} aria-describedby={valueText === undefined ? undefined : `${id}-value`} {...props} className={styles.bar} />
    </div>
  )
}
