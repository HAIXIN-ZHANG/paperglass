'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { dialog } from '../../styled-system/recipes/dialog.js'
import { IconButton } from '../icon-button/icon-button.tsx'
import { isUpper } from './is-upper.ts'
import { showModal } from './show-modal.ts'
import { stayInSight } from './stay-in-sight.ts'

export interface DialogProps extends Omit<ComponentProps<'dialog'>, 'title' | 'onCancel' | 'onClose'> {
  /** Whether it is open. Your app controls this value. */
  open: boolean
  /** Called with `false` when the user requests to close it. It stays open until `open` is `false`. */
  onOpenChange: (open: boolean) => void
  /** The title. It is also the accessible name of the dialog. */
  title: ReactNode
  /** The accessible name of the close button, in the language of your app. */
  closeLabel: string
  children: ReactNode
}

/** A modal window for a decision or a short task. The page behind it is inactive. */
export function Dialog({ open, ...props }: DialogProps) {
  return open ? <OpenDialog {...props} place="center" /> : null
}

export interface DrawerProps extends DialogProps {
  /**
   * The side of the screen to which it is attached.
   * @default 'end'
   */
  side?: 'start' | 'end' | 'bottom'
}

/** A dialog attached to one side of the screen, for longer content such as filters or a form. The page behind it is inactive. */
export function Drawer({ open, side = 'end', ...props }: DrawerProps) {
  return open ? <OpenDialog {...props} place={side} /> : null
}

const fields = ':is(input:not([type="hidden"]), select, textarea):enabled'

function OpenDialog({ place, onOpenChange, title, closeLabel, children, className, onKeyDown, onPointerDown, onClick, ...props }: Omit<DialogProps, 'open'> & { place: 'center' | 'start' | 'end' | 'bottom' }) {
  const titleId = useId()
  const header = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<Element>(null)
  const pressedOutside = useRef(false)
  const styles = dialog({ place })

  /**
   * Opens it. React calls this for the header before it gets to the content below, so the dialog is
   * already on the page when React moves the focus to an `autoFocus` in there. It closes the native
   * way before React takes it off the page, so the browser gives the focus back.
   */
  const show = useCallback((element: HTMLDivElement) => {
    header.current = element
    const closeAgain = showModal(element.closest('dialog') as HTMLDialogElement)
    return () => {
      lastFocus.current = content.current?.contains(document.activeElement) ? document.activeElement : null
      closeAgain()
    }
  }, [])

  const startFocus = useCallback(() => {
    if (content.current?.contains(document.activeElement)) return
    // The first is for StrictMode, which closes and opens everything once more.
    const start = lastFocus.current ?? content.current?.querySelector(fields) ?? close.current
    if (start instanceof HTMLElement) start.focus()
  }, [])

  useLayoutEffect(() => {
    startFocus()
    // What gets the focus never hides under the header. When that would take more than half of the
    // room, on a low screen or with large text, it scrolls away with the content instead.
    const cover = header.current as HTMLDivElement
    const panel = cover.parentElement as HTMLDivElement
    const observer = new ResizeObserver(() => {
      const stays = cover.offsetHeight <= panel.clientHeight / 2
      cover.style.position = stays ? '' : 'static'
      panel.style.scrollPaddingTop = stays ? `${cover.offsetHeight}px` : ''
    })
    observer.observe(cover)
    observer.observe(panel)
    // Safari brings only the words of a field into view, and cuts off the box around them.
    const showField = ({ target }: FocusEvent) => { if ((target as Element).matches(fields)) (target as Element).scrollIntoView({ block: 'nearest' }) }
    panel.addEventListener('focusin', showField)
    const stop = stayInSight(cover.closest('dialog') as HTMLDialogElement)
    return () => {
      observer.disconnect()
      panel.removeEventListener('focusin', showField)
      stop()
    }
  }, [startFocus])

  const closeWithEscape = (event: KeyboardEvent | globalThis.KeyboardEvent, isOurs: () => boolean) => {
    const { isComposing } = 'nativeEvent' in event ? event.nativeEvent : event
    // Something inside may have used the key, such as a menu, or an input method for Chinese.
    if (event.key !== 'Escape' || event.defaultPrevented || isComposing || !isOurs()) return
    // Handled here, because Chromium closes a dialog by itself when a first Escape was refused.
    event.preventDefault()
    if (!event.repeat) onOpenChange(false)
  }

  // Nothing has the focus when the button that had it is disabled or gone. Keys go to the body then.
  // The app may have opened a dialog of its own over this one, and only the upper one is asked.
  useEffect(() => {
    const panel = header.current?.parentElement as HTMLDivElement
    const listen = (event: globalThis.KeyboardEvent) => {
      if (event.target !== document.body) return
      closeWithEscape(event, () => {
        if (!isUpper(panel.parentElement as HTMLDialogElement)) return false
        panel.focus({ preventScroll: true })
        return true
      })
    }
    document.addEventListener('keydown', listen)
    return () => { document.removeEventListener('keydown', listen) }
  })

  return (
    <dialog
      {...props}
      aria-labelledby={titleId}
      className={cx(styles.root, className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Another dialog may be written in this one, and its keys pass through here.
        closeWithEscape(event, () => (event.target as Element).closest('dialog:modal') === event.currentTarget)
      }}
      // The panel fills the dialog, so what hits the dialog itself is outside.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        onClick?.(event)
        const releasedOutside = document.elementFromPoint(event.clientX, event.clientY) === event.currentTarget
        if (event.target === event.currentTarget && pressedOutside.current && releasedOutside) onOpenChange(false)
      }}
      // Other ways to ask, such as the back gesture of a phone. A file input sends a `cancel` of its own.
      onCancel={(event) => {
        if (event.target !== event.currentTarget || !event.cancelable) return
        event.preventDefault()
        onOpenChange(false)
      }}
      // The browser has closed it by itself. The app decides, so it is open again until the app agrees.
      onClose={(event) => {
        const native = event.currentTarget
        if (event.target !== native || native.open || !native.isConnected) return
        native.showModal()
        startFocus()
        onOpenChange(false)
      }}
    >
      {/* Takes the focus from a click on the words, so that keys still reach the dialog. */}
      <div className={styles.panel} tabIndex={-1}>
        <div ref={show} className={styles.header}>
          <h2 id={titleId} className={styles.title}>{title}</h2>
          <div className={styles.close}>
            <IconButton ref={close} label={closeLabel} onClick={() => { onOpenChange(false) }}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </IconButton>
          </div>
        </div>
        <div ref={content} className={styles.content}>{children}</div>
      </div>
    </dialog>
  )
}
