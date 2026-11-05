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
