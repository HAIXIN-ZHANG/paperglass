import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { card } from '../../styled-system/recipes/card.js'

export interface CardProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** What it is about. */
  title?: ReactNode
  /**
   * The level of the title in the outline of your page. It looks the same at every level.
   * @default 'h2'
   */
  titleAs?: 'h2' | 'h3' | 'h4'
  /** One control at the end of the title, such as a `TextLink` or a `Menu`. */
  action?: ReactNode
}

/** Holds together what belongs together. */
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
