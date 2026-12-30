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

export const commands = { media, mouse, wheel }

declare module 'vitest/browser' {
  interface BrowserCommands {
    media: (settings: Media) => Promise<void>
    mouse: (action: 'press' | 'move' | 'release', x: number, y: number) => Promise<void>
    wheel: (x: number, y: number, down: number) => Promise<void>
  }
}
