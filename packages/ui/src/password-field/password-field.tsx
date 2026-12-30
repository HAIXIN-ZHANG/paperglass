'use client'

import { useState } from 'react'
import { IconButton } from '../icon-button/icon-button.tsx'
import { Eye } from '../signs.tsx'
import { TextField, type TextFieldProps } from '../text-field/text-field.tsx'

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'action'> {
  /** The name of the eye for a screen reader, such as "Show the password". It stays the same while it is on. */
  showLabel: string
}

/** A password that a person can look at while they write it. Set `autoComplete` to `current-password` or `new-password`. */
export function PasswordField({ showLabel, ...props }: PasswordFieldProps) {
  const [shown, setShown] = useState(false)
  return (
    <TextField
      spellCheck={false}
      autoCapitalize="none"
      {...props}
      type={shown ? 'text' : 'password'}
      action={<IconButton label={showLabel} aria-pressed={shown} disabled={props.disabled} onClick={() => { setShown(!shown) }}><Eye /></IconButton>}
    />
  )
}
