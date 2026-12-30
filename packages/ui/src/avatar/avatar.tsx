'use client'

import { Avatar as Ark } from '@ark-ui/react/avatar'
import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { avatar } from '../../styled-system/recipes/avatar.js'

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children' | 'role'> {
  /** Who it is. Leave it empty when the name stands beside it, so a screen reader does not say it twice. */
  name: string
  /** A letter or two, in sight until the picture has come, and when there is none. */
  letters: string
  /** The address of the picture. */
  src?: string
  /** @default 'md' */
  size?: 'sm' | 'md'
}

/** A person or a team, as a picture or a letter or two. */
export function Avatar({ name, letters, src, size, className, ...props }: AvatarProps) {
  const styles = avatar({ size })
  const said = name === '' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name }
  return (
    <Ark.Root asChild>
      <span {...props} {...said} className={cx(styles.root, className)}>
        <Ark.Fallback className={styles.letters}>{letters}</Ark.Fallback>
        {src !== undefined && <Ark.Image src={src} alt="" className={styles.image} />}
      </span>
    </Ark.Root>
  )
}
