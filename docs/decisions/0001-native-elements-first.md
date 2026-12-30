# 1. Native elements first

30 December 2026. Accepted. [Decision 2](0002-ark-ui-inside.md) replaces React Aria Components with Ark UI.

## Context

A button, a checkbox, a text field and a dialog exist in every browser. A library can use them, or build its own from `div` elements and scripts, or take a package that does so.

## Decision

Where the browser has the element, Paperglass uses it and adds only the look. A component passes on every native prop and the `ref`. Version 0.1 has no dependency at run time besides React.

Where the browser has no good element, such as a menu, tabs or a combobox, we will use React Aria Components from version 0.2 on, and not write the keyboard behaviour ourselves.

## Why

- The keyboard, the focus, forms and screen readers already work, in every language.
- A button renders on the server and sends no script of its own to the browser.
- People who know HTML know most of the API.

## What it costs

- We accept the limits of the element. A disabled native button cannot take the focus, so it cannot explain itself.
- Browsers differ in small ways, which we have to test.
- From 0.2 on there are two kinds of components inside. Their props must still read alike.
