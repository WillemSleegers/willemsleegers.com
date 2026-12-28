// What every dialog on the site does (search, enlarged figures): the page behind
// it doesn't scroll, a click on the backdrop closes it, and focus outlines appear
// only for people who use the keyboard. Esc and returning the focus are native to
// <dialog>.

// The element that opened a dialog with the mouse
const clicked = new WeakMap<HTMLDialogElement, HTMLElement>()

export function setUpModal(dialog: HTMLDialogElement) {
  // A click on the dialog element itself is a click on the backdrop, so padding
  // belongs on an element inside the dialog
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener("close", () => {
    document.documentElement.style.overflow = ""
    // After a mouse click, focusing the button that opened the dialog would show
    // its outline. Focusing and leaving it only makes Tab continue from there.
    const opener = clicked.get(dialog)
    opener?.focus({ preventScroll: true })
    opener?.blur()
  })
}

/** `opener` is the button for this dialog, wherever the click or key press was. */
export function openModal(dialog: HTMLDialogElement, opener?: HTMLElement | null) {
  if (opener && !document.activeElement?.matches(":focus-visible")) clicked.set(dialog, opener)
  else clicked.delete(dialog)
  dialog.showModal()
  // Otherwise the first button gets the focus, with an outline in some browsers
  dialog.focus()
  document.documentElement.style.overflow = "hidden"
}
