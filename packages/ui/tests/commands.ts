/** What a test asks of the browser from outside the page. Playwright does it in the same way in every engine. */
import type { BrowserCommand } from 'vitest/node'
import type {} from '@vitest/browser-playwright'

export interface Media { reducedMotion?: 'reduce' | 'no-preference'; forcedColors?: 'active' }

/** Without a setting, the system is as it was. */
const media: BrowserCommand<[settings: Media]> = ({ page }, { reducedMotion = null, forcedColors = null }) =>
  page.emulateMedia({ reducedMotion, forcedColors })

/** The place counts from the corner of the window. */
const mouse: BrowserCommand<[action: 'press' | 'move' | 'release', x: number, y: number]> = async ({ page }, action, x, y) => {
  await page.mouse.move(x, y)
  if (action === 'press') await page.mouse.down()
  if (action === 'release') await page.mouse.up()
}

const wheel: BrowserCommand<[x: number, y: number, down: number]> = async ({ page }, x, y, down) => {
  await page.mouse.move(x, y)
  await page.mouse.wheel(0, down)
}

/** Writes as an input method for Chinese does: the letters are there first, under a line, and then the words. Chromium only. */
const compose: BrowserCommand<[letters: string[], words?: string]> = async ({ page }, letters, words) => {
  const session = await page.context().newCDPSession(page)
  for (const text of letters) await session.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length })
  if (words !== undefined) await session.send('Input.insertText', { text: words })
  await session.detach()
}

export const commands = { media, mouse, wheel, compose }

declare module 'vitest/browser' {
  interface BrowserCommands {
    media: (settings: Media) => Promise<void>
    mouse: (action: 'press' | 'move' | 'release', x: number, y: number) => Promise<void>
    compose: (letters: string[], words?: string) => Promise<void>
    wheel: (x: number, y: number, down: number) => Promise<void>
  }
}
