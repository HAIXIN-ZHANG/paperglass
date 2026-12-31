---
"paperglass": patch
---

Fixed `Combobox` submitting a `value` whose option is not available yet while the field appears empty. It now submits nothing until the option is available, as `Select` does. If options load later and the form can be submitted before that, include the selected option in `options`.

Fixed the button of `FileUpload` not announcing a label that is added, replaced or removed after the first render. The label of `Field` now has an `id`.
