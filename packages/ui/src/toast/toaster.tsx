'use client'

import { Toast, Toaster as ArkToaster } from '@ark-ui/react/toast'
import { toast as recipe } from '../../styled-system/recipes/toast.js'
import { Button } from '../button/button.tsx'
import { IconButton } from '../icon-button/icon-button.tsx'
import { storeOf, type ToastOptions, type ToastQueue } from './create-toaster.ts'

const signs = {
  info: 'M10 9.2v4.3M10 6.6v.1',
  success: 'm7.2 10.2 2 2 3.8-4',
  danger: 'm7.8 7.8 4.4 4.4M12.2 7.8l-4.4 4.4',
}

export interface ToasterProps {
  /** The queue returned by `createToaster()`. */
  queue: ToastQueue
  /** The accessible name of the region, such as "Notifications". It is not visible. */
  label: string
  /** The accessible name of the close button, in the language of your app. */
  closeLabel: string
}

/** The region where messages appear. Render one, near the end of the page. */
export function Toaster({ queue, label, closeLabel }: ToasterProps) {
  return (
    <ArkToaster toaster={storeOf(queue)} aria-label={label} className={recipe().region}>
      {({ title, description, action, meta }) => {
        const tone = meta?.tone as NonNullable<ToastOptions['tone']>
        const styles = recipe({ tone })
        return (
          <Toast.Root className={styles.root}>
            <span className={styles.sign}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.2" /><path d={signs[tone]} /></svg>
            </span>
            <div className={styles.words}>
              <Toast.Title className={styles.title}>{title}</Toast.Title>
              {description && <Toast.Description className={styles.description}>{description}</Toast.Description>}
            </div>
            {action && <div className={styles.action}><Toast.ActionTrigger asChild><Button variant="plain">{action.label}</Button></Toast.ActionTrigger></div>}
            <Toast.CloseTrigger asChild>
              <IconButton label={closeLabel}>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
              </IconButton>
            </Toast.CloseTrigger>
          </Toast.Root>
        )
      }}
    </ArkToaster>
  )
}
