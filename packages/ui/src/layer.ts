/** What floats over the page: a menu, a popover, a tooltip. They share how they get there, so it is written once. */

const open = new Set<HTMLElement>()

/** Whether something else floats too. What came last is the upper one, so a tooltip is over a list. */
export const isOverAnother = () => open.size > 1

/**
 * Puts an element in the top layer of the browser, over an open dialog too. It stays where it is written, so it keeps
 * the theme of that place, and a modal dialog around it does not switch it off. Give it as `ref`, with
 * `popover="manual"`: when it closes is not left to the browser.
 */
export function toTopLayer(element: HTMLElement | null) {
  if (!element) return
  element.showPopover()
  open.add(element)
  return () => {
    open.delete(element)
    if (element.isConnected) element.hidePopover()
  }
}

/** Takes away what the browser gives every `popover`. Where it stands is written on the element. */
export const layerRoot = {
  inset: 'auto',
  margin: '0',
  padding: '0',
  border: '0',
  overflow: 'visible',
  color: 'fg.default',
  background: 'none',
} as const

const canMove = '@media (prefers-reduced-motion: no-preference)'
const opens = 'token(durations.popover) token(easings.standard)'

/** It grows a little out of what opened it, and goes at once. */
export const layerMotion = {
  [canMove]: {
    transition: `opacity ${opens}, scale ${opens}`,
    transformOrigin: 'var(--transform-origin)',
    '@starting-style': { opacity: '0', scale: '.97' },
  },
} as const
