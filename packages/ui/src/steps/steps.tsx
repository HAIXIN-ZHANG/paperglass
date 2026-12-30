import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { steps as recipe } from '../../styled-system/recipes/steps.js'
import { Tick } from '../signs.tsx'

export interface StepsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  /** What the way leads to, such as "Checkout". Nobody sees it, but a screen reader says it. */
  label: string
  /** The name of each step. */
  steps: readonly ReactNode[]
  /** Where the person is, counted from 0. The ones before it are done. */
  current: number
  /** The name of the tick for a screen reader, such as "done". */
  doneLabel: string
}

/** The parts of a longer way, and where one is. It shows them and does not lead there. */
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
