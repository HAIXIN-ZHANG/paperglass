# Paperglass

Quiet, compact React components for content sites, admin tools and forms. Content is the paper, controls are the glass laid over it.

**Status:** early. It is on npm from version 0.1.0. Until 1.0 a new minor version may change how something works, and the [changelog](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/packages/ui/CHANGELOG.md) says what to do.

**[See it in Storybook](https://haixin-zhang.github.io/paperglass/)**

## Components

- `Button` does something on the page.
- `ButtonLink` goes to another page, with the look of a button.
- `TextLink` is a second way to go, beside a button or under a list.
- `IconButton` is an action with an icon that everyone knows. It asks for a name, which a screen reader says, and it can stay on.
- `Checkbox` chooses one thing, or several from a list.
- `TextField` takes one line of text, and `TextArea` more than one.
- `Select` chooses one from a list that opens.
- `Field` gives a control its name, a hint and an error.
- `Dialog` holds something to settle before going on. `DialogActions` places its buttons.

They are native elements with their native props and `ref`. All of them render on a server. Only `Dialog`, and a `Checkbox` with `indeterminate`, need code in the browser.

## Use it

```bash
npm install paperglass
```

Needs React 19. It works without Panda CSS and with it.

### With plain CSS

```tsx
import 'paperglass/styles.css'
import { Button } from 'paperglass'

<Button onClick={save}>Save</Button>
```

All styles are in one cascade layer, `paperglass`, so the styles of your app win. If your app has layers too, say where this one goes. With Tailwind CSS, for example:

```css
@layer theme, base, paperglass, components, utilities;
```

A reset that is **not** in a layer wins too, and a rule such as `* { padding: 0 }` then takes the padding out of the buttons. Put it in a layer that comes first:

```css
@layer reset, paperglass;
@layer reset { * { margin: 0; padding: 0; } }
```

### With Panda CSS 2

```ts
// panda.config.ts
export default defineConfig({
  designSystem: 'paperglass',
  include: ['./src/**/*.{ts,tsx}'],
})
```

Leave `prefix` out: the app takes it from the library. With another prefix the components have no style, and Panda only warns.

## Themes

Set these attributes on `<html>`:

| Attribute | Values |
| --- | --- |
| `data-theme` | `dark`. Light is the default. |
| `data-accent` | `blue`. Graphite is the default. |
| `data-corners` | `small`, `large` |

The library styles its components and not your page. Give the page its ground and its words, and tell the browser about the dark, or its scroll bars stay light:

```css
body { background: var(--pg-colors-bg-canvas); color: var(--pg-colors-fg-default); }
[data-theme='dark'] { color-scheme: dark; }
```

To follow the system, set the attribute before the page is drawn, with a script in the `<head>`:

```html
<script>
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const follow = () => { document.documentElement.dataset.theme = dark.matches ? 'dark' : 'light' }
  follow()
  dark.addEventListener('change', follow)
</script>
```

Any other accent takes one role and two values. Links, the focus ring and chosen rows follow it.

```css
:root { --pg-colors-accent-default: #0a785a; }
[data-theme='dark'] { --pg-colors-accent-default: #78dcbe; }
```

With Panda, set `semanticTokens.colors.accent.default` to `{ base, _dark }` instead.

- To change the accent on **a part** of a page, set `accent-default`, `fg-link`, `focus-ring` and `state-current` together. A CSS variable keeps the colour of the place where it was declared.
- A light part inside a dark page is not supported yet.
- Sizes follow the device: 40 px for a mouse, 44 px for a finger.

The roles such as `fg.muted` are public. Raw colours such as `neutral.650` are not, and may change in any release.

## Work on it

[CONTRIBUTING.md](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/CONTRIBUTING.md) says how to run it, change it and release it.

## Licence

[MIT](https://github.com/HAIXIN-ZHANG/paperglass/blob/main/LICENSE)
