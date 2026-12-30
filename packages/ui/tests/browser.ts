/** What the tests of the components share: a page to render on, and a system that can be asked for other settings. */
import '../dist/styles.css'
import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import type { Media } from './commands.ts'

let root: Root
beforeEach(() => {
  root = createRoot(document.body.appendChild(document.createElement('div')))
})
afterEach(async () => {
  await emulate()
  root.unmount()
  document.body.replaceChildren()
})

export const show = (children: ReactNode) => { flushSync(() => { root.render(children) }) }

/** The message of the error that stops React from rendering it. */
export function failure(children: ReactNode) {
  let message: string | undefined
  const failing = createRoot(document.createElement('div'), { onUncaughtError: (error) => { message = error instanceof Error ? error.message : String(error) } })
  flushSync(() => { failing.render(children) })
  failing.unmount()
  return message
}

export const button = (name: string) => page.getByRole('button', { name }).element() as HTMLButtonElement
export const link = (name: string) => page.getByRole('link', { name }).element() as HTMLAnchorElement

/** Sets what the person chose in the system. Without a setting, the system is as it was. */
export const emulate = (settings: Media = {}) => commands.media(settings)

/** Waits until every dialog has come in. A slow computer measures it halfway otherwise. */
export const atRest = async () => {
  for (const dialog of document.querySelectorAll('dialog')) await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished))
}

/** Presses a button with the keyboard. In Safari a click does not give a button the focus. */
export const press = async (element: HTMLElement) => {
  element.focus()
  await userEvent.keyboard('{Enter}')
}

/** Tab, from the top of the page or from what has the focus. Safari may pass over a link unless Alt is held. */
export const tabToLink = async (target: HTMLAnchorElement) => {
  const from = document.activeElement
  await userEvent.tab()
  if (document.activeElement === target) return
  if (from instanceof HTMLElement && from !== document.body) from.focus()
  else (document.activeElement as HTMLElement).blur()
  await userEvent.keyboard('{Alt>}{Tab}{/Alt}')
}
