/**
 * Open Graph images (link previews in Slack, Bluesky, etc.), rendered to PNG
 * at build time with satori (layout to SVG) and resvg (SVG to PNG): the same
 * two steps next/og's ImageResponse took on the Next site (lib/og-image.tsx).
 * The layout is written as plain objects, so it doesn't need React.
 */

import { readFile } from "node:fs/promises"
import { join } from "node:path"
import satori from "satori"
import { Resvg } from "@resvg/resvg-js"

export const ogImageSize = { width: 1200, height: 630 }

// Site dark theme colors (see app/globals.css)
const colors = {
  background: "#0c0a09",
  foreground: "#f2f2f2",
  muted: "#a1a1aa",
  primary: "#22c55e",
}

type Style = Record<string, string | number>
type Node = { type: string; props: { style?: Style; children?: Child; [key: string]: unknown } }
type Child = Node | string | (Node | string)[] | undefined

const h = (type: string, props: Node["props"], ...children: (Node | string | false | undefined)[]): Node => ({
  type,
  props: { ...props, children: children.filter((child) => child !== false && child !== undefined) as Child },
})

// Inter (SIL OFL, see assets/fonts/Inter-LICENSE.txt). Inter Display is
// Inter's optical size for large text, used for the title.
let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined
function loadFonts() {
  fonts ??= (async () => {
    const dir = join(process.cwd(), "assets/fonts")
    const [regular, extraBold] = await Promise.all([
      readFile(join(dir, "Inter-Regular.ttf")),
      readFile(join(dir, "InterDisplay-ExtraBold.ttf")),
    ])
    return [
      { name: "Inter", data: regular, weight: 400, style: "normal" },
      { name: "Inter", data: extraBold, weight: 800, style: "normal" },
    ]
  })()
  return fonts
}

let avatar: Promise<string> | undefined
function loadAvatar() {
  avatar ??= readFile(join(process.cwd(), "assets/images/avatar.png")).then(
    (data) => `data:image/png;base64,${data.toString("base64")}`
  )
  return avatar
}

export async function renderOgImage({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const titleSize = title.length > 80 ? 52 : title.length > 60 ? 60 : 72

  const layout = h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        // next/og's older satori sized boxes this way; newer satori defaults
        // to content-box, which adds the padding outside the image
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: colors.background,
        fontFamily: "Inter",
        color: colors.foreground,
        borderTop: `12px solid ${colors.primary}`,
      },
    },
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 24 } },
      eyebrow && h("div", { style: { fontSize: 30, color: colors.primary } }, eyebrow),
      h(
        "div",
        { style: { fontSize: titleSize, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" } },
        title
      )
    ),
    h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 28 } },
      h("img", { src: await loadAvatar(), width: 104, height: 104, alt: "", style: { borderRadius: 9999 } }),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 4 } },
        h("div", { style: { fontSize: 34 } }, "Willem Sleegers"),
        h("div", { style: { fontSize: 28, color: colors.muted } }, "willemsleegers.com")
      )
    )
  )

  const svg = await satori(layout as Parameters<typeof satori>[0], {
    ...ogImageSize,
    fonts: await loadFonts(),
  })
  return new Resvg(svg, { fitTo: { mode: "width", value: ogImageSize.width } }).render().asPng()
}
