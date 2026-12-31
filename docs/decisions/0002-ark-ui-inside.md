# 2. Ark UI where HTML has no suitable element

30 December 2026. Accepted. Replaces the use of React Aria Components in [decision 1](0001-native-elements-first.md).

## Context

A menu, tabs, a popover, a tooltip, toasts, a combobox and a calendar have no suitable HTML element. React Aria Components and Ark UI both provide the keyboard and focus behaviour and leave the styling to the library.

## Decision

Paperglass uses `@ark-ui/react` as its only runtime dependency besides React.

- **Native elements still come first.** Switch, RadioGroup, SegmentedControl, Slider, NumberField, CodeField, Accordion, Progress and Drawer do not use Ark UI.
- **Ark UI is an implementation detail.** Apps use flat names such as `MenuItem` and Paperglass props such as `onOpenChange(open)`, and never see Ark UI types. It could be replaced without a change to the public API.
- **Floating elements render in place, in the browser's top layer**, with `popover="manual"`. There is no portal.
- **The app provides all text.** Ark UI includes some English text for screen readers. Each of these is a prop in Paperglass.

## Reasons

- Ark UI comes from the makers of Panda CSS and exposes states as `data-` attributes, which recipes can use directly.
- Its parts can be loaded separately, so an app loads only what it uses.
- A prototype of the menu worked over a native modal dialog in Chromium and WebKit, with server rendering, in forced colours and in the iPhone simulator. A menu in a portal cannot be used over a native modal dialog, because the browser makes everything outside the dialog inert. In the top layer the menu stays usable and keeps the theme of its place.

## Consequences

- The first component based on Ark UI adds about 30 kB (gzip) to a page. Further ones add less, because they share most of the code. A page with only buttons and fields adds nothing.
- Ark UI sets some inline styles, such as the position of a menu. A strict Content Security Policy must allow them.
- An update of Ark UI can change behaviour. The version is pinned, and tests cover the documented behaviour.
