import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'
import { commands } from './packages/ui/tests/commands.ts'

// Playwright hides scroll bars, and a dialog must not move the page when it takes them away.
const launchOptions = { ignoreDefaultArgs: ['--hide-scrollbars'] }

const settings = { enabled: true, headless: true, screenshotFailures: false, commands }
// New for each project: Vitest writes into them.
const chromium = () => ({ ...settings, provider: playwright({ launchOptions }), instances: [{ browser: 'chromium' as const }] })
// The engine of Safari.
const webkit = () => ({ ...settings, provider: playwright(), instances: [{ browser: 'webkit' as const }] })

const components = ['tests/*.browser.test.{ts,tsx}']

// Found only while the tests run, these would make Vite load them again halfway.
const ark = ['avatar', 'clipboard', 'combobox', 'date-picker', 'file-upload', 'locale', 'menu', 'pagination', 'popover', 'tabs', 'tags-input', 'toast', 'tooltip']
const optimizeDeps = { include: ['react-dom', 'react-dom/server', 'react-dom/client', ...ark.map((part) => `@ark-ui/react/${part}`)] }

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'tokens', root: 'packages/ui', include: ['tests/tokens.test.ts', 'tests/package.test.ts', 'tests/release.test.ts'] } },
      {
        optimizeDeps,
        test: { name: 'browser', root: 'packages/ui', include: components, browser: chromium() },
      },
      {
        optimizeDeps,
        test: { name: 'safari', root: 'packages/ui', include: components, browser: webkit() },
      },
      {
        // Every story is opened, and axe looks at it.
        plugins: [storybookTest({ configDir: 'apps/storybook/.storybook' })],
        optimizeDeps,
        test: { name: 'stories', browser: chromium() },
      },
    ],
  },
})
