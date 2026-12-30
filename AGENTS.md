# Working on Paperglass

For AI agents, and for people who want the short version. [CONTRIBUTING.md](CONTRIBUTING.md) has the commands, the changeset rules and the release.

Paperglass is a general React library. Nothing in it may know about one product: no names, content or special cases of an app that uses it.

## Before you change something

- Look for a component, a token or a shared state (`packages/ui/src/states.ts`) that already does it.
- The design comes first. `packages/ui/tests/figma-variables.json` is a copy of the values in the design file. A new look, state or value is drawn there before it is written here. If it is not, say so and stop.
- A change to the public API, a new dependency or a new kind of component needs a yes from the maintainer. Decisions that last go in `docs/decisions`.

## Rules for the code

**Layers.** Tokens → controls → composed parts → apps. A layer uses only the ones before it.

**Tokens.** Recipes use semantic tokens, never a raw colour. A plain number needs a reason in a comment. A token name is public: once released, it is not renamed or removed without a deprecation.

**Components**
- Use the native element where the browser has a good one. For menus, tabs, popovers and the like use React Aria Components, and do not write the keyboard and focus behaviour here. See [decision 1](docs/decisions/0001-native-elements-first.md).
- Pass on every native prop, `className`, `style` and `ref`. The styles of the app win.
- No English words inside a component. The app passes them, as with `closeLabel`.
- Add `'use client'` only to a file that needs the browser.
- Give a prop the name it has elsewhere in the library: `variant`, `size`, `onOpenChange`, `onCheckedChange`.

**Comments** say why, not what. Write plain English in short sentences.

**Deprecation.** Mark the old name with `@deprecated`, keep it for at least one minor version, and say in the changeset what to use instead.

## When a component is done

- The design and the code have the same variants and states, and every state that the native element knows is among them: mixed, read-only, invalid, filled in by the browser.
- It works with the keyboard alone, and a screen reader says its name, its state and its error.
- It holds in light and dark, in both accents, with larger text, with long words, with less motion and in forced colours.
- A finger has 44 px to hit, also when the control looks smaller.
- It was tried in Chromium and in Safari. The tests run in both engines, but forced colours, the stories and axe in Chromium only, and nothing runs on a phone. Say what you tried by hand.
- It renders on a server.
- Its Storybook page says when to use it, when not to, the keyboard and the known limits. A story shows every state.
- Tests cover what it does, not how it is built, and not pixels.
- `npm run check` and `npm run try` pass.

## Review guidelines

Whoever wrote a change does not review it. Use a new session or another tool, and read the whole change and the files around it.

**Look for, in this order**

1. **It breaks an app:** a changed or lost prop, token, class, export or default without a deprecation and a changeset.
2. **It fails somebody:** keyboard, focus, name, contrast, touch size, zoom, forced colours.
3. **It behaves wrongly:** a native state without a look, something that the types allow and the styles do not hold, a page with a CSS reset of its own, StrictMode, server rendering, controlled and uncontrolled use, form reset and submit, two of them on a page, one inside another, Shadow DOM, Safari, the keyboard of a phone.
4. **It leaves the system:** a raw value, a second way to do the same thing, a difference from the design, something only one product needs.
5. **It is not proven:** a test that would pass without the change, a missing state in Storybook, documentation that no longer fits.
6. **Workflows and release:** wider permissions, an action that is not pinned to a commit, a check that became weaker, a secret or a private path in a public file.

**Report**

- **P1** stops the merge: 1 to 3 when it can really happen, or anything unsafe in 6.
- **P2** is put right in this change or written down as a known limit.
- **P3** is an idea. Give three at most.

For each: the file and line, what someone does, what happens, what should happen, and the smallest fix. Say whether you ran it or only read it. Then list what you did not check. When nothing is wrong, say so and stop: do not look for something to say.

Leave out what ESLint, TypeScript or the tests already catch, matters of taste, and limits that the Storybook page already names.

**When.** Every change to the package gets one review before it is merged. A change to documentation alone does not need one. Look twice, with a second tool if there is one, at a release, a workflow, `Dialog`, and anything that moves the focus.
