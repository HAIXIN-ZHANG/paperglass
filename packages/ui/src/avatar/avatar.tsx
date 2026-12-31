'use client'

import { Avatar as Ark } from '@ark-ui/react/avatar'
import type { ComponentProps } from 'react'
import { cx } from '../../styled-system/css/cx.js'
import { avatar } from '../../styled-system/recipes/avatar.js'

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children' | 'role'> {
  /** The name of the person or team. Leave it empty when the name is shown beside it, so that a screen reader does not read it twice. */
  name: string
  /** One or two initials, shown while the picture loads or when there is none. */
  letters: string
  /** The URL of the picture. */
  src?: string
  /** @default 'md' */
  size?: 'sm' | 'md'
}

/** Represents a person or a team with a picture or initials. */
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
