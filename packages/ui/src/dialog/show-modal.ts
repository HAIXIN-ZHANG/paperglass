/** Every open dialog, the upper one last, with what had the focus before it. */
const shown: { opener: Element | null }[] = []
let unlock: () => void

/** Shows a dialog over the page and holds the page still. Gives back what closes it again. */
export function showModal(dialog: HTMLDialogElement) {
  const own = { opener: document.activeElement }
  dialog.showModal()
  if (shown.length === 0) unlock = lockPage()
  shown.push(own)

  return () => {
    // The browser gives the focus back, but not when a dialog closes under another one.
    // Then the upper one takes over where to go back to.
    dialog.close()
    const place = shown.indexOf(own)
    shown.splice(place, 1)
    const upper = shown[place]
    if (upper) upper.opener = own.opener
    else if (document.activeElement !== own.opener && own.opener instanceof HTMLElement) own.opener.focus({ preventScroll: true })
    if (shown.length === 0) unlock()
  }
}

function lockPage() {
  const root = document.documentElement
  // A page scrolls by the `overflow` of the body, unless the root has one of its own.
  const page = getComputedStyle(root).overflow === 'visible' ? document.body : root
  // Each may be the only one that says something: `overflow` is empty when the page has set one direction,
  // and a direction is empty when `overflow` holds a variable.
  const overflow = ['overflow', 'overflow-x', 'overflow-y'].map((name) => [name, page.style.getPropertyValue(name), page.style.getPropertyPriority(name)] as const)
  const { scrollbarGutter, paddingRight } = root.style
  const width = () => root.getBoundingClientRect().width
  const before = width()

  // The place of a scroll bar stays free, so nothing moves sideways.
  if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable'
  // Important, because a style sheet may insist that the page scrolls.
  page.style.setProperty('overflow', 'hidden', 'important')
  // Chromium keeps no place for a scroll bar that the app has drawn itself.
  const gained = width() - before
  if (gained > 0) root.style.paddingRight = `calc(${getComputedStyle(root).paddingRight} + ${gained}px)`

  return () => {
    page.style.removeProperty('overflow')
    for (const [name, value, priority] of overflow) if (value) page.style.setProperty(name, value, priority)
    Object.assign(root.style, { scrollbarGutter, paddingRight })
  }
}
