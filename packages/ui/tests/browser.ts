/** What the tests of the components share: a page to render on, and a system that can be asked for other settings. */
import '../dist/styles.css'
import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach } from 'vitest'
import { cdp, page } from 'vitest/browser'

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

/** Sets media features such as prefers-reduced-motion. Without any, the system is as it was. */
export const emulate = (features: Record<string, string> = {}) =>
  cdp().send('Emulation.setEmulatedMedia', { features: Object.entries(features).map(([name, value]) => ({ name, value })) })
