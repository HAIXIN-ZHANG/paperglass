import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { accordion } from '../../styled-system/recipes/accordion.js'
import { Down } from '../signs.tsx'

export type AccordionProps = ComponentProps<'div'>

/** Titles in a list, each with more under it. */
export function Accordion({ className, ...props }: AccordionProps) {
  return <div {...props} className={cx(accordion().root, className)} />
}

export interface AccordionItemProps extends Omit<ComponentProps<'details'>, 'title'> {
  /** What is under it, in a few words. */
  title: ReactNode
  /** Items with the same name close each other, so only one is open. */
  name?: string
}

/** One title in an `Accordion`. It is a native `details`, so the browser finds what is in it when a person searches the page. */
export function AccordionItem({ title, children, className, ...props }: AccordionItemProps) {
  const styles = accordion()
  return (
    <details {...props} className={cx(styles.item, className)}>
      <summary className={styles.title}><span className={styles.words}>{title}</span><Down className={styles.sign} /></summary>
      <div className={styles.content}>{children}</div>
    </details>
  )
}
