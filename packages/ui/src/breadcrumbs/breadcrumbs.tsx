import { Children, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { breadcrumbs } from '../../styled-system/recipes/breadcrumbs.js'

export interface BreadcrumbsProps extends ComponentProps<'nav'> {
  /** What this row is, such as "You are here". Nobody sees it, but a screen reader says it. */
  label: string
  /** A `TextLink` for each page above, then the name of this page in a `span` with `aria-current="page"`. */
  children: ReactNode
}

/** The way from the first page to this one. */
export function Breadcrumbs({ label, children, className, ...props }: BreadcrumbsProps) {
  const styles = breadcrumbs()
  return (
    <nav {...props} aria-label={label} className={cx(styles.root, className)}>
      <ol className={styles.list}>{Children.map(children, (step) => <li className={styles.step}>{step}</li>)}</ol>
    </nav>
  )
}
