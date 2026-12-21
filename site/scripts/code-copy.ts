// Copy buttons on highlighted code blocks (markup from lib/markdown/render.ts)
document.addEventListener("click", async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("[data-copy-button]")
  if (!button) return
  const block = button.closest<HTMLElement>("[data-code-block]")
  const code = block?.querySelector("pre")?.textContent
  if (!block || code == null) return

  await navigator.clipboard.writeText(code)
  const label = button.querySelector("[data-copy-label]")
  block.toggleAttribute("data-copied", true)
  if (label) label.textContent = "Copied"
  setTimeout(() => {
    block.toggleAttribute("data-copied", false)
    if (label) label.textContent = "Copy code"
  }, 2000)
})
