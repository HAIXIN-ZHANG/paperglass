'use client'

import { useClipboard } from '@ark-ui/react/clipboard'
import { IconButton, type IconButtonProps } from '../icon-button/icon-button.tsx'
import { Copy, Tick } from '../signs.tsx'

export interface CopyButtonProps extends Omit<IconButtonProps, 'value' | 'children' | 'onCopy'> {
  /** What it puts on the clipboard. */
  value: string
  /** What a screen reader says once it is there, such as "Copied". */
  copiedLabel: string
}

/** Puts a text on the clipboard, and shows a tick for a moment. */
export function CopyButton({ value, copiedLabel, onClick, ...props }: CopyButtonProps) {
  const clipboard = useClipboard({ value, timeout: 2000 })
  return (
    <>
      <IconButton
        {...props}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) clipboard.copy()
        }}
      >
        {clipboard.copied ? <Tick /> : <Copy />}
      </IconButton>
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>{clipboard.copied && copiedLabel}</span>
    </>
  )
}
