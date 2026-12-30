import { createRef, useState } from 'react'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Select } from '../src/index.ts'
import { emulate, show } from './browser.ts'

const select = (name: string) => page.getByRole('combobox', { name }).element() as HTMLSelectElement
const options = <><option value="">Choose one</option><option value="au">Australia</option><option value="nz">New Zealand</option></>

test('it is a native select: it is sent with a form, asks for a choice when required, and goes back on reset', async () => {
  const ref = createRef<HTMLSelectElement>()
  show(<form><Select ref={ref} aria-label="Country" name="country" required>{options}</Select></form>)
  const form = document.querySelector('form') as HTMLFormElement
  expect(ref.current).toBe(select('Country'))
  expect(form.checkValidity()).toBe(false)
  await userEvent.selectOptions(select('Country'), 'nz')
  expect(new FormData(form).get('country')).toBe('nz')
  form.reset()
  expect(select('Country').value).toBe('')

  // @ts-expect-error A list of several is something else.
  void <Select multiple>{options}</Select>
})

test('an app can hold the value', async () => {
  const Held = () => {
    const [country, setCountry] = useState('au')
    return <><Select aria-label="Country" value={country} onChange={(event) => { setCountry(event.currentTarget.value) }}>{options}</Select><p>{country}</p></>
  }
  show(<Held />)
  await userEvent.selectOptions(select('Country'), 'nz')
  expect(document.querySelector('p')?.textContent).toBe('nz')
})

test('className and style go around the select, and the sign lets a press through', () => {
  show(<Select aria-label="Country" className="mine" style={{ width: 200 }}>{options}</Select>)
  const { left, top, width, height } = select('Country').getBoundingClientRect()
  expect([width, height]).toEqual([200, 40])
  expect(select('Country').closest('.mine')?.getBoundingClientRect().height).toBe(40)
  expect(document.elementFromPoint(left + width - 22, top + height / 2)).toBe(select('Country'))
})

test('it is not taken for a read-only field, an invalid one is red, and a disabled one is paler', async () => {
  show(<><Select aria-label="Country">{options}</Select><Select aria-label="Wrong" aria-invalid>{options}</Select><Select aria-label="Off" disabled>{options}</Select><b style={{ color: 'var(--pg-colors-fg-danger)' }}>Red</b><i style={{ background: 'var(--pg-colors-bg-canvas)' }}>Page</i></>)
  const look = (name: string) => getComputedStyle(select(name))
  expect(look('Country').backgroundColor).toBe(getComputedStyle(document.querySelector('i') as Element).backgroundColor)
  expect(look('Wrong').borderTopColor).toBe(getComputedStyle(document.querySelector('b') as Element).color)
  expect(look('Off').color).not.toBe(look('Country').color)
  await emulate({ forcedColors: 'active' })
  expect(look('Off').color).not.toBe(look('Country').color)
})
