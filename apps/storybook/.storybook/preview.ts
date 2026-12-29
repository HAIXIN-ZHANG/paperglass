import type { Preview } from '@storybook/react-vite'
import 'paperglass/styles.css'
import './preview.css'
import { allowShownStates, showDevice, type Device } from './stylesheet.ts'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Light or dark',
      toolbar: { title: 'Theme', icon: 'contrast', dynamicTitle: true, items: [
        { value: 'light', title: 'Light' },
        { value: 'dark', title: 'Dark' },
      ] },
    },
    accent: {
      description: 'The accent colour',
      toolbar: { title: 'Accent', icon: 'paintbrush', dynamicTitle: true, items: [
        { value: 'graphite', title: 'Graphite' },
        { value: 'blue', title: 'Blue' },
      ] },
    },
    device: {
      description: 'Sizes for a mouse or a finger',
      toolbar: { title: 'Device', icon: 'pointerhand', dynamicTitle: true, items: [
        { value: 'auto', title: 'This device' },
        { value: 'mouse', title: 'Mouse' },
        { value: 'touch', title: 'Touch' },
      ] },
    },
  },
  initialGlobals: { theme: 'light', accent: 'graphite', device: 'auto' },
  decorators: [
    (Story, { globals }) => {
      const page = document.documentElement
      page.dataset.theme = String(globals.theme)
      page.dataset.accent = String(globals.accent)
      allowShownStates()
      showDevice(globals.device as Device)
      return Story()
    },
  ],
  parameters: {
    backgrounds: { disabled: true },
    a11y: { test: 'error' },
    controls: { expanded: true },
  },
}

export default preview
