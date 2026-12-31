import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { steps as recipe } from '../../styled-system/recipes/steps.js'
import { Tick } from '../signs.tsx'

export interface StepsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** The accessible name of the process, such as "Checkout". It is not visible. */
  label: string
  /** The label of each step. */
  steps: readonly ReactNode[]
  /** The index of the current step, starting at 0. Earlier steps are shown as done. */
  current: number
  /** The accessible name of the tick, such as "done". */
  doneLabel: string
}

/** Shows the stages of a process and the current one. The steps are not links. */
export function Steps({ label, steps, current, doneLabel, className, ...props }: StepsProps) {
  const styles = recipe()
  return (
    <ol {...props} aria-label={label} className={cx(styles.root, className)}>
      {steps.map((step, index) => {
        const done = index < current
        return (
          <li key={index} className={styles.step} aria-current={index === current ? 'step' : undefined} data-done={done || undefined}>
            <span className={styles.mark} role={done ? 'img' : undefined} aria-label={done ? doneLabel : undefined}>{done ? <Tick /> : index + 1}</span>
            <span className={styles.words}>{step}</span>
          </li>
        )
      })}
    </ol>
  )
}
