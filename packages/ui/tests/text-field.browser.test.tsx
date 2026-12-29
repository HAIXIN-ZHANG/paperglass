import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { TextField } from '../src/index.ts'
import { show } from './browser.ts'

const field = (name: string) => page.getByRole('textbox', { name }).element() as HTMLInputElement

test('it is a native input: type, hints for the browser, ref and typing', async () => {
  const ref = createRef<HTMLInputElement>()
  const change = vi.fn()
  show(<TextField ref={ref} aria-label="Email" type="email" autoComplete="email" inputMode="email" name="mail" className="mine" onChange={change} />)
  await userEvent.tab()
  await userEvent.keyboard('jo')
  expect(ref.current).toBe(field('Email'))
  expect([ref.current?.type, ref.current?.autocomplete, ref.current?.inputMode, ref.current?.name]).toEqual(['email', 'email', 'email', 'mail'])
  expect(ref.current?.classList.contains('mine')).toBe(true)
  expect(ref.current?.value).toBe('jo')
  expect(change).toHaveBeenCalledTimes(2)

  // @ts-expect-error A checkbox is another component.
  void <TextField type="checkbox" />
})

test('a read-only field takes the focus and keeps its text, and a disabled one is passed over', async () => {
  show(<><TextField disabled aria-label="Off" /><TextField readOnly aria-label="Fixed" defaultValue="jo" /></>)
  await userEvent.tab()
  expect(document.activeElement).toBe(field('Fixed'))
  await userEvent.keyboard('x')
  expect(field('Fixed').value).toBe('jo')
})

test('the focus lies over the edge, so the text does not move, and an invalid field stays red', async () => {
  show(<><TextField aria-label="Email" /><TextField aria-label="Wrong" aria-invalid /></>)
  const look = (name: string) => {
    const { borderWidth, paddingLeft, outlineStyle, outlineWidth, outlineOffset, outlineColor, borderColor } = getComputedStyle(field(name))
    return { text: [borderWidth, paddingLeft], ring: [outlineStyle, outlineWidth, outlineOffset], same: outlineColor === borderColor }
  }
  const before = look('Email').text
  await userEvent.tab()
  expect(look('Email')).toEqual({ text: before, ring: ['solid', '2px', '-2px'], same: false })
  await userEvent.tab()
  expect(look('Wrong')).toEqual({ text: before, ring: ['solid', '2px', '-2px'], same: true })
})

test('it is 40 px high for a mouse, its text is 16 px, and it is as wide as its place', () => {
  show(<div style={{ width: 300 }}><TextField aria-label="Email" /></div>)
  const { width, height } = field('Email').getBoundingClientRect()
  expect([width, height, getComputedStyle(field('Email')).fontSize]).toEqual([300, 40, '16px'])
})
