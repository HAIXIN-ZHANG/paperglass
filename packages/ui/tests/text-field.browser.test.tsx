import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Field, IconButton, TextField } from '../src/index.ts'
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

/** The same input as before: its place on the page, the ref of the app, the focus and the caret. */
const same = (input: HTMLInputElement, ref: { current: HTMLInputElement | null }, start: number, end = start) => {
  expect([input.isConnected, ref.current === input, document.activeElement === input, input.selectionStart, input.selectionEnd]).toEqual([true, true, true, start, end])
}

test('a cross that comes with the first letter leaves the field alone, whoever holds the words', async () => {
  const ref = createRef<HTMLInputElement>()
  const Search = ({ held }: { held: boolean }) => {
    const [words, setWords] = useState('')
    return <Field label="Orders"><TextField ref={ref} {...(held && { value: words })} onChange={(event) => { setWords(event.target.value) }} action={words ? <IconButton label="Empty">×</IconButton> : undefined} /></Field>
  }
  for (const held of [false, true]) {
    show(<Search key={String(held)} held={held} />)
    const input = field('Orders')
    input.focus()
    await userEvent.keyboard('abc')
    expect(input.value).toBe('abc')
    same(input, ref, 3)
    expect(page.getByRole('button', { name: 'Empty' }).elements()).toHaveLength(1)
    // In the middle of the words as well.
    input.setSelectionRange(1, 1)
    await userEvent.keyboard('x')
    expect(input.value).toBe('axbc')
    same(input, ref, 2)
    input.select()
    await userEvent.keyboard('{Backspace}')
    expect([input.value, page.getByRole('button', { name: 'Empty' }).elements()]).toEqual(['', []])
    same(input, ref, 0)
    await userEvent.keyboard('d')
    expect(input.value).toBe('d')
    same(input, ref, 1)
  }
})

test('an icon can come and go while a part of the words is marked', async () => {
  const ref = createRef<HTMLInputElement>()
  const Example = ({ icon, action }: { icon: boolean; action: boolean }) => (
    <TextField ref={ref} aria-label="Orders" defaultValue="Mia" icon={icon && <svg />} action={action ? <IconButton label="Empty">×</IconButton> : null} />
  )
  show(<Example icon={false} action={false} />)
  const input = field('Orders')
  await userEvent.fill(input, 'Mia Chen')
  input.setSelectionRange(4, 8)
  const left = () => Number.parseFloat(getComputedStyle(input).paddingLeft)
  const before = left()
  for (const [icon, action] of [[true, false], [true, true], [false, true], [false, false]] as const) {
    show(<Example icon={icon} action={action} />)
    expect([input.value, left() > before]).toEqual(['Mia Chen', icon])
    same(input, ref, 4, 8)
  }
})

test('without an icon or an action there is only the input, as before', () => {
  show(<TextField aria-label="Email" className="mine" style={{ color: 'red' }} hidden />)
  const input = document.querySelector('input') as HTMLInputElement
  expect([input.parentElement?.parentElement === document.body, input.classList.contains('mine'), input.style.color, input.hidden]).toEqual([true, true, 'red', true])
  expect(renderToString(<TextField />)).toMatch(/^<input[^>]*>$/)
})
