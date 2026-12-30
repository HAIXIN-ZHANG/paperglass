import { createRef, useState } from 'react'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Checkbox } from '../src/index.ts'
import { emulate, show } from './browser.ts'

const box = (name: string) => page.getByRole('checkbox', { name }).element() as HTMLInputElement

test('Space and a click on the words change it, and it tells the new value', async () => {
  const change = vi.fn()
  const native = vi.fn()
  show(<Checkbox onCheckedChange={change} onChange={native}>Keep me signed in</Checkbox>)
  await userEvent.tab()
  expect(document.activeElement).toBe(box('Keep me signed in'))
  await userEvent.keyboard(' ')
  expect(box('Keep me signed in').checked).toBe(true)
  await userEvent.click(page.getByText('Keep me signed in'))
  expect(box('Keep me signed in').checked).toBe(false)
  expect(change.mock.calls).toEqual([[true], [false]])
  expect(native).toHaveBeenCalledTimes(2)
})

test('an app can hold the value, and can refuse a change', async () => {
  const Held = () => {
    const [done, setDone] = useState(false)
    return <><Checkbox checked={done} onCheckedChange={setDone}>Done</Checkbox><Checkbox checked onCheckedChange={() => undefined}>Fixed</Checkbox></>
  }
  show(<Held />)
  await userEvent.click(box('Done'))
  await userEvent.click(box('Fixed'))
  expect([box('Done').checked, box('Fixed').checked]).toEqual([true, true])
})

test('it is sent with a form, asks to be checked when required, and goes back on reset', async () => {
  const ref = createRef<HTMLInputElement>()
  show(
    <form>
      <Checkbox name="mail" value="news" defaultChecked>News</Checkbox>
      <Checkbox name="mail" value="tips">Tips</Checkbox>
      <Checkbox name="mail" value="off" defaultChecked disabled>Off</Checkbox>
      <Checkbox ref={ref} name="terms" required>Terms</Checkbox>
    </form>,
  )
  const form = document.querySelector('form') as HTMLFormElement
  expect(new FormData(form).getAll('mail')).toEqual(['news'])
  expect(form.checkValidity()).toBe(false)
  await userEvent.click(box('Terms'))
  expect(ref.current?.checked).toBe(true)
  expect(form.checkValidity()).toBe(true)
  form.reset()
  expect(ref.current?.checked).toBe(false)
})

test('the area is 44 px high, and the box stays on the first line of long words', () => {
  show(<div style={{ width: 160 }}><Checkbox>Short</Checkbox><Checkbox>Words that need more than one line here</Checkbox></div>)
  const middle = (name: string) => {
    const area = box(name).closest('label')?.getBoundingClientRect() as DOMRect
    const own = box(name).getBoundingClientRect()
    return { area: area.height, box: own.top + own.height / 2 - area.top }
  }
  expect(middle('Short')).toEqual({ area: 44, box: 22 })
  // 8 px above the first line, and then half of its 24 px.
  expect(middle('Words that need more than one line here').box).toBe(20)
  expect(middle('Words that need more than one line here').area).toBeGreaterThan(44)
})

test('className and style go to the label, and the rest to the box', () => {
  show(<Checkbox className="mine" style={{ marginTop: 3 }} id="own" aria-describedby="hint">News</Checkbox>)
  expect(box('News').id).toBe('own')
  expect(box('News').getAttribute('aria-describedby')).toBe('hint')
  expect(box('News').classList.contains('mine')).toBe(false)
  expect(getComputedStyle(document.querySelector('label.mine') as Element).marginTop).toBe('3px')
})

test('the system draws the box when it replaces the colours', async () => {
  show(<Checkbox defaultChecked>News</Checkbox>)
  expect(getComputedStyle(box('News')).appearance).toBe('none')
  await emulate({ forcedColors: 'active' })
  expect(getComputedStyle(box('News')).appearance).toBe('auto')
  expect(getComputedStyle(box('News'), '::before').display).toBe('none')
})

test('a mixed box draws a dash, and the app decides when it ends', async () => {
  const Folders = () => {
    const [chosen, setChosen] = useState(1)
    return <Checkbox checked={chosen === 2} indeterminate={chosen === 1} onCheckedChange={(all) => { setChosen(all ? 2 : 0) }}>All folders</Checkbox>
  }
  const ref = createRef<HTMLInputElement>()
  show(<><Folders /><Checkbox ref={ref} indeterminate>Fixed</Checkbox><Checkbox defaultChecked>Off</Checkbox></>)
  const drawn = (name: string) => getComputedStyle(box(name), '::before').clipPath
  expect([box('All folders').indeterminate, box('All folders').checked]).toEqual([true, false])
  expect(ref.current).toBe(box('Fixed'))
  expect(drawn('Fixed')).toBe(drawn('All folders'))
  expect(drawn('Fixed')).not.toBe(drawn('Off'))
  await userEvent.click(box('All folders'))
  expect([box('All folders').indeterminate, box('All folders').checked]).toEqual([false, true])
  await userEvent.click(box('Fixed'))
  expect(box('Fixed').indeterminate).toBe(true)
  show(<Checkbox>Fixed</Checkbox>)
  expect(box('Fixed').indeterminate).toBe(false)
})
