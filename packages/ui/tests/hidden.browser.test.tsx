import type { ReactNode } from 'react'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button, ButtonLink, Checkbox, DialogActions, Field, IconButton, Select, TextArea, TextField, TextLink } from '../src/index.ts'
import { show, tabToLink } from './browser.ts'

const all: [name: string, render: (hidden: boolean) => ReactNode][] = [
  ['Button', (hidden) => <Button hidden={hidden}>Save</Button>],
  ['ButtonLink', (hidden) => <ButtonLink href="#new" hidden={hidden}>New</ButtonLink>],
  ['TextLink', (hidden) => <TextLink href="#all" hidden={hidden}>All</TextLink>],
  ['IconButton', (hidden) => <IconButton label="Search" hidden={hidden}><svg /></IconButton>],
  ['TextField', (hidden) => <TextField aria-label="Name" hidden={hidden} />],
  ['TextArea', (hidden) => <TextArea aria-label="Message" hidden={hidden} />],
  ['Select', (hidden) => <Select aria-label="Country" hidden={hidden}><option>Australia</option></Select>],
  ['Checkbox', (hidden) => <Checkbox hidden={hidden}>News</Checkbox>],
  ['Field', (hidden) => <Field label="Name" description="In full." error="Enter a name." hidden={hidden}><TextField /></Field>],
  ['DialogActions', (hidden) => <DialogActions hidden={hidden}><Button>Send</Button></DialogActions>],
]
const place = () => document.querySelector('#place') as HTMLElement
const takesRoom = () => [...place().querySelectorAll('*')].some((element) => element.getClientRects().length > 0)

test.each(all)('%s with `hidden` shows nothing, takes no room and gets no focus', async (_, render) => {
  const page = (hidden: boolean) => <><button>Before</button><div id="place">{render(hidden)}</div><button>After</button></>
  const next = async () => {
    document.querySelector('button')?.focus()
    const link = place().querySelector('a')
    await (link && takesRoom() ? tabToLink(link) : userEvent.tab())
    return document.activeElement
  }
  show(page(true))
  expect([takesRoom(), place().offsetHeight]).toEqual([false, 0])
  expect((await next())?.textContent).toBe('After')
  show(page(false))
  expect(takesRoom()).toBe(true)
  expect(place().contains(await next())).toBe(true)
})

// React writes `hidden` as a plain switch, so an app sets this value on the element itself.
test('an element that the search of the browser may still find keeps its place', () => {
  show(<div id="place"><Field label="Name"><TextField /></Field></div>)
  place().firstElementChild?.setAttribute('hidden', 'until-found')
  expect(getComputedStyle(place().firstElementChild as Element).display).toBe('flex')
})
