export type SearchItemType = "post" | "project" | "app"

export type SearchItem = {
  type: SearchItemType
  title: string
  description: string
  tags: string[]
  body: string
  url: string
  external: boolean
  date?: string
}

/**
 * Reduce rendered Quarto markdown to plain prose for full-text search:
 * drops code, math, HTML, images, and link targets.
 */
export function stripMarkdown(markdown: string): string {
  return (
    markdown
      // Fenced code blocks
      .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, " ")
      // Display and inline math
      .replace(/\$\$[\s\S]*?\$\$/g, " ")
      .replace(/\$[^$\n]+\$/g, " ")
      // HTML elements whose contents are not prose
      .replace(/<(svg|math|script|style|table|summary)[\s\S]*?<\/\1>/gi, " ")
      // Remaining HTML tags (keep their text) and comments
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
      // Table of contents: list items that only link to an in-page anchor
      .replace(/^\s*[-*+]\s+\[[^\]]*\]\(#[^)]*\)\s*$/gm, " ")
      // Images, then links (keep link text)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      // Inline code, headings, emphasis, list and quote markers
      .replace(/`([^`]*)`/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/[*_]{1,3}([^*_\n]+)[*_]{1,3}/g, "$1")
      .replace(/^\s*(?:[-*+>]|\d+\.)\s+/gm, "")
      // Pandoc attribute blocks such as {#fig-x .class}
      .replace(/\{[#.][^}]*\}/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  )
}

/** Lowercase and remove diacritics so "café" matches "cafe". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
}

// Search over the index, shared by the search dialog (moved from
// components/search/search-dialog.tsx unchanged)

export type PreparedItem = SearchItem & {
  n: { title: string; description: string; tags: string; body: string }
}

export type Result = {
  item: PreparedItem
  score: number
  snippet: string | null
}

export const MAX_POSTS = 15

export function prepare(items: SearchItem[]): PreparedItem[] {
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

export function search(items: PreparedItem[], query: string): Result[] {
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

/**
 * Where the query tokens occur in a text, as merged [start, end) ranges, for
 * wrapping in <mark>. Indices of normalize(text) match those of text for the
 * site's content (diacritics are single code points).
 */
export function highlightRanges(text: string, tokens: string[]): [number, number][] {
  const normalized = normalize(text)
  const ranges: [number, number][] = []
  for (const token of tokens) {
    let i = normalized.indexOf(token)
    while (i !== -1) {
      ranges.push([i, i + token.length])
      i = normalized.indexOf(token, i + token.length)
    }
  }
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1])
    else merged.push([...range])
  }
  return merged
}

/** The query split into normalized tokens. */
export function queryTokens(query: string): string[] {
  return normalize(query).trim().split(/\s+/).filter(Boolean)
}
