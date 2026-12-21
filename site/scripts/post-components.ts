// Mounts the components a post places with <div data-component="...">
// (see POST_COMPONENTS in lib/markdown/render.ts). Every other data-*
// attribute arrives in el.dataset, camelCased: data-per-second is perSecond.

const components: Record<string, (el: HTMLElement) => void> = {
  // Counts up from 0 at a fixed rate per second, starting when the page loads.
  // The count is computed from elapsed time rather than added per tick, so it
  // stays correct when the browser slows timers down (background tabs).
  counter(el) {
    const output = el.querySelector("p")!
    const rate = Number(el.dataset.perSecond)
    const start = performance.now()
    setInterval(() => {
      output.textContent = Math.floor((rate * (performance.now() - start)) / 1000).toLocaleString("en-US")
    }, 50)
  },
}

for (const el of document.querySelectorAll<HTMLElement>("[data-component]")) {
  components[el.dataset.component!]?.(el)
}
