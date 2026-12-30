import { type ComponentProps, createRef, type ElementType } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button, ButtonLink } from '../src/index.ts'
import { emulate, link, show, tabToLink } from './browser.ts'

test('it is a link: Enter follows it and Space does not', async () => {
  const follow = vi.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
  show(<ButtonLink href="/guide" onClick={follow}>Read the guide</ButtonLink>)
  await tabToLink(link('Read the guide'))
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
  // @ts-expect-error Without "as" it would be a plain link that goes nowhere.
  void <ButtonLink<typeof RouterLink> to="/guide">Guide</ButtonLink>
  // @ts-expect-error The component says what it needs.
  void <ButtonLink as={RouterLink}>Guide</ButtonLink>
  // @ts-expect-error The look has two sizes.
  void <ButtonLink as={RouterLink} to="/guide" size="xl">Guide</ButtonLink>
  // @ts-expect-error The element is a link.
  void <ButtonLink as={RouterLink} to="/guide" ref={createRef<HTMLButtonElement>()}>Guide</ButtonLink>
  // @ts-expect-error The element is a link.
  void <ButtonLink href="/guide" ref={createRef<HTMLButtonElement>()}>Guide</ButtonLink>
  void <ButtonLink<typeof RouterLink> as={RouterLink} to="/guide" size="lg" variant="secondary" ref={createRef<HTMLAnchorElement>()}>Guide</ButtonLink>
  void <ButtonLink as="a" href="/guide" size="lg">Guide</ButtonLink>
  void <ButtonLink as={RouterLink as ElementType} to="/guide">Guide</ButtonLink>
})

test('a link component with an "as" of its own goes into a component that gives it another name', () => {
  // As in Next.js, where "as" is the address that the browser shows.
  const NextLink = ({ href, as, ...props }: { href: string; as?: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={as ?? href} />
  const AppLink = ({ shownAs, ...props }: Omit<ComponentProps<typeof NextLink>, 'as'> & { shownAs?: string }) => <NextLink {...props} as={shownAs} />
  const ref = createRef<HTMLAnchorElement>()
  show(<ButtonLink as={AppLink} ref={ref} href="/photo?id=3" shownAs="/photo/3">Photo</ButtonLink>)
  expect(link('Photo').getAttribute('href')).toBe('/photo/3')
  expect(ref.current).toBe(link('Photo'))
})

test('a component around it asks for the props of a link', () => {
  const RouterLink = ({ to, ...props }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={`/app${to}`} />
  const AppLink = (props: ComponentProps<typeof ButtonLink>) => <ButtonLink {...props} />
  const AppRouterLink = (props: Omit<ComponentProps<typeof ButtonLink<typeof RouterLink>>, 'as'>) => <ButtonLink as={RouterLink} {...props} />
  const ref = createRef<HTMLAnchorElement>()
  show(<><AppLink ref={ref} href="/guide" variant="secondary" size="lg">Guide</AppLink><AppRouterLink to="/news">News</AppRouterLink></>)
  expect(ref.current).toBe(link('Guide'))
  expect(link('News').getAttribute('href')).toBe('/app/news')

  // @ts-expect-error A plain link takes "href", not "to".
  void <AppLink to="/guide">Guide</AppLink>
  // @ts-expect-error A link has somewhere to go.
  void <AppLink>Guide</AppLink>
  // @ts-expect-error The element is a link.
  void <AppLink href="/guide" ref={createRef<HTMLButtonElement>()}>Guide</AppLink>
  // @ts-expect-error The component says what it needs.
  void <AppRouterLink>News</AppRouterLink>
  // @ts-expect-error Any component may be meant, so "as" has to say which.
  void <ButtonLink<ElementType> to="/guide">Guide</ButtonLink>
  void <ButtonLink<ElementType> as={RouterLink} to="/guide">Guide</ButtonLink>
  void <ButtonLink<'a'> href="/guide">Guide</ButtonLink>
  void <ButtonLink href="/guide" onClick={(event) => event.currentTarget.href}>Guide</ButtonLink>
  void <ButtonLink as={RouterLink} to="/guide" onClick={(event) => event.currentTarget.href}>Guide</ButtonLink>
  // @ts-expect-error The look has two sizes.
  void <AppLink href="/guide" size="xl">Guide</AppLink>
  // @ts-expect-error The look has three variants.
  void <AppRouterLink to="/news" variant="danger">News</AppRouterLink>
})

test('it keeps an edge when the system replaces the colours', async () => {
  await emulate({ forcedColors: 'active' })
  show(<ButtonLink href="/" variant="plain">Back</ButtonLink>)
  expect(getComputedStyle(link('Back')).borderTopStyle).toBe('solid')
})
