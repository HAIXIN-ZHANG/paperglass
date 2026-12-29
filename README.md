# Paperglass

Quiet, compact React components for content sites, admin tools and forms. Content is the paper, controls are the glass laid over it.

**Status:** in development and not on npm yet.

**[See it in Storybook](https://haixin-zhang.github.io/paperglass/)**

## Components

- `Button` does something on the page.
- `ButtonLink` goes to another page, with the look of a button.
- `TextLink` is a second way to go, beside a button or under a list.
- `IconButton` is an action with an icon that everyone knows. It asks for a name, which a screen reader says.
- `Checkbox` chooses one thing, or several from a list.
- `TextField` takes one line of text.
- `Field` gives a control its name, a hint and an error.
- `Dialog` holds something to settle before going on. `DialogActions` places its buttons.

They are native elements with their native props and `ref`. All of them render on a server, and only `Dialog` needs code in the browser.

## Use it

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

Needs Node 24.11 or later.

```bash
npm install
npx playwright install --only-shell chromium
npm run storybook   # http://localhost:6106
npm run check       # build, lint, types and tests
```

| Folder | What it holds |
| --- | --- |
| `packages/ui` | The package: tokens, components and their tests |
| `apps/storybook` | The documentation. Every story is also a test, and axe checks it |
| `docs/decisions` | Why things are the way they are |

Storybook reads components from the source and styles from the build. After a change to a token or a recipe, run `npm run build`.

The prefix is set in `packages/ui/src/prefix.ts` only. Tests compare every token with the design (`packages/ui/tests/figma-variables.json`), compute the contrast in all four themes, and fail when the CSS asks for a token that does not exist.

## Licence

[MIT](LICENSE)
