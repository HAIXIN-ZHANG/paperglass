import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { dialogActions } from '../../styled-system/recipes/dialog-actions.js'

export type DialogActionsProps = ComponentProps<'div'>

/** The buttons at the end of a `Dialog`. Place the safe choice first. On a phone the buttons share the width. */
export function DialogActions({ className, ...props }: DialogActionsProps) {
  return <div {...props} className={cx(dialogActions(), className)} />
}
