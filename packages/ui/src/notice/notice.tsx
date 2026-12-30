import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { notice } from '../../styled-system/recipes/notice.js'

const signs = {
  info: 'M10 9.2v4.3M10 6.6v.1M17.2 10a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 0 1 14.4 0Z',
  success: 'm7.2 10.2 2 2 3.8-4M17.2 10a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 0 1 14.4 0Z',
  warning: 'M10 8v3.6M10 14.2v.1M10 3.2 17.6 16.4H2.4L10 3.2Z',
  danger: 'M10 6.5v4M10 13.4v.1M17.2 10a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 0 1 14.4 0Z',
}

export interface NoticeProps extends Omit<ComponentProps<'div'>, 'title'> {
  /**
   * What kind of news it is. The sign differs too, but the words have to say it.
   * @default 'info'
   */
  tone?: 'info' | 'success' | 'warning' | 'danger'
  /** The news in a few words. */
  title?: ReactNode
}

/** Something to know, in its place on the page. When it appears later, give it `role="status"`, or `role="alert"` if it cannot wait. */
export function Notice({ tone = 'info', title, children, className, ...props }: NoticeProps) {
  const styles = notice({ tone })
  return (
    <div {...props} className={cx(styles.root, className)}>
      <svg className={styles.sign} viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={signs[tone]} /></svg>
      <div className={styles.words}>{title !== undefined && <div className={styles.title}>{title}</div>}{children}</div>
    </div>
  )
}
