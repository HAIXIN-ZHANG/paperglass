/** Room for the focus ring around what has the focus. */
const room = 4

/**
 * Scrolls a panel, and nothing around it, so that what has the focus in it is in sight. Ark moves the focus without
 * scrolling, because the page behind should stand still. Give it as `ref` to the panel.
 */
export function keepFocusInSight(panel: HTMLElement | null) {
  if (!panel) return
  const show = () => {
    const focused = (panel.getRootNode() as Document | ShadowRoot).activeElement
    if (focused === panel || !panel.contains(focused)) return
    const [inner, outer] = [(focused as Element).getBoundingClientRect(), panel.getBoundingClientRect()]
    // It opens a little smaller than it is.
    const scale = outer.width / panel.offsetWidth || 1
    const past = (start: number, end: number, from: number, to: number) => {
      if (start - room < from) return start - room - from
      return Math.max(0, Math.min(end + room - to, start - room - from))
    }
    const [left, top] = [outer.left + panel.clientLeft * scale, outer.top + panel.clientTop * scale]
    panel.scrollLeft += past(inner.left, inner.right, left, left + panel.clientWidth * scale) / scale
    panel.scrollTop += past(inner.top, inner.bottom, top, top + panel.clientHeight * scale) / scale
  }
  // The first day has the focus before the panel knows how much room there is, and a phone may turn.
  const observer = new ResizeObserver(show)
  observer.observe(panel)
  panel.addEventListener('focusin', show)
  return () => {
    observer.disconnect()
    panel.removeEventListener('focusin', show)
  }
}
