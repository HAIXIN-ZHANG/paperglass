'use client'

import { createToaster as createStore, type CreateToasterReturn } from '@ark-ui/react/toast'
import type { ReactNode } from 'react'

export interface ToastOptions {
  /** The title of the message. */
  title: ReactNode
  /** An additional sentence, if needed. */
  description?: ReactNode
  /**
   * The tone of the message. A `danger` message stays until the user closes it.
   * @default 'info'
   */
  tone?: 'info' | 'success' | 'danger'
  /** An action, such as "Undo". Offer it elsewhere as well, because the message disappears. */
  action?: { label: string; onClick: () => void }
}

export interface ToastQueue {
  /** Shows a message and returns a function that closes it. */
  show: (toast: ToastOptions) => () => void
}

const stores = new WeakMap<ToastQueue, CreateToasterReturn>()

export function storeOf(queue: ToastQueue) {
  const store = stores.get(queue)
  if (!store) throw new Error('Toaster needs a queue from createToaster().')
  return store
}

/** Creates a queue of messages. Create it in its own file, pass it to one `Toaster`, and call `show` from anywhere. */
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
