import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Accordion, AccordionItem, Avatar, Breadcrumbs, CopyButton, Drawer, Notice, Pagination, Progress, Steps, TextLink } from '../src/index.ts'
import { button, link, show } from './browser.ts'

test('an accordion opens a title, and items with one name close each other', async () => {
  show(<Accordion>{['Sizes', 'Care'].map((title) => <AccordionItem key={title} title={title} name="cup">{title} in detail</AccordionItem>)}</Accordion>)
  const open = () => [...document.querySelectorAll('details')].map((item) => item.open)
  await userEvent.click(page.getByText('Sizes', { exact: true }))
  expect(open()).toEqual([true, false])
  await userEvent.click(page.getByText('Care', { exact: true }))
  await expect.poll(open).toEqual([false, true])
})

test('a person is named once: by the picture, or by the words beside it', async () => {
  show(<><Avatar name="Mia Chen" letters="MC" /><Avatar name="" letters="LK" data-beside /></>)
  expect(page.getByRole('img', { name: 'Mia Chen' }).element().textContent).toBe('MC')
  expect(document.querySelector('[data-beside]')?.getAttribute('aria-hidden')).toBe('true')
  const picture = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>')
  show(<Avatar name="Mia Chen" letters="MC" src={picture} />)
  await expect.poll(() => page.getByText('MC').query()?.checkVisibility() ?? false).toBe(false)
})

test('breadcrumbs and steps say where one is', () => {
  show(<><Breadcrumbs label="You are here"><TextLink href="#orders">Orders</TextLink><span aria-current="page">Order 1042</span></Breadcrumbs><Steps label="Checkout" steps={['Cart', 'Address', 'Pay']} current={1} doneLabel="Done" /></>)
  expect(page.getByRole('navigation', { name: 'You are here' }).element().querySelectorAll('li')).toHaveLength(2)
  const steps = [...page.getByRole('list', { name: 'Checkout' }).element().children]
  expect(steps.map((step) => step.getAttribute('aria-current'))).toEqual([null, 'step', null])
  expect(page.getByRole('img', { name: 'Done' }).elements()).toHaveLength(1)
})

test('pages are buttons, or links that a person can open elsewhere', async () => {
  const changed = vi.fn()
  const labels = { root: 'Pages', previous: 'Previous', next: 'Next', page: (page: number) => `Page ${page}` }
  show(<Pagination pages={9} defaultPage={4} labels={labels} onPageChange={changed} />)
  expect(button('Page 4').getAttribute('aria-current')).toBe('page')
  await userEvent.click(button('Next'))
  expect(changed.mock.calls).toEqual([[5]])
  await expect.poll(() => button('Page 5').getAttribute('aria-current')).toBe('page')
  show(<Pagination key="links" pages={3} page={1} labels={labels} hrefOf={(page) => `#page-${page}`} />)
  expect(link('Page 2').getAttribute('href')).toBe('#page-2')
})

test('progress has a name, and says how far it is in words', () => {
  show(<Progress label="Uploading" value={3} max={8} valueText="3 of 8" />)
  const bar = page.getByRole('progressbar', { name: 'Uploading' }).element() as HTMLProgressElement
  expect([bar.position, document.getElementById(bar.getAttribute('aria-describedby') ?? '')?.textContent]).toEqual([3 / 8, '3 of 8'])
})

test('what is copied is what was given, and it is said', async () => {
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  show(<CopyButton label="Copy the link" copiedLabel="Copied" value="https://example.com" />)
  await userEvent.click(button('Copy the link'))
  expect(write).toHaveBeenCalledWith('https://example.com')
  await expect.poll(() => page.getByRole('status').element().textContent).toBe('Copied')
  write.mockRestore()
})

test('a drawer stands at its side, as high as the page, and closes like a dialog', async () => {
  const App = ({ side }: { side: 'start' | 'end' | 'bottom' }) => {
    const [open, setOpen] = useState(true)
    return <Drawer open={open} onOpenChange={setOpen} side={side} title="Filters" closeLabel="Close">Words</Drawer>
  }
  const box = () => (document.querySelector('dialog') as HTMLDialogElement).getBoundingClientRect()
  const [width, height] = [document.documentElement.clientWidth, window.innerHeight]
  show(<App key="end" side="end" />)
  await expect.poll(() => { const { right, top, bottom } = box(); return [right, top, bottom] }).toEqual([width, 0, height])
  show(<App key="start" side="start" />)
  await expect.poll(() => { const { left, top, bottom } = box(); return [left, top, bottom] }).toEqual([0, 0, height])
  show(<App key="bottom" side="bottom" />)
  await expect.poll(() => { const { left, right, bottom } = box(); return [left, right, bottom] }).toEqual([0, width, height])
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => document.querySelector('dialog')).toBe(null)
})

test('a server writes what only shows something, and it needs no code in the browser', () => {
  const html = renderToString(<><Notice tone="warning" title="Late" role="status">One day more.</Notice><Progress label="Uploading" /><Accordion><AccordionItem title="Care">By hand.</AccordionItem></Accordion></>)
  for (const part of ['role="status"', '<progress', '<details', '<summary']) expect(html).toContain(part)
})
