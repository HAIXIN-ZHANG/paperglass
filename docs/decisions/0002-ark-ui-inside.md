# 2. Ark UI inside, where the browser has no element

30 December 2026. Accepted. It replaces the second paragraph of [decision 1](0001-native-elements-first.md).

## Context

Version 0.3 needs a menu, tabs, a popover, a tooltip, toasts, a combobox and a calendar. The browser has no good element for them. React Aria Components and Ark UI both do the keyboard and the focus, and both leave the look to us.

## Decision

We use `@ark-ui/react`, and only it. It is the first dependency at run time besides React.

- **The native element still comes first.** Switch, RadioGroup, SegmentedControl, Slider, NumberField, CodeField, Accordion, Progress and Drawer do not use Ark.
- **Ark stays inside.** An app sees flat names such as `MenuItem`, our own props such as `onOpenChange(open)`, and none of Ark's types. We could take another package and no app would notice.
- **What floats is written in place and put in the top layer of the browser**, with `popover="manual"`. There is no portal.
- **The app gives every word.** Ark says some things in English to a screen reader. Each of them is a prop here.

## Why Ark

- It is made by the people who make Panda CSS, and it marks states with `data-` attributes that a recipe can use as they are.
- Its parts can be loaded one by one, so an app pays only for what it uses.
- We tried the menu first: over a native modal dialog, in Chromium and WebKit, on a server, in forced colours and in the iPhone simulator. A menu that is drawn in a portal cannot be used over a native modal dialog, because the browser switches off everything outside it. In the top layer it works, and it keeps the theme of its place.

## What it costs

- A menu brings about 30 kB (gzip) to a page that had none. The next one of these parts costs less, because they share most of it. A page with buttons and fields alone pays nothing.
- Ark sets some styles on elements by itself, such as the place of a menu. A strict Content Security Policy has to allow them.
- An update of Ark can change behaviour. The version is exact, and our tests cover what we promise.
