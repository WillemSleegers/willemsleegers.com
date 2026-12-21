// The search dialog (markup in src/components/navigation/SearchDialog.astro).
// Loaded the first time someone opens search; the index is fetched then too.

import {
  MAX_POSTS,
  highlightRanges,
  prepare,
  queryTokens,
  search,
  type PreparedItem,
  type Result,
  type SearchItem,
} from "../../lib/search"

const GROUPS = [
  { type: "post", label: "Posts" },
  { type: "project", label: "Projects" },
  { type: "app", label: "Apps" },
] as const

const dialog = document.querySelector<HTMLDialogElement>("#search-dialog")!
const input = dialog.querySelector<HTMLInputElement>("[data-search-input]")!
const list = dialog.querySelector<HTMLElement>("#search-results")!
const states = [...dialog.querySelectorAll<HTMLElement>("[data-search-state]")]
const queryEcho = dialog.querySelector<HTMLElement>("[data-search-query]")!

let items: PreparedItem[] | null = null
let loadError = false
let loading: Promise<void> | null = null
let flat: Result[] = []
let active = 0

function showState(name: string) {
  for (const state of states) state.hidden = state.dataset.searchState !== name
}

function iconNode(name: string) {
  const template = dialog.querySelector<HTMLTemplateElement>(`[data-search-icon="${name}"]`)!
  return template.content.cloneNode(true)
}

/** The text with every occurrence of the query tokens wrapped in <mark>. */
function highlighted(text: string, tokens: string[]) {
  const fragment = document.createDocumentFragment()
  let cursor = 0
  for (const [start, end] of highlightRanges(text, tokens)) {
    if (start > cursor) fragment.append(text.slice(cursor, start))
    const mark = document.createElement("mark")
    mark.className = "rounded-sm bg-primary/20 text-foreground dark:bg-primary/30"
    mark.textContent = text.slice(start, end)
    fragment.append(mark)
    cursor = end
  }
  if (cursor < text.length) fragment.append(text.slice(cursor))
  return fragment
}

function row(result: Result, index: number, tokens: string[]) {
  const { item } = result
  const link = document.createElement("a")
  link.id = `search-result-${index}`
  link.href = item.url
  link.setAttribute("role", "option")
  link.className = "flex items-start gap-3 rounded-md px-2 py-2 outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
  if (item.external) {
    link.target = "_blank"
    link.rel = "noopener noreferrer"
  }
  link.addEventListener("mousemove", () => setActive(index))
  link.addEventListener("click", () => close())

  const body = document.createElement("span")
  body.className = "min-w-0 flex-1"
  const title = document.createElement("span")
  title.className = "flex items-center gap-1 font-medium"
  // One flex item for the text, or the gap would split it around each <mark>
  const titleText = document.createElement("span")
  titleText.append(highlighted(item.title, tokens))
  title.append(titleText)
  if (item.external) title.append(iconNode("external"))
  body.append(title)

  const detail = result.snippet ?? item.description
  if (detail) {
    const text = document.createElement("span")
    text.className = "mt-0.5 line-clamp-2 text-sm text-muted-foreground"
    text.append(highlighted(detail, tokens))
    body.append(text)
  }

  link.append(iconNode(item.type), body)
  return link
}

function setActive(index: number) {
  active = index
  flat.forEach((_, i) => document.getElementById(`search-result-${i}`)?.setAttribute("aria-selected", String(i === index)))
  if (flat.length > 0) input.setAttribute("aria-activedescendant", `search-result-${index}`)
  else input.removeAttribute("aria-activedescendant")
}

function render() {
  const query = input.value
  const tokens = queryTokens(query)

  flat = []
  if (loadError) return showState("error")
  if (!items && tokens.length > 0) return showState("loading")
  if (tokens.length === 0 || !items) {
    input.setAttribute("aria-expanded", "false")
    return showState("empty")
  }

  const results = search(items, query)
  const groups = GROUPS.map((group) => ({
    ...group,
    results: results
      .filter((result) => result.item.type === group.type)
      .slice(0, group.type === "post" ? MAX_POSTS : undefined),
  }))
    .filter((group) => group.results.length > 0)
    .sort((a, b) => b.results[0].score - a.results[0].score)

  list.replaceChildren()
  for (const group of groups) {
    const section = document.createElement("div")
    section.setAttribute("role", "group")
    section.setAttribute("aria-label", group.label)
    const label = document.createElement("div")
    label.className = "px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground"
    label.textContent = group.label
    section.append(label)
    for (const result of group.results) {
      section.append(row(result, flat.length, tokens))
      flat.push(result)
    }
    list.append(section)
  }

  input.setAttribute("aria-expanded", String(flat.length > 0))
  if (flat.length === 0) {
    queryEcho.textContent = query.trim()
    showState("none")
  } else {
    showState("results")
  }
  setActive(0)
}

function load() {
  loading ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(response.statusText)
      return response.json() as Promise<SearchItem[]>
    })
    .then((data) => {
      items = prepare(data)
      loadError = false
    })
    .catch(() => {
      loadError = true
      loading = null // try again next time search opens
    })
    .finally(render)
  return loading
}

function go(result: Result) {
  const { url, external } = result.item
  close()
  if (external) window.open(url, "_blank", "noopener,noreferrer")
  else window.location.href = url
}

export function open() {
  if (dialog.open) return
  dialog.showModal()
  document.documentElement.style.overflow = "hidden"
  input.focus()
  if (!items) void load()
}

export function close() {
  if (dialog.open) dialog.close()
}

export function toggle() {
  if (dialog.open) close()
  else open()
}

dialog.addEventListener("close", () => {
  document.documentElement.style.overflow = ""
  input.value = ""
  render()
})

// A click on the dialog element itself is a click on the backdrop
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) close()
})

input.addEventListener("input", () => render())

input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault()
    if (flat.length === 0) return
    const step = event.key === "ArrowDown" ? 1 : -1
    setActive((active + step + flat.length) % flat.length)
    document.getElementById(`search-result-${active}`)?.scrollIntoView({ block: "nearest" })
  } else if (event.key === "Enter" && flat[active]) {
    event.preventDefault()
    go(flat[active])
  }
})
