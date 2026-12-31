# 1. Native elements first

30 December 2026. Accepted. [Decision 2](0002-ark-ui-inside.md) replaces React Aria Components with Ark UI.

## Context

Every browser provides buttons, checkboxes, text fields and dialogs. A library can use these elements, rebuild them from `div` elements and scripts, or rely on a package that does so.

## Decision

Where HTML has a suitable element, Paperglass uses it and adds only the styling. A component passes on every native prop and the `ref`.

Where HTML has no suitable element, such as for a menu, tabs or a combobox, Paperglass uses React Aria Components instead of its own keyboard behaviour.

## Reasons

- Keyboard support, focus, forms and screen reader support are built in, in every language.
- A button renders on the server and needs no client-side script of its own.
- Developers who know HTML already know most of the API.

## Consequences

- Paperglass accepts the limits of native elements. For example, a disabled button cannot receive focus and so cannot explain why it is disabled.
- Browsers differ in small ways that need testing.
- The library contains two kinds of components, and their props must stay consistent.
