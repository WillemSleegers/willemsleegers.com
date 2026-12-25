// Tables, plots and R output that are wider than the screen scroll inside their
// own box. While one does, it can be focused, so the arrow keys scroll it; the
// rest of the time it isn't an extra stop for the Tab key.

const update = (box: HTMLElement) => {
  if (box.scrollWidth > box.clientWidth) {
    box.tabIndex = 0
    box.setAttribute("role", "group")
    box.setAttribute("aria-label", `${box.dataset.scrollBox}, scrolls sideways`)
  } else {
    for (const name of ["tabindex", "role", "aria-label"]) box.removeAttribute(name)
  }
}

// Watches the content too: it can change width when the font loads
const observer = new ResizeObserver((entries) => {
  const boxes = entries.map((entry) => entry.target.closest<HTMLElement>("[data-scroll-box]")!)
  for (const box of new Set(boxes)) update(box)
})

for (const box of document.querySelectorAll<HTMLElement>("[data-scroll-box]")) {
  observer.observe(box)
  if (box.firstElementChild) observer.observe(box.firstElementChild)
}
