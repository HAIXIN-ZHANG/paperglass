import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/react-vite'
import { mergeConfig } from 'vite'

const source = fileURLToPath(new URL('../../../packages/ui/src/index.ts', import.meta.url))

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  storySorts: [{ order: ['Foundations', ['Principles', 'Tokens'], 'Examples', 'Actions', 'Fields', 'Overlays', 'Navigation', 'Content', 'Feedback'] }],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  features: { sidebarOnboardingChecklist: false },
  core: { disableTelemetry: true },
  // The props table is read from the TypeScript source. The styles are still the built ones.
  viteFinal: (vite) => mergeConfig(vite, { resolve: { alias: [{ find: /^paperglass$/, replacement: source }] } }),
}

export default config
