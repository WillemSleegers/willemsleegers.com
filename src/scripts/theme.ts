// Light, dark or system theme, stored like next-themes did (localStorage
// "theme"), so readers' choices carry over from the Next site. The inline
// script in BaseLayout.astro applies it before the first paint; this keeps it
// in step afterwards.

export type Theme = "light" | "dark" | "system"

const media = matchMedia("(prefers-color-scheme: dark)")

function storedTheme(): Theme {
  const theme = localStorage.getItem("theme")
  return theme === "light" || theme === "dark" ? theme : "system"
}

function applyTheme(theme: Theme) {
  const resolved = theme === "system" ? (media.matches ? "dark" : "light") : theme

  // No colour transitions while the theme flips (next-themes' disableTransitionOnChange)
  const style = document.createElement("style")
  style.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.append(style)

  document.documentElement.classList.toggle("dark", resolved === "dark")
  document.documentElement.style.colorScheme = resolved

  getComputedStyle(document.body)
  setTimeout(() => style.remove(), 1)
}

export function setTheme(theme: Theme) {
  localStorage.setItem("theme", theme)
  applyTheme(theme)
}

// Follow the OS when set to system, and other tabs when they change it
media.addEventListener("change", () => {
  if (storedTheme() === "system") applyTheme("system")
})
window.addEventListener("storage", (event) => {
  if (event.key === "theme") applyTheme(storedTheme())
})
