import { type ComponentProps, createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button, ButtonLink } from '../src/index.ts'
import { emulate, link, show } from './browser.ts'

test('it is a link: Enter follows it and Space does not', async () => {
  const follow = vi.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
  show(<ButtonLink href="/guide" onClick={follow}>Read the guide</ButtonLink>)
  await userEvent.tab()
  expect(document.activeElement).toBe(link('Read the guide'))
  await userEvent.keyboard(' ')
  expect(follow).not.toHaveBeenCalled()
  await userEvent.keyboard('{Enter}')
  expect(follow).toHaveBeenCalledOnce()
})

test('it has the look of a button', () => {
  show(<><Button variant="secondary" size="lg">One</Button><ButtonLink href="/" variant="secondary" size="lg">Two</ButtonLink></>)
  expect(link('Two').className).toBe(document.querySelector('button')?.className)
  expect(getComputedStyle(link('Two')).textDecorationLine).toBe('none')
})

test('it takes a ref, native props and a class', () => {
  const ref = createRef<HTMLAnchorElement>()
  show(<ButtonLink ref={ref} href="/guide" hrefLang="en" className="mine">Guide</ButtonLink>)
  expect(ref.current).toBe(link('Guide'))
  expect(ref.current?.hreflang).toBe('en')
  expect(ref.current?.classList.contains('mine')).toBe(true)
})

test('it renders the link of a router and hands it its props', () => {
  const RouterLink = ({ to, ...props }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={`/app${to}`} />
  show(<ButtonLink as={RouterLink} to="/guide" variant="plain">Guide</ButtonLink>)
  expect(link('Guide').getAttribute('href')).toBe('/app/guide')
  expect(link('Guide').className).toContain('variant_plain')
  expect(link('Guide').hasAttribute('as')).toBe(false)

  // @ts-expect-error A link has somewhere to go.
  void <ButtonLink>Nowhere</ButtonLink>
  // @ts-expect-error A link is never disabled.
  void <ButtonLink href="/" disabled>Off</ButtonLink>
  // @ts-expect-error This component takes "to", not "href".
  void <ButtonLink as={RouterLink} href="/guide">Guide</ButtonLink>
})

test('it keeps an edge when the system replaces the colours', async () => {
  await emulate({ 'forced-colors': 'active' })
  show(<ButtonLink href="/" variant="plain">Back</ButtonLink>)
  expect(getComputedStyle(link('Back')).borderTopStyle).toBe('solid')
})
