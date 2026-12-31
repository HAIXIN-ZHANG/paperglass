import type { ComponentProps, CSSProperties } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { codeField } from '../../styled-system/recipes/code-field.js'
import { prefix } from '../prefix.ts'

export interface CodeFieldProps extends Omit<ComponentProps<'input'>, 'type' | 'maxLength' | 'minLength'> {
  /**
   * The number of characters.
   * @default 6
   */
  length?: number
}

/**
 * A field for a one-time code sent by email or text message. It is a single input, so a code can be pasted,
 * corrected and read aloud, and phones can offer it automatically. Use it inside a `Field`. For a code that
 * contains letters, set `inputMode="text"`.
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
