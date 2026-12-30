---
"paperglass": minor
---

New, for a whole page and not only a form:

- Fields: `RadioGroup`, `Switch`, `SegmentedControl`, `Slider`, `NumberField`, `PasswordField`, `CodeField`, `Combobox`, `DatePicker`, `TagsField` and `FileUpload`. `TextField` takes an `icon` and an `action`.
- Overlays: `Menu`, `Popover`, `Tooltip` and `Drawer`. They lie over an open `Dialog` too.
- Navigation: `Tabs`, `Breadcrumbs`, `Pagination` and `Steps`.
- Content and feedback: `Card`, `Accordion`, `Avatar`, `Badge`, `Notice`, `Toaster`, `Progress`, `Skeleton` and `CopyButton`.

The package now depends on `@ark-ui/react`, which does the keyboard and the focus of the parts for which the browser has no element. An app that uses none of these does not load it.
