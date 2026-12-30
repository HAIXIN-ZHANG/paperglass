import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

// Playwright hides scroll bars, and a dialog must not move the page when it takes them away.
const launchOptions = { ignoreDefaultArgs: ['--hide-scrollbars'] }

const chromium = () => ({ enabled: true, headless: true, screenshotFailures: false, provider: playwright({ launchOptions }), instances: [{ browser: 'chromium' as const }] })

// Found only while the tests run, these would make Vite load them again halfway.
const optimizeDeps = { include: ['react-dom', 'react-dom/server'] }

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'tokens', root: 'packages/ui', include: ['tests/tokens.test.ts', 'tests/package.test.ts', 'tests/release.test.ts'] } },
      {
        optimizeDeps,
        test: { name: 'browser', root: 'packages/ui', include: ['tests/*.browser.test.{ts,tsx}'], browser: chromium() },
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
