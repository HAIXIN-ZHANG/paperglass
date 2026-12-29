import { prefix } from './prefix.ts'

const name = `--${prefix}-overlay` as const

/**
 * The tint of a state, laid over whatever ground a control has. It is a registered colour, because
 * a browser can fade a colour but not a gradient, and only a gradient can lie over a ground.
 */
export const overlay = {
  name,
  image: `linear-gradient(var(${name}), var(${name}))`,
  property: { syntax: '<color>', inherits: false, initialValue: 'transparent' },
} as const
