import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Badge, Card, Field, IconButton, Radio, RadioGroup, Skeleton, Switch, TextField } from '../src/index.ts'
import { button, emulate, failure, show } from './browser.ts'

const radio = (name: string) => page.getByRole('radio', { name }).element() as HTMLInputElement
const flip = (name: string) => page.getByRole('switch', { name }).element() as HTMLInputElement
const said = (element: Element) => (element.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')

test('a switch has its words as its name, a description, and is sent with a form', async () => {
  const changed = vi.fn()
  show(<form><Switch name="mail" description="Once it is sent." onCheckedChange={changed}>Send tracking</Switch></form>)
  const form = document.querySelector('form') as HTMLFormElement
  expect(said(flip('Send tracking'))).toBe('Once it is sent.')
  expect(new FormData(form).has('mail')).toBe(false)
  await userEvent.click(page.getByText('Once it is sent.'))
  expect([changed.mock.calls, new FormData(form).get('mail')]).toEqual([[[true]], 'on'])
  flip('Send tracking').focus()
  await userEvent.keyboard(' ')
  expect(changed.mock.calls.at(-1)).toEqual([false])
  expect(flip('Send tracking').closest('label')?.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
})

test('one answer of a group: the arrow keys move it, a form sends it, and a reset goes back', async () => {
  const changed = vi.fn()
  show(
    <form>
      <RadioGroup label="Speed" name="speed" defaultValue="standard" onValueChange={changed}>
        <Radio value="standard" description="2 to 4 days">Standard</Radio><Radio value="express">Express</Radio><Radio value="drone" disabled>Drone</Radio>
      </RadioGroup>
    </form>,
  )
  const form = document.querySelector('form') as HTMLFormElement
  expect(page.getByRole('radiogroup', { name: 'Speed' }).element()).toBeTruthy()
  expect([radio('Standard').checked, said(radio('Standard')), radio('Drone').disabled]).toEqual([true, '2 to 4 days', true])
  radio('Standard').focus()
  await userEvent.keyboard('{ArrowDown}')
  expect([new FormData(form).get('speed'), changed.mock.calls]).toEqual(['express', [['express']]])
  form.reset()
  expect(radio('Standard').checked).toBe(true)
})

test('an app can hold the answer, two groups do not mix, and an error is said', async () => {
  const Held = () => {
    const [size, setSize] = useState('s')
    return <RadioGroup label="Size" value={size} onValueChange={setSize}><Radio value="s">Small</Radio><Radio value="l">Large</Radio></RadioGroup>
  }
  show(<><Held /><RadioGroup label="Colour" error="Choose one." required><Radio value="sand">Sand</Radio></RadioGroup></>)
  await userEvent.click(radio('Large'))
  await userEvent.click(radio('Sand'))
  expect([radio('Small').checked, radio('Large').checked, radio('Sand').checked]).toEqual([false, true, true])
  const group = page.getByRole('radiogroup', { name: 'Colour' }).element()
  expect([group.getAttribute('aria-invalid'), said(group)]).toEqual(['true', 'Choose one.'])
  expect(failure(<Radio value="a">Alone</Radio>)).toContain('RadioGroup')
})

test('a field with an icon keeps its name and its error, and lets a press through', async () => {
  const cleared = vi.fn()
  show(<Field label="Orders" error="Nothing found."><TextField icon={<svg />} action={<IconButton label="Empty" onClick={cleared}><svg /></IconButton>} defaultValue="Mia" /></Field>)
  const input = page.getByRole('textbox', { name: 'Orders' }).element() as HTMLInputElement
  expect([said(input), input.getAttribute('aria-invalid')]).toEqual(['Nothing found.', 'true'])
  const { left, top, right, height } = input.getBoundingClientRect()
  expect(document.elementFromPoint(left + 20, top + height / 2)).toBe(input)
  const end = button('Empty').getBoundingClientRect()
  expect([end.right <= right, end.top >= top, end.bottom <= top + height]).toEqual([true, true, true])
  await userEvent.click(button('Empty'))
  expect(cleared).toHaveBeenCalledOnce()
})

test('all of them render on a server without code of their own in the browser, and pass on what they are given', () => {
  const html = renderToString(
    <Card id="card" title="Order" titleAs="h3" action={<a href="#edit">Edit</a>}>
      <Badge tone="success" data-paid>Paid</Badge><Skeleton kind="circle" /><Switch defaultChecked>On</Switch>
      <RadioGroup label="Speed" defaultValue="a"><Radio value="a">A</Radio></RadioGroup>
    </Card>,
  )
  for (const part of ['id="card"', '<h3', 'data-paid', 'aria-hidden="true"', 'role="switch"', 'type="radio"']) expect(html).toContain(part)
})

test('in forced colours on differs from off, and off from what cannot be used', async () => {
  show(<><Switch>Off</Switch><Switch defaultChecked>On</Switch><Switch disabled>Gone</Switch></>)
  await emulate({ forcedColors: 'active' })
  const thumb = (name: string) => getComputedStyle(flip(name), '::before').backgroundColor
  expect(new Set([thumb('Off'), thumb('On'), thumb('Gone')]).size).toBe(3)
})

test.each([
  [true, true, true], [true, false, true], [true, undefined, true],
  [false, true, true], [false, false, false], [false, undefined, false],
  [undefined, true, true], [undefined, false, false], [undefined, undefined, false],
])('a group with disabled %s and an answer with disabled %s: off is %s', async (group, answer, off) => {
  const changed = vi.fn()
  show(
    <form>
      <RadioGroup label="Speed" name="speed" disabled={group} defaultValue="standard" onValueChange={changed}>
        <Radio value="standard" disabled={answer}>Standard</Radio><Radio value="express" disabled={answer}>Express</Radio>
      </RadioGroup>
    </form>,
  )
  const speed = () => new FormData(document.querySelector('form') as HTMLFormElement).get('speed')
  expect([radio('Standard').disabled, radio('Express').disabled, speed()]).toEqual([off, off, off ? null : 'standard'])
  await userEvent.click(page.getByText('Express'), { force: true })
  expect([radio('Express').checked, changed.mock.calls]).toEqual(off ? [false, []] : [true, [['express']]])
  radio('Standard').focus()
  await userEvent.keyboard('{ArrowDown}{ArrowUp} ')
  expect(changed.mock.calls.length > 1).toBe(!off)
})

test('a whole group can be switched off and on again, and keeps its answer', () => {
  const Example = ({ off }: { off: boolean }) => (
    <form><RadioGroup label="Speed" name="speed" disabled={off} value="express"><Radio value="standard" disabled>Standard</Radio><Radio value="express" disabled={false}>Express</Radio></RadioGroup></form>
  )
  const now = () => [radio('Standard').disabled, radio('Express').disabled, radio('Express').checked, new FormData(document.querySelector('form') as HTMLFormElement).get('speed')]
  show(<Example off={false} />)
  expect(now()).toEqual([true, false, true, 'express'])
  show(<Example off />)
  expect(now()).toEqual([true, true, true, null])
  show(<Example off={false} />)
  expect(now()).toEqual([true, false, true, 'express'])
})
