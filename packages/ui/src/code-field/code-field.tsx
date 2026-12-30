import type { ComponentProps, CSSProperties } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { codeField } from '../../styled-system/recipes/code-field.js'
import { prefix } from '../prefix.ts'

export interface CodeFieldProps extends Omit<ComponentProps<'input'>, 'type' | 'maxLength' | 'minLength'> {
  /**
   * How many letters it has.
   * @default 6
   */
  length?: number
}

/**
 * A code from an email or a message. It is one field and not six, so it can be pasted, corrected and read aloud,
 * and a phone offers the code by itself. Put it in a `Field`. For a code with letters, set `inputMode="text"`.
 */
export function CodeField({ length = 6, className, style, ...props }: CodeFieldProps) {
  return (
    <input
      inputMode="numeric"
      autoComplete="one-time-code"
      autoCapitalize="none"
      spellCheck={false}
      {...props}
      type="text"
      minLength={length}
      maxLength={length}
      style={{ [`--${prefix}-code-length`]: length, ...style } as CSSProperties}
      className={cx(codeField(), className)}
    />
  )
}
