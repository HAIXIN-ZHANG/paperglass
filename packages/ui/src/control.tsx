import type { ComponentProps } from 'react'

/** What a `Field` hands to a control. A control of several parts gives it to the one that takes the focus. */
export type FromField = Pick<ComponentProps<'input'>, 'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'>

export const isInvalid = ({ 'aria-invalid': invalid }: FromField) => invalid !== undefined && invalid !== false && invalid !== 'false'

interface InnerInputProps extends ComponentProps<'input'> {
  /** Whether Escape has something to do in the control now. */
  usesEscape: (input: HTMLInputElement) => boolean
}

/** Ark takes every Escape for itself. When it has nothing to close, the key belongs to the dialog around the control. */
export function InnerInput({ usesEscape, onKeyDown, ...props }: InnerInputProps) {
  return <input {...props} onKeyDown={(event) => { if (event.key !== 'Escape' || usesEscape(event.currentTarget)) onKeyDown?.(event) }} />
}
