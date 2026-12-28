import fs from "fs/promises"
import path from "path"

// ggplot colours (as written by svglite) mapped to the site's theme variables,
// so inlined plots follow light/dark mode.
const COLOR_MAP: Record<string, string> = {
  "#FFFFFF": "hsl(var(--background))",
  "#000000": "hsl(var(--foreground))",
  "#1A1A1A": "hsl(var(--foreground))", // facet labels (grey10)
  "#4D4D4D": "hsl(var(--muted-foreground))", // axis text (grey30)
  "#EBEBEB": "hsl(var(--border))", // grid lines (grey92)
  "#16A34A": "hsl(var(--primary))",
  "#7C3AED": "hsl(var(--plot-secondary))", // a second group beside the green
  "#BEBEBE": "hsl(var(--muted-foreground) / 0.5)", // "gray": background points
  "#999999": "hsl(var(--muted-foreground) / 0.7)", // geom_smooth's band (grey60)
}

/**
 * Read an SVG from /public and return markup suitable for inlining, or null
 * if it isn't an svglite SVG. Cairo SVGs are skipped: their text is glyph
 * outlines and their glyph ids collide when several are inlined on one page.
 */
export async function loadInlineSvg(
  src: string,
  alt?: string,
): Promise<string | null> {
  if (!src.endsWith(".svg")) return null

  let svg: string
  try {
    svg = await fs.readFile(path.join(process.cwd(), "public", src), "utf-8")
  } catch {
    return null
  }
  if (!svg.includes("class='svglite'")) return null

  const label = alt
    ? ` role="img" aria-label="${alt.replace(/\s+/g, " ").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`
    : ` role="img"`

  return (
    svg
      .replace(/<\?xml[^>]*\?>\s*/, "")
      // Size in px equal to the viewBox (1 unit = 1px), so a font size set in
      // R is the font size on the page. Narrow screens scroll horizontally.
      .replace(
        / width='([\d.]+)pt' height='([\d.]+)pt'/,
        (_, w, h) => ` width='${w}' height='${h}'${label}`,
      )
      // Inherit the site's font instead of the one R used
      .replace(/font-family: [^;']+;?/g, "")
      .replace(/#[0-9A-F]{6}\b/g, (hex) => COLOR_MAP[hex] ?? hex)
  )
}
