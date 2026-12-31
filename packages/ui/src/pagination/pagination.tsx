'use client'

import { Pagination as Ark } from '@ark-ui/react/pagination'
import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { pagination } from '../../styled-system/recipes/pagination.js'
import { Back, Forward } from '../signs.tsx'

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** The number of pages. */
  pages: number
  /** The current page, starting at 1. Use it when your app controls the page. */
  page?: number
  /** @default 1 */
  defaultPage?: number
  onPageChange?: (page: number) => void
  /** Returns the URL of a page. The pages are then links, which can also be opened in a new tab. */
  hrefOf?: (page: number) => string
  /** Text for screen readers. It is not visible. */
  labels: {
    /** The accessible name of the navigation, such as "Pages of orders". */
    root: string
    previous: string
    next: string
    /** The accessible name of a page, such as "Page 3". */
    page: (page: number) => string
  }
}

/** Navigates between the pages of a long list. */
export function Pagination({ pages, page, defaultPage, onPageChange, hrefOf, labels, className, ...props }: PaginationProps) {
  const styles = pagination()
  return (
    <Ark.Root
      {...props}
      count={pages}
      pageSize={1}
      page={page}
      defaultPage={defaultPage}
      onPageChange={(details) => { onPageChange?.(details.page) }}
      type={hrefOf ? 'link' : 'button'}
      getPageUrl={hrefOf && ((details) => hrefOf(details.page))}
      translations={{ rootLabel: labels.root, prevTriggerLabel: labels.previous, nextTriggerLabel: labels.next, itemLabel: (details) => labels.page(details.page) }}
      className={cx(styles.root, className)}
    >
      <Ark.PrevTrigger className={styles.page}><Back /></Ark.PrevTrigger>
      <Ark.Context>
        {(api) => api.pages.map((item, index) => item.type === 'page'
          ? <Ark.Item key={`page ${item.value}`} {...item} className={styles.page}>{item.value}</Ark.Item>
          : <Ark.Ellipsis key={`more ${index}`} index={index} className={styles.more} aria-hidden="true">…</Ark.Ellipsis>)}
      </Ark.Context>
      <Ark.NextTrigger className={styles.page}><Forward /></Ark.NextTrigger>
    </Ark.Root>
  )
}
