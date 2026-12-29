import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  // File by file, so a component that needs "use client" keeps it to itself.
  unbundle: true,
  dts: true,
  deps: { neverBundle: [/styled-system/] },
})
