import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const chromium = () => ({ enabled: true, headless: true, screenshotFailures: false, provider: playwright(), instances: [{ browser: 'chromium' as const }] })

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'tokens', root: 'packages/ui', include: ['tests/tokens.test.ts'] } },
      { test: { name: 'browser', root: 'packages/ui', include: ['tests/*.browser.test.{ts,tsx}'], browser: chromium() } },
      {
        // Every story is opened, and axe looks at it.
        plugins: [storybookTest({ configDir: 'apps/storybook/.storybook' })],
        // Found only while the tests run, it would make Vite load them again halfway.
        optimizeDeps: { include: ['react-dom'] },
        test: { name: 'stories', browser: chromium() },
      },
    ],
  },
})
