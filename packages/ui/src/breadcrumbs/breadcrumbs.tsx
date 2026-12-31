import { Children, type ComponentProps, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { breadcrumbs } from '../../styled-system/recipes/breadcrumbs.js'

export interface BreadcrumbsProps extends ComponentProps<'nav'> {
  /** The accessible name of the navigation, such as "You are here". It is not visible. */
  label: string
  /** A `TextLink` for each parent page, followed by the current page in a `span` with `aria-current="page"`. */
  children: ReactNode
}

/** Shows where the current page sits in the hierarchy of a site. */
export function Breadcrumbs({ label, children, className, ...props }: BreadcrumbsProps) {
  const styles = breadcrumbs()
  return (
    <nav {...props} aria-label={label} className={cx(styles.root, className)}>
      <ol className={styles.list}>{Children.map(children, (step) => <li className={styles.step}>{step}</li>)}</ol>
    </nav>
  )
}
