import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { card } from '../../styled-system/recipes/card.js'

export interface CardProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The title. */
  title?: ReactNode
  /**
   * The heading level of the title. It does not change the appearance.
   * @default 'h2'
   */
  titleAs?: 'h2' | 'h3' | 'h4'
  /** A single control beside the title, such as a `TextLink` or a `Menu`. */
  action?: ReactNode
}

/** Groups related content. */
export function Card({ title, titleAs: Title = 'h2', action, children, className, ...props }: CardProps) {
  const styles = card()
  return (
    <div {...props} className={cx(styles.root, className)}>
      {(title ?? action) !== undefined && (
        <div className={styles.header}>
          {title !== undefined && <Title className={styles.title}>{title}</Title>}
          {action !== undefined && <div className={styles.action}>{action}</div>}
        </div>
      )}
      <div className={styles.content}>{children}</div>
    </div>
  )
}
