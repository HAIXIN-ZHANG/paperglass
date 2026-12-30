'use client'

import { createToaster as createStore, type CreateToasterReturn } from '@ark-ui/react/toast'
import type { ReactNode } from 'react'

export interface ToastOptions {
  /** What happened. */
  title: ReactNode
  /** A sentence more, when it helps. */
  description?: ReactNode
  /**
   * What kind of news it is. `danger` stays until the person closes it.
   * @default 'info'
   */
  tone?: 'info' | 'success' | 'danger'
  /** One thing to do about it, such as "Undo". It has to be possible elsewhere too. */
  action?: { label: string; onClick: () => void }
}

export interface ToastQueue {
  /** Shows news, and gives back what closes it again. */
  show: (toast: ToastOptions) => () => void
}

const stores = new WeakMap<ToastQueue, CreateToasterReturn>()

export function storeOf(queue: ToastQueue) {
  const store = stores.get(queue)
  if (!store) throw new Error('Toaster needs a queue from createToaster().')
  return store
}

/** The news of an app. Make one in a file of its own, give it to one `Toaster`, and call `show` from anywhere. */
export function createToaster(): ToastQueue {
  const store = createStore({ placement: 'bottom-end', gap: 12, offsets: '16px', max: 4 })
  const queue: ToastQueue = {
    show: ({ title, description, tone = 'info', action }) => {
      const id = store.create({ title, description, action, meta: { tone }, duration: tone === 'danger' ? Infinity : action ? 10_000 : 6000 })
      return () => { store.dismiss(id) }
    },
  }
  stores.set(queue, store)
  return queue
}
