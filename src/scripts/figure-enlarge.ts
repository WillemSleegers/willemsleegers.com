// Opens a post's plot in a dialog, larger and in full (markup from
// lib/markdown/render.ts and src/components/FigureDialog.astro)
import { openModal, setUpModal } from "./modal"

const dialog = document.querySelector<HTMLDialogElement>("#figure-dialog")!
const frame = dialog.querySelector<HTMLElement>("[data-figure-frame]")!
const image = dialog.querySelector<HTMLElement>("[data-figure-image]")!
const caption = dialog.querySelector<HTMLElement>("[data-figure-caption]")!

setUpModal(dialog)
dialog.querySelector("[data-figure-close]")!.addEventListener("click", () => dialog.close())
dialog.addEventListener("close", () => image.replaceChildren())

document.addEventListener("click", (event) => {
  const target = event.target as Element
  const figure = target.closest("[data-figure]")
  const button = figure?.querySelector<HTMLButtonElement>("[data-figure-enlarge]")
  const plot = figure?.querySelector<SVGSVGElement>("[data-scroll-box] > svg")
  if (!button || !plot) return
  if (!button.contains(target)) {
    // Selecting text in a plot ends with a click too
    if (!plot.contains(target) || !getSelection()?.isCollapsed) return
    // Closing the dialog returns the focus to the button
    button.focus({ preventScroll: true })
  }

  const { width, height } = plot.viewBox.baseVal
  frame.style.setProperty("--figure-width", `${width}px`)
  frame.style.setProperty("--figure-ratio", String(width / height))
  image.replaceChildren(plot.cloneNode(true))
  caption.innerHTML = plot.closest("figure")?.querySelector("figcaption")?.innerHTML ?? ""
  caption.hidden = caption.innerHTML === ""
  openModal(dialog)
})
