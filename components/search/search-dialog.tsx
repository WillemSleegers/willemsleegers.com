"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AppWindowIcon,
  ArrowUpRightIcon,
  FileTextIcon,
  FolderOpenIcon,
  LoaderCircleIcon,
  SearchIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { normalize, type SearchItem, type SearchItemType } from "@/lib/search"
import { cn } from "@/lib/utils"

type PreparedItem = SearchItem & {
  n: { title: string; description: string; tags: string; body: string }
}

type Result = {
  item: PreparedItem
  score: number
  snippet: string | null
}

const MAX_POSTS = 15

const GROUPS: { type: SearchItemType; label: string }[] = [
  { type: "post", label: "Posts" },
  { type: "project", label: "Projects" },
  { type: "app", label: "Apps" },
]

const ICONS = {
  post: FileTextIcon,
  project: FolderOpenIcon,
  app: AppWindowIcon,
}

function prepare(items: SearchItem[]): PreparedItem[] {
  return items.map((item) => ({
    ...item,
    n: {
      title: normalize(item.title),
      description: normalize(item.description),
      tags: normalize(item.tags.join(" ")),
      body: normalize(item.body),
    },
  }))
}

function countOccurrences(haystack: string, needle: string, max: number) {
  let count = 0
  let i = haystack.indexOf(needle)
  while (i !== -1 && count < max) {
    count++
    i = haystack.indexOf(needle, i + needle.length)
  }
  return count
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Cut a window of the body around the first match, on word boundaries. */
function makeSnippet(body: string, normalizedBody: string, tokens: string[]) {
  const positions = tokens
    .map((token) => normalizedBody.indexOf(token))
    .filter((i) => i !== -1)
  if (positions.length === 0) return null

  const at = Math.min(...positions)
  let start = Math.max(0, at - 60)
  let end = Math.min(body.length, at + 140)
  if (start > 0) start = body.indexOf(" ", start) + 1
  if (end < body.length) end = body.lastIndexOf(" ", end)

  return (
    (start > 0 ? "…" : "") +
    body.slice(start, end).trim() +
    (end < body.length ? "…" : "")
  )
}

function search(items: PreparedItem[], query: string): Result[] {
  const normalizedQuery = normalize(query).trim()
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []

  const results: Result[] = []

  for (const item of items) {
    const { title, description, tags, body } = item.n
    let score = 0
    let matchedAll = true
    let matchedBody = false

    for (const token of tokens) {
      let tokenScore = 0
      if (title.includes(token)) {
        tokenScore += 10
        if (new RegExp(`\\b${escapeRegExp(token)}`).test(title)) tokenScore += 5
      }
      if (tags.includes(token)) tokenScore += 6
      if (description.includes(token)) tokenScore += 3
      const bodyCount = countOccurrences(body, token, 10)
      if (bodyCount > 0) {
        tokenScore += 1 + bodyCount * 0.2
        matchedBody = true
      }

      if (tokenScore === 0) {
        matchedAll = false
        break
      }
      score += tokenScore
    }

    if (!matchedAll) continue
    if (tokens.length > 1 && title.includes(normalizedQuery)) score += 10

    results.push({
      item,
      score,
      snippet: matchedBody ? makeSnippet(item.body, body, tokens) : null,
    })
  }

  // Stable sort keeps newest-first order among equally scored posts
  return results.sort((a, b) => b.score - a.score)
}

/** Wrap every occurrence of the query tokens in <mark>. */
function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  const normalized = normalize(text)
  const ranges: [number, number][] = []
  for (const token of tokens) {
    let i = normalized.indexOf(token)
    while (i !== -1) {
      ranges.push([i, i + token.length])
      i = normalized.indexOf(token, i + token.length)
    }
  }
  if (ranges.length === 0) return <>{text}</>

  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1])
    else merged.push([...range])
  }

  const parts: React.ReactNode[] = []
  let cursor = 0
  merged.forEach(([start, end], i) => {
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(
      <mark
        key={i}
        className="rounded-sm bg-primary/20 text-foreground dark:bg-primary/30"
      >
        {text.slice(start, end)}
      </mark>
    )
    cursor = end
  })
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <>{parts}</>
}

const subscribeNoop = () => () => {}

function useIsMac() {
  return useSyncExternalStore(
    subscribeNoop,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent),
    () => true
  )
}

export function SearchDialog() {
  const router = useRouter()
  const isMac = useIsMac()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const [items, setItems] = useState<PreparedItem[] | null>(null)
  const [loadError, setLoadError] = useState(false)

  // Global shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // Sync state with the native <dialog>, lock page scroll while open
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      inputRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
    document.documentElement.style.overflow = open ? "hidden" : ""
  }, [open])

  // Load the index the first time the palette opens
  useEffect(() => {
    if (!open || items) return
    let cancelled = false
    fetch("/search-index.json")
      .then((response) => {
        if (!response.ok) throw new Error(response.statusText)
        return response.json() as Promise<SearchItem[]>
      })
      .then((data) => {
        if (!cancelled) {
          setItems(prepare(data))
          setLoadError(false)
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
    return () => {
      cancelled = true
    }
  }, [open, items])

  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean)
  const results = items ? search(items, query) : []

  const groups = GROUPS.map((group) => ({
    ...group,
    results: results
      .filter((result) => result.item.type === group.type)
      .slice(0, group.type === "post" ? MAX_POSTS : undefined),
  }))
    .filter((group) => group.results.length > 0)
    .sort((a, b) => b.results[0].score - a.results[0].score)

  const flat = groups.flatMap((group) => group.results)
  const active = Math.min(activeIndex, Math.max(flat.length - 1, 0))

  function close() {
    setOpen(false)
    setQuery("")
    setActiveIndex(0)
  }

  function go(result: Result) {
    const { url, external } = result.item
    if (external) window.open(url, "_blank", "noopener,noreferrer")
    else router.push(url)
    close()
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (flat.length === 0) return
      const step = event.key === "ArrowDown" ? 1 : -1
      const next = (active + step + flat.length) % flat.length
      setActiveIndex(next)
      document
        .getElementById(`search-result-${next}`)
        ?.scrollIntoView({ block: "nearest" })
    } else if (event.key === "Enter" && flat[active]) {
      event.preventDefault()
      go(flat[active])
    }
  }

  let flatIndex = -1

  return (
    <>
      <Button
        className="border-none font-normal text-muted-foreground hover:text-foreground md:w-52 md:justify-start md:gap-2 md:border-solid md:px-3"
        variant="outline"
        size="icon"
        onClick={() => setOpen(true)}
        title={`Search (${isMac ? "⌘" : "Ctrl+"}K)`}
      >
        <SearchIcon className="size-[1.1rem] md:size-4" />
        <span className="sr-only md:not-sr-only">Search</span>
        <kbd className="ml-auto hidden h-6 items-center rounded border bg-muted px-2 font-sans text-[0.8125rem] md:inline-flex">
          {isMac ? "⌘" : "Ctrl "}K
        </kbd>
      </Button>

      {/* Esc closes the native dialog; the click handler only adds backdrop dismissal */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialogRef}
        aria-label="Search the site"
        onClose={close}
        onClick={(event) => {
          // A click on the dialog element itself is a click on the backdrop
          if (event.target === dialogRef.current) close()
        }}
        className="mx-auto mt-[10vh] mb-auto w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-lg border bg-popover p-0 text-popover-foreground shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
      >
        <div className="flex items-center gap-2 border-b px-4">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Search posts, projects, and apps…"
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls="search-results"
            aria-activedescendant={
              flat.length > 0 ? `search-result-${active}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden sm:inline-flex rounded border bg-muted px-1.5 font-mono text-[0.7rem] text-muted-foreground">
            Esc
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto overscroll-contain">
          {loadError ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              The search index could not be loaded.
            </p>
          ) : !items && tokens.length > 0 ? (
            <p className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-muted-foreground">
              <LoaderCircleIcon className="size-4 animate-spin" />
              Loading…
            </p>
          ) : tokens.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Type to search the full text of every post.
            </p>
          ) : flat.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No results for “{query.trim()}”.
            </p>
          ) : (
            // A <select> can't hold rich rows; listbox/group is the ARIA combobox pattern
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            <div id="search-results" role="listbox" className="p-2">
              {groups.map((group) => (
                // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
                <div key={group.type} role="group" aria-label={group.label}>
                  <div className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
                    {group.label}
                  </div>
                  {group.results.map((result) => {
                    flatIndex++
                    const index = flatIndex
                    const { item } = result
                    const Icon = ICONS[item.type]
                    const isActive = index === active
                    const content = (
                      <>
                        <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1 font-medium">
                            <Highlight text={item.title} tokens={tokens} />
                            {item.external && (
                              <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                            )}
                          </span>
                          {(result.snippet ?? item.description) && (
                            <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                              <Highlight
                                text={result.snippet ?? item.description}
                                tokens={tokens}
                              />
                            </span>
                          )}
                        </span>
                      </>
                    )
                    const rowProps = {
                      id: `search-result-${index}`,
                      role: "option",
                      "aria-selected": isActive,
                      onMouseMove: () => setActiveIndex(index),
                      className: cn(
                        "flex items-start gap-3 rounded-md px-2 py-2 outline-none",
                        isActive && "bg-accent text-accent-foreground"
                      ),
                    }
                    return item.external ? (
                      <a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={close}
                        {...rowProps}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link
                        key={item.url}
                        href={item.url}
                        onClick={close}
                        {...rowProps}
                      >
                        {content}
                      </Link>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
