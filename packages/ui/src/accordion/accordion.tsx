import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { accordion } from '../../styled-system/recipes/accordion.js'
import { Down } from '../signs.tsx'

export type AccordionProps = ComponentProps<'div'>

/** A list of headings, each of which opens to show more content. */
export function Accordion({ className, ...props }: AccordionProps) {
  return <div {...props} className={cx(accordion().root, className)} />
}

export interface AccordionItemProps extends Omit<ComponentProps<'details'>, 'title'> {
  /** The heading of the item. */
  title: ReactNode
  /** Items with the same name form a group in which only one is open at a time. */
  name?: string
}

/** One item in an `Accordion`. It is a native `details`, so the browser's page search finds its content. */
export function AccordionItem({ title, children, className, ...props }: AccordionItemProps) {
  const styles = accordion()
  return (
    <details {...props} className={cx(styles.item, className)}>
      <summary className={styles.title}><span className={styles.words}>{title}</span><Down className={styles.sign} /></summary>
      <div className={styles.content}>{children}</div>
    </details>
  )
}
