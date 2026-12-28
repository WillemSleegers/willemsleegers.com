/**
 * Clean-up of Quarto's GFM output before it is rendered (render.ts). Runs
 * once per post in the content loader (src/lib/quarto-loader.ts).
 */

/**
 * Removes the table of contents Quarto writes at the top of a post with
 * toc: true. The site builds its own from the headings (render.ts).
 */
export function removeQuartoToc(markdown: string): string {
  // A list of links, ending with a blank line; long entries are wrapped
  return markdown.replace(/^((?:- \[.+?\n(?:  .+?\n)*)+)\n/m, "")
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

/** Turns a post's Quarto markdown body into the markdown the post page renders. */
export function processQuartoMarkdown(markdown: string, { hasToc }: { hasToc: boolean }): string {
  const content = hasToc ? removeQuartoToc(markdown) : markdown
  return convertFigureDivs(splitDisplayMath(stripMathTags(content)))
}
