import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { IconButton } from '../src/index.ts'
import { button, emulate, show } from './browser.ts'

const icon = <svg viewBox="0 0 20 20" />

test('it has a name, and Enter and Space press it', async () => {
  const press = vi.fn()
  show(<IconButton label="Close" onClick={press}>{icon}</IconButton>)
  await userEvent.tab()
  expect(document.activeElement).toBe(button('Close'))
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  expect(press).toHaveBeenCalledTimes(2)

  // @ts-expect-error Without a label a screen reader has nothing to say.
  void <IconButton>{icon}</IconButton>
  // @ts-expect-error There is one way to name it.
  void <IconButton label="Close" aria-label="Shut">{icon}</IconButton>
})

test('it does not send a form, and it cannot be pressed when disabled', async () => {
  const send = vi.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
  const press = vi.fn()
  show(
    <form onSubmit={send}>
      <IconButton label="Search">{icon}</IconButton>
      <IconButton label="Close" disabled onClick={press}>{icon}</IconButton>
    </form>,
  )
  await userEvent.click(button('Search'))
  await userEvent.click(button('Close'), { force: true })
  expect(send).not.toHaveBeenCalled()
  expect(press).not.toHaveBeenCalled()
})

test('it is a square of 36 px for a mouse, with an icon of 20 px', () => {
  const ref = createRef<HTMLButtonElement>()
  show(<div style={{ display: 'flex', width: 20 }}><IconButton ref={ref} label="Close" className="mine">{icon}</IconButton></div>)
  const size = (element?: Element | null) => [element?.getBoundingClientRect().width, element?.getBoundingClientRect().height]
  expect(ref.current?.classList.contains('mine')).toBe(true)
  expect(size(ref.current)).toEqual([36, 36])
  expect(size(ref.current?.firstElementChild)).toEqual([20, 20])
})

test('it keeps an edge when the system replaces the colours', async () => {
  await emulate({ forcedColors: 'active' })
  show(<><IconButton label="Close">{icon}</IconButton><IconButton label="Search" disabled>{icon}</IconButton></>)
  expect(getComputedStyle(button('Close')).borderTopStyle).toBe('solid')
  expect(getComputedStyle(button('Search')).color).not.toBe(getComputedStyle(button('Close')).color)
})

test('one that stays on looks it, also when the system replaces the colours', async () => {
  show(<><IconButton label="Pin" aria-pressed>{icon}</IconButton><IconButton label="Mute" aria-pressed={false}>{icon}</IconButton></>)
  const ground = (name: string) => getComputedStyle(button(name)).backgroundColor
  expect(ground('Pin')).not.toBe(ground('Mute'))
  await emulate({ forcedColors: 'active' })
  expect(ground('Pin')).not.toBe(ground('Mute'))
})
