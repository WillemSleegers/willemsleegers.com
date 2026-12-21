/**
 * Clean-up of Quarto's GFM output so react-markdown can render it. Runs once
 * per post in the Velite loader (velite.config.ts), not on every page render.
 */

export interface TocItem {
  id: string
  text: string
  level: number
}

/**
 * Extracts Quarto-generated table of contents from markdown content
 * Returns both the parsed TOC items and the markdown with TOC removed
 */
export function extractQuartoToc(markdown: string): {
  toc: TocItem[]
  content: string
} {
  // Pattern: matches TOC block starting with "- [" and ending with blank line
  // Accounts for Quarto wrapping long entries across multiple lines
  const tocPattern = /^((?:- \[.+?\n(?:  .+?\n)*)+)\n/m
  const match = markdown.match(tocPattern)

  if (!match) {
    return { toc: [], content: markdown }
  }

  const tocBlock = match[1]

  // Join wrapped lines: lines starting with "  " (2 spaces) are continuations
  const normalizedToc = tocBlock.replace(/\n  /g, " ")

  // Parse the TOC lines
  const tocLines = normalizedToc.trim().split("\n")
  const toc: TocItem[] = tocLines
    .map((line) => {
      // Count leading spaces to determine nesting level
      const leadingSpaces = line.match(/^(\s*)/)?.[1].length || 0
      const level = leadingSpaces === 0 ? 2 : 3 // H2 for top-level, H3 for nested

      // Extract link text and anchor
      const linkMatch = line.match(/- \[(.+?)\]\(#(.+?)\)/)
      if (!linkMatch) {
        return { id: "", text: "", level: 2 }
      }

      return {
        text: linkMatch[1],
        id: linkMatch[2],
        level,
      }
    })
    .filter((item) => item.id !== "") // Remove any failed parses

  // Remove TOC from content
  const content = markdown.replace(tocPattern, "")

  return { toc, content }
}

/**
 * Strips Quarto's <math> wrapper tags: remark-math handles $...$ and $$...$$
 * natively.
 */
export function stripMathTags(markdown: string): string {
  return markdown
    .replaceAll("/<math>", "</math>") // fix typo in source first
    .replace(/<math>\s*/g, "")
    .replace(/\s*<\/math>/g, "")
}

/**
 * Ensures $$ display math starts on its own line (Quarto's text wrapping can
 * merge it with the preceding text).
 */
export function splitDisplayMath(markdown: string): string {
  return markdown.replace(/^(.+?)\s*(\$\$)\s*$/gm, (match, prefix, dollars) => {
    if (prefix.trim().startsWith("$$")) return match
    return prefix + "\n" + dollars
  })
}

/**
 * Converts Quarto figure divs to semantic <figure>/<figcaption> HTML.
 * Blank lines inside the div cause CommonMark to split it into multiple
 * HTML blocks, which makes rehype-raw produce duplicate elements.
 */
export function convertFigureDivs(markdown: string): string {
  return markdown.replace(
    /<div id="(fig-[^"]+)">([\s\S]*?)<\/div>/g,
    (_, id, inner) => {
      // Convert markdown images to HTML
      const processed = inner.replace(
        /!\[([^\]]*)\]\(([^)]+)\)/g,
        '<img src="$2" alt="$1" />'
      )
      // Extract img tag (handles multi-line <img\nsrc="..."\n/>)
      const imgMatch = processed.match(/<img[\s\S]*?\/>/)
      const imgTag = imgMatch ? imgMatch[0].replace(/\s+/g, " ") : ""
      // Caption is the remaining non-HTML text
      const afterImg = processed.slice(
        (imgMatch?.index ?? 0) + (imgMatch?.[0].length ?? 0)
      )
      const caption = afterImg.replace(/<[^>]*>/g, "").trim()

      return caption
        ? `<figure id="${id}">${imgTag}<figcaption>${caption}</figcaption></figure>`
        : `<figure id="${id}">${imgTag}</figure>`
    }
  )
}

/**
 * Turns a post's Quarto markdown body into the markdown the post page renders,
 * plus the table of contents Quarto generated.
 */
export function processQuartoMarkdown(markdown: string): {
  toc: TocItem[]
  content: string
} {
  const { toc, content } = extractQuartoToc(markdown)
  return {
    toc,
    content: convertFigureDivs(splitDisplayMath(stripMathTags(content))),
  }
}
