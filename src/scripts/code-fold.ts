// Animates code folds (Quarto's code-fold <details>, markup from lib/markdown/render.ts).
// Without this script the folds still open and close, just without animation.
const DURATION = 200
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
const running = new WeakMap<HTMLElement, Animation>()

document.addEventListener("click", (event) => {
  const summary = (event.target as Element).closest("summary")
  const details = summary?.parentElement
  if (!(details instanceof HTMLDetailsElement) || !details.hasAttribute("data-code-fold")) return
  const content = details.querySelector<HTMLElement>(":scope > [data-fold-content]")
  if (!content || reducedMotion.matches) return
  event.preventDefault()
  toggle(details, content)
})

function toggle(details: HTMLDetailsElement, content: HTMLElement) {
  // A click mid-animation reverses it from wherever it got to
  const closing = details.open && !details.hasAttribute("data-closing")
  const from = details.open ? content.getBoundingClientRect().height : 0
  running.get(content)?.cancel()

  details.open = true
  details.toggleAttribute("data-closing", closing)
  const to = closing ? 0 : content.getBoundingClientRect().height

  content.style.overflow = "hidden"
  const animation = content.animate(
    { height: [`${from}px`, `${to}px`] },
    { duration: DURATION, easing: "ease-out" }
  )
  running.set(content, animation)
  animation.onfinish = () => {
    running.delete(content)
    content.style.overflow = ""
    if (closing) {
      details.open = false
      details.removeAttribute("data-closing")
    }
  }
}
