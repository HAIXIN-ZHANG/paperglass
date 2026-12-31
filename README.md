# Paperglass

[![npm](https://img.shields.io/npm/v/paperglass)](https://www.npmjs.com/package/paperglass)
[![CI](https://github.com/HAIXIN-ZHANG/paperglass/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/HAIXIN-ZHANG/paperglass/actions/workflows/ci.yml)
[![MIT licence](https://img.shields.io/npm/l/paperglass)](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/LICENSE)

Quiet, compact React components for content sites, admin tools and forms. Content is the paper; controls are the glass laid over it.

**[Documentation and live examples](https://haixin-zhang.github.io/paperglass/)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/HAIXIN-ZHANG/paperglass/main/docs/images/order-page-dark.png">
  <img alt="An order page built with Paperglass, with tabs, cards, badges, a menu and a form" src="https://raw.githubusercontent.com/HAIXIN-ZHANG/paperglass/main/docs/images/order-page-light.png">
</picture>

- **Native first.** Components are built on native HTML elements and accept their props and `ref`. Where HTML has no suitable element, such as a menu or a combobox, [Ark UI](https://ark-ui.com) provides the behaviour.
- **Accessible.** Keyboard support, visible focus, 44 px touch targets, reduced motion and forced colours are part of each component, and every example is checked with axe.
- **Themeable.** Light and dark, two accents and three corner styles, all built on CSS variables.
- **Works with your CSS.** Import one stylesheet, or use the design tokens and recipes with Panda CSS.
- **Ready for any language.** Components contain no fixed text, including labels for screen readers.
- **Server rendering.** Every component renders on the server.

## Installation

```bash
npm install paperglass
```

Paperglass requires React 19.

## Usage

Import the stylesheet once, then use the components:

```tsx
import 'paperglass/styles.css'
import { Button, Field, TextField } from 'paperglass'

export function Subscribe() {
  return (
    <form action="/subscribe" method="post">
      <Field label="Email">
        <TextField name="email" type="email" required />
      </Field>
      <Button type="submit">Subscribe</Button>
    </form>
  )
}
```

### Cascade layers

All styles are in the cascade layer `paperglass`, so your own unlayered styles take precedence. If your project uses layers, declare their order. With Tailwind CSS:

```css
@layer theme, base, paperglass, components, utilities;
```

Put a global CSS reset in an earlier layer. An unlayered rule such as `* { padding: 0 }` would override the components.

```css
@layer reset, paperglass;

@layer reset {
  * { margin: 0; padding: 0; }
}
```

### Panda CSS

With Panda CSS 2, use Paperglass as the design system instead of importing the stylesheet:

```ts
// panda.config.ts
import { defineConfig } from '@pandacss/dev'

export default defineConfig({
  designSystem: 'paperglass',
  include: ['./src/**/*.{ts,tsx}'],
})
```

Do not set `prefix`. Panda takes it from the design system, and a different value leaves the components unstyled.

## Theming

Set the theme with attributes on `<html>`:

| Attribute | Values | Default |
| --- | --- | --- |
| `data-theme` | `dark` | Light |
| `data-accent` | `blue` | Graphite |
| `data-corners` | `small`, `large` | Medium |

To use your own accent, set one variable for each theme:

```css
:root { --pg-colors-accent-default: #0a785a; }
[data-theme='dark'] { --pg-colors-accent-default: #78dcbe; }
```

The [theming guide](https://haixin-zhang.github.io/paperglass/?path=/docs/foundations-theming--docs) covers page colours, the system theme and accents for part of a page.

## Components

| Group | Components |
| --- | --- |
| Actions | `Button`, `ButtonLink`, `IconButton`, `TextLink`, `CopyButton` |
| Fields | `Field`, `TextField`, `TextArea`, `PasswordField`, `NumberField`, `CodeField`, `Select`, `Combobox`, `DatePicker`, `TagsField`, `FileUpload`, `Checkbox`, `RadioGroup`, `Switch`, `SegmentedControl`, `Slider` |
| Overlays | `Dialog`, `Drawer`, `Menu`, `Popover`, `Tooltip` |
| Navigation | `Tabs`, `Breadcrumbs`, `Pagination`, `Steps` |
| Content | `Card`, `Accordion`, `Avatar`, `Badge` |
| Feedback | `Notice`, `Toaster`, `Progress`, `Skeleton` |

Paperglass does not include icons and works with any icon set.

## Browser support

Current versions of Chrome, Edge, Safari and Firefox. Automated tests run in Chromium and WebKit.

## Versioning

Paperglass follows semantic versioning. Before 1.0, a minor version may contain breaking changes; the [changelog](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/packages/ui/CHANGELOG.md) describes each one and how to update.

## Contributing

See the [contributing guide](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/CONTRIBUTING.md). To report a vulnerability, follow the [security policy](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/SECURITY.md).

## Licence

[MIT](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/LICENSE)
