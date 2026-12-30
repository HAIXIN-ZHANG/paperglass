import { prefix } from '../prefix.ts'

/**
 * The keyboard of a phone covers the page and does not make it smaller, so a dialog in the middle of the page
 * loses its buttons under it. This keeps the dialog in the part that is left to see. Gives back what stops it.
 */
export function stayInSight(dialog: HTMLDialogElement) {
  const seen = window.visualViewport
  if (!seen) return () => undefined

  const place = () => {
    const page = document.documentElement.clientHeight
    const below = page - seen.offsetTop - seen.height
    // Two fingers that make the page larger leave less to see as well, and there the dialog has to stay.
    const covered = seen.scale === 1 && seen.height < page - 1
    const values = { above: seen.offsetTop, below, room: seen.height }
    for (const [name, value] of Object.entries(values)) {
      if (covered) dialog.style.setProperty(`--${prefix}-dialog-${name}`, `${Math.max(0, value)}px`)
      else dialog.style.removeProperty(`--${prefix}-dialog-${name}`)
    }
    // With less room, what has the focus may have gone out of the part that scrolls.
    if (covered && dialog.contains(document.activeElement)) document.activeElement?.scrollIntoView({ block: 'nearest' })
  }
  place()
  seen.addEventListener('resize', place)
  seen.addEventListener('scroll', place)
  return () => {
    seen.removeEventListener('resize', place)
    seen.removeEventListener('scroll', place)
  }
}
