/**
 * Rehype plugin that gives h2/h3 headings the same ids Quarto (pandoc) uses
 * in its generated table of contents, so TOC links and scroll tracking work.
 */

interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

function textContent(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  return (node.children ?? []).map(textContent).join("")
}

/**
 * Pandoc's auto_identifiers algorithm: keep alphanumerics, underscores,
 * hyphens and periods; spaces become hyphens; lowercase; drop everything
 * before the first letter; fall back to "section".
 */
export function pandocSlug(text: string): string {
  const slug = text
    .replace(/[^\p{L}\p{N}_\-.\s]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase()
    .replace(/^[^\p{L}]+/u, "")
  return slug || "section"
}

export function rehypeHeadingIds() {
  return (tree: HastNode) => {
    const seen = new Map<string, number>()

    const visit = (node: HastNode) => {
      if (
        node.type === "element" &&
        (node.tagName === "h2" || node.tagName === "h3")
      ) {
        node.properties ??= {}
        if (!node.properties.id) {
          const base = pandocSlug(textContent(node))
          const count = seen.get(base) ?? 0
          seen.set(base, count + 1)
          node.properties.id = count === 0 ? base : `${base}-${count}`
        }
        return
      }
      node.children?.forEach(visit)
    }

    visit(tree)
  }
}
