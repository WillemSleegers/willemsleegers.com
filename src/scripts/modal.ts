// What every dialog on the site does (search, enlarged figures): the page behind
// it doesn't scroll, and a click on the backdrop closes it. Esc and returning
// the focus are native to <dialog>.

export function setUpModal(dialog: HTMLDialogElement) {
  // A click on the dialog element itself is a click on the backdrop, so padding
  // belongs on an element inside the dialog
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener("close", () => {
    document.documentElement.style.overflow = ""
  })
}

export function openModal(dialog: HTMLDialogElement) {
  dialog.showModal()
  document.documentElement.style.overflow = "hidden"
}
