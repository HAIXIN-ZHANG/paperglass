'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

/**
 * The words of a box that can be mixed. Only a script can set that state, so this part needs the browser and
 * the box itself does not. It finds the box beside it, and the `ref` of the app stays untouched.
 */
export function MixedWords({ mixed, className, children }: { mixed: boolean; className: string; children: ReactNode }) {
  const words = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const box = words.current?.previousElementSibling as HTMLInputElement
    const set = () => { box.indeterminate = mixed }
    set()
    // A press ends the state in the browser. The app decides, as it does about `checked`.
    box.addEventListener('change', set)
    return () => {
      box.removeEventListener('change', set)
      box.indeterminate = false
    }
  }, [mixed])
  return <span ref={words} className={className}>{children}</span>
}
