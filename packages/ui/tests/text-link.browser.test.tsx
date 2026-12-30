import { type ComponentProps, createRef, type ElementType } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { TextLink } from '../src/index.ts'
import { link, show, tabToLink } from './browser.ts'

test('Enter follows it, and the ring stands 4 px outside the words', async () => {
  const follow = vi.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
  show(<TextLink href="/updates" onClick={follow}>See all updates</TextLink>)
  await tabToLink(link('See all updates'))
  expect(document.activeElement).toBe(link('See all updates'))
  const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(link('See all updates'))
  expect([outlineStyle, outlineWidth, outlineOffset]).toEqual(['solid', '2px', '2px'])
  await userEvent.keyboard('{Enter}')
  expect(follow).toHaveBeenCalledOnce()
})

test('it is underlined under a mouse only', async () => {
  show(<TextLink href="/updates">See all updates</TextLink>)
  const underline = () => getComputedStyle(link('See all updates')).textDecorationLine
  expect(underline()).toBe('none')
  await userEvent.hover(link('See all updates'))
  expect(underline()).toBe('underline')
  await userEvent.unhover(link('See all updates'))
  expect(underline()).toBe('none')
})

test('the words line up with the text around them, and the area is higher than they are', () => {
  show(<><p style={{ margin: 0 }}>Text</p><TextLink href="/updates">See all updates</TextLink></>)
  const words = document.createRange()
  words.selectNodeContents(link('See all updates'))
  expect(words.getBoundingClientRect().left).toBe(document.querySelector('p')?.getBoundingClientRect().left)
  expect(link('See all updates').getBoundingClientRect().height).toBe(32)
})

test('it takes a ref, a class, and the link of a router', () => {
  const RouterLink = ({ to, ...props }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={`/app${to}`} />
  const ref = createRef<HTMLAnchorElement>()
  show(<TextLink as={RouterLink} ref={ref} to="/updates" className="mine">Updates</TextLink>)
  expect(ref.current).toBe(link('Updates'))
  expect(ref.current?.getAttribute('href')).toBe('/app/updates')
  expect(ref.current?.classList.contains('mine')).toBe(true)

  // @ts-expect-error A link has somewhere to go.
  void <TextLink>Nowhere</TextLink>
  // @ts-expect-error Without "as" it would be a plain link that goes nowhere.
  void <TextLink<typeof RouterLink> to="/updates">Updates</TextLink>
  // @ts-expect-error The component says what it needs.
  void <TextLink as={RouterLink}>Updates</TextLink>
  // @ts-expect-error The element is a link.
  void <TextLink as={RouterLink} to="/updates" ref={createRef<HTMLButtonElement>()}>Updates</TextLink>
  void <TextLink<typeof RouterLink> as={RouterLink} to="/updates">Updates</TextLink>
})

test('a component around it asks for the props of a link', () => {
  const RouterLink = ({ to, ...props }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) => <a {...props} href={`/app${to}`} />
  const AppLink = (props: ComponentProps<typeof TextLink>) => <TextLink {...props} />
  const AppRouterLink = (props: Omit<ComponentProps<typeof TextLink<typeof RouterLink>>, 'as'>) => <TextLink as={RouterLink} {...props} />
  const ref = createRef<HTMLAnchorElement>()
  show(<><AppLink ref={ref} href="/guide">Guide</AppLink><AppRouterLink to="/news">News</AppRouterLink></>)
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
  void <TextLink<ElementType> to="/guide">Guide</TextLink>
  void <TextLink<ElementType> as={RouterLink} to="/guide">Guide</TextLink>
  void <TextLink<'a'> href="/guide">Guide</TextLink>
  void <TextLink href="/guide" onClick={(event) => event.currentTarget.href}>Guide</TextLink>
  void <TextLink as={RouterLink} to="/guide" onClick={(event) => event.currentTarget.href}>Guide</TextLink>
})
