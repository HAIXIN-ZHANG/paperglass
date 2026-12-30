/**
 * Whether an open modal dialog is the upper one, those of the app included. The browser lets nothing below the upper
 * one be hit, so it is the only one that can. The focus does not tell the same: Safari lets it go below.
 */
export function isUpper(dialog: HTMLDialogElement) {
  const { style } = dialog
  const [value, priority] = [style.getPropertyValue('pointer-events'), style.getPropertyPriority('pointer-events')]
  const { left, top, width, height } = dialog.getBoundingClientRect()
  // The app may let clicks through its dialog, so it takes them while we ask. That does not reach what lies below
  // another one. It has to be set on the dialog itself: that also makes Safari forget what it knew from before.
  style.setProperty('pointer-events', 'auto', 'important')
  // From the document, all of a shadow root looks like the one element that holds it.
  const hit = (dialog.getRootNode() as Document | ShadowRoot).elementsFromPoint(left + width / 2, top + height / 2)
  style.setProperty('pointer-events', value, priority)
  return hit.includes(dialog)
}
