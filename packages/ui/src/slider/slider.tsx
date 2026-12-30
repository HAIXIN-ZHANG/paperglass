'use client'

import { useCallback, useLayoutEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { slider } from '../../styled-system/recipes/slider.js'
import { prefix } from '../prefix.ts'

const name = `--${prefix}-slider-part`
const draw = (input: HTMLInputElement) => {
  const min = Number(input.min || 0)
  const max = Number(input.max || 100)
  input.style.setProperty(name, String(max > min ? (input.valueAsNumber - min) / (max - min) : 0))
}
// A server has no layout to wait for, and React would say so.
const useDrawn = typeof window === 'undefined' ? () => undefined : useLayoutEffect

export interface SliderProps extends Omit<ComponentProps<'input'>, 'type' | 'ref'> {
  /** The value in words for a screen reader, such as "4 kilometres". */
  'aria-valuetext'?: string
}

/** A value between `min` and `max`, for when about right is enough. Put it in a `Field`, and show the value in words near it. */
export function Slider({ className, style, onInput, ...props }: SliderProps) {
  const input = useRef<HTMLInputElement | null>(null)
  // The app may have moved it.
  useDrawn(() => { if (input.current) draw(input.current) })
  const place = useCallback((element: HTMLInputElement | null) => {
    input.current = element
    const form = element?.form
    // The form goes back to its first answers after this event.
    const reset = () => { requestAnimationFrame(() => { if (input.current) draw(input.current) }) }
    form?.addEventListener('reset', reset)
    return () => { form?.removeEventListener('reset', reset); input.current = null }
  }, [])
  const first = Number(props.value ?? props.defaultValue ?? NaN)
  const min = Number(props.min ?? 0)
  const max = Number(props.max ?? 100)
  const part = Number.isNaN(first) || max <= min ? 0.5 : (first - min) / (max - min)
  return (
    <input
      {...props}
      ref={place}
      type="range"
      style={{ [name]: part, ...style } as CSSProperties}
      onInput={(event) => { draw(event.currentTarget); onInput?.(event) }}
      className={cx(slider(), className)}
    />
  )
}
