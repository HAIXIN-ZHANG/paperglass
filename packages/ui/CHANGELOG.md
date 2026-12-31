# paperglass

## 0.2.1

### Patch Changes

- cbde010: Fixed `Combobox` submitting a `value` whose option is not available yet while the field appears empty. It now submits nothing until the option is available, as `Select` does. If options load later and the form can be submitted before that, include the selected option in `options`.
  
  Fixed the button of `FileUpload` not announcing a label that is added, replaced or removed after the first render. The label of `Field` now has an `id`.
- 20650a8: Revised the descriptions of components and props that editors show, and the README.

## 0.2.0

### Minor Changes

- 01a4b1e: New, for a whole page and not only a form:
  
  - Fields: `RadioGroup`, `Switch`, `SegmentedControl`, `Slider`, `NumberField`, `PasswordField`, `CodeField`, `Combobox`, `DatePicker`, `TagsField` and `FileUpload`. `TextField` takes an `icon` and an `action`.
  - Overlays: `Menu`, `Popover`, `Tooltip` and `Drawer`. They lie over an open `Dialog` too.
  - Navigation: `Tabs`, `Breadcrumbs`, `Pagination` and `Steps`.
  - Content and feedback: `Card`, `Accordion`, `Avatar`, `Badge`, `Notice`, `Toaster`, `Progress`, `Skeleton` and `CopyButton`.
  
  The package now depends on `@ark-ui/react`, which does the keyboard and the focus of the parts for which the browser has no element. An app that uses none of these does not load it.
- 30b5655: New: `TextArea` for more than one line, and `Select` for one choice from a list. `Button` has the variant `danger`, and `loading`, which shows a ring and keeps the width and the focus. `Checkbox` has `indeterminate` for a list of which only some are chosen. `IconButton` shows when `aria-pressed` is on.
  
  Put right: a button with `aria-disabled="true"` now looks disabled.
  
  Also put right: in Safari, going to a field of a low `Dialog` with Tab showed its words and cut off its edge.

## 0.1.0

### Minor Changes

- 17d97a1: The first release: `Button`, `ButtonLink`, `TextLink`, `IconButton`, `Checkbox`, `TextField`, `Field` and `Dialog` with `DialogActions`. In light and dark, in graphite and blue, with plain CSS or with Panda CSS 2.
