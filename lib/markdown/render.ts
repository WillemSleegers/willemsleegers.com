/**
 * Renders a post's markdown (after the Quarto clean-up in quarto.ts) to an
 * HTML string, once, at build time. Site-specific markup (figures, code
 * blocks, folds, tables, post components) is added by rehypeSiteElements.
 * Interactivity (copy button, post components) is attached by small client
 * scripts that look for the data-* attributes set here.
 */

import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkRehype from "remark-rehype"
import rehypeRaw from "rehype-raw"
import rehypeKatex from "rehype-katex"
import rehypeStringify from "rehype-stringify"
import { toString } from "hast-util-to-string"
import { codeToHast } from "shiki"
import type { Element, ElementContent, Root, RootContent } from "hast"

import { IMAGE_DEFAULTS, SHIKI_CONFIG } from "../constants"
import { icon } from "../icons"
import { cn } from "../utils"
import { buttonVariants } from "../../src/lib/variants"
import { rehypeHeadingIds } from "./heading-ids"
import { loadInlineSvg } from "./inline-svg"

/** Components a post can place with <div data-component="...">. */
export const POST_COMPONENTS = ["counter"] as const

/** A section in a post's table of contents. */
export interface TocItem {
  id: string
  /** The heading's content; it can hold formulas and emphasis */
  html: string
  level: number
}

export async function renderPostMarkdown(markdown: string): Promise<{ html: string; toc: TocItem[] }> {
  const toc: TocItem[] = []
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true, footnoteBackContent })
    .use(rehypeRaw)
    .use(rehypeHeadingIds)
    .use(rehypeKatex)
    .use(rehypeCollectToc, toc)
    .use(rehypeSiteElements)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(markdown)
  return { html: String(file), toc }
}

type Parent = Root | Element

const raw = (value: string) => ({ type: "raw", value }) as unknown as ElementContent

const el = (
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[] = []
): Element => ({ type: "element", tagName, properties, children })

const classOf = (node: Element) => {
  const value = node.properties?.className
  return Array.isArray(value) ? value.map(String) : []
}

/**
 * The link from a footnote back to the text. The default is the character ↩,
 * which some phones show as an emoji. When the text refers to a footnote more
 * than once, the links after the first are numbered.
 */
function footnoteBackContent(_: number, rereferenceIndex: number): ElementContent[] {
  const arrow = raw(icon("undo", { class: "inline h-4 w-4" }))
  if (rereferenceIndex === 1) return [arrow]
  return [arrow, el("sup", {}, [{ type: "text", value: String(rereferenceIndex) }])]
}

/** Adds the post's sections (h2) and subsections (h3) to `toc`. */
function rehypeCollectToc(toc: TocItem[]) {
  const stringifier = unified().use(rehypeStringify)
  return (tree: Root) => {
    const visit = (node: Root | RootContent) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
        // The heading above the footnotes is only for screen readers
        if (classOf(node).includes("sr-only")) return
        toc.push({
          id: String(node.properties.id),
          html: stringifier.stringify({ type: "root", children: node.children }),
          level: Number(node.tagName[1]),
        })
        return
      }
      if ("children" in node) node.children.forEach(visit)
    }
    visit(tree)
  }
}

function rehypeSiteElements() {
  return async (tree: Root) => {
    await transformChildren(tree)
  }
}

/**
 * Walks the tree, replacing nodes in place. A transform returns the node(s)
 * that take the original's place, or null to drop it.
 */
async function transformChildren(parent: Parent) {
  const next: RootContent[] = []
  for (const child of parent.children) {
    if (child.type !== "element") {
      next.push(child)
      continue
    }
    const result = await transformElement(child)
    if (result === null) continue
    next.push(...(Array.isArray(result) ? result : [result]))
  }
  parent.children = next as typeof parent.children
}

async function transformElement(
  node: Element
): Promise<Element | ElementContent | ElementContent[] | null> {
  switch (node.tagName) {
    case "img":
      return transformImg(node)
    case "pre":
      return transformPre(node)
    case "details":
      return transformDetails(node)
    case "div":
      if (node.properties?.dataComponent !== undefined) return transformComponent(node)
      break
    case "code":
      // Code blocks are handled by transformPre; this is inline code
      if (classOf(node).length === 0) node.properties.className = ["not-prose", "bg-muted", "p-1", "rounded"]
      return node
    case "figure":
      node.properties.className = ["not-prose", "my-6"]
      nameImageByCaption(node)
      break
    case "figcaption":
      node.properties.className = ["text-center", "text-sm", "text-muted-foreground", "mt-2"]
      break
    case "table":
      node.properties.className = ["whitespace-nowrap", "max-w-fit", "mx-auto"]
      await transformChildren(node)
      return el("div", { className: ["overflow-auto"], dataScrollBox: "Table" }, [node])
  }
  await transformChildren(node)
  return node
}

/** Quarto writes a figure's fig-alt as data-fig-alt. */
const altText = ({ properties: { alt, dataFigAlt } }: Element) =>
  [alt, dataFigAlt].find((text): text is string => typeof text === "string" && text !== "")

/** An image without alt text of its own is named by its figure's caption. */
function nameImageByCaption(figure: Element) {
  const child = (tagName: string) =>
    figure.children.find((node): node is Element => node.type === "element" && node.tagName === tagName)
  const image = child("img")
  const caption = child("figcaption")
  if (image && caption && !altText(image)) image.properties.alt = toString(caption).replace(/\s+/g, " ").trim()
}

async function transformImg(node: Element) {
  const src = node.properties?.src
  if (typeof src !== "string" || src === "") return null
  const alt = altText(node)

  // svglite plots are inlined so their colours and font follow the site theme
  const svg = await loadInlineSvg(src, alt)
  if (svg) {
    const box = el(
      "span",
      {
        className: [
          "block",
          "overflow-x-auto",
          "[&_svg]:mx-auto",
          "[&_svg]:max-w-none",
          "[&_svg]:h-auto",
          "[&_svg]:cursor-zoom-in",
          "[&_text]:fill-foreground",
        ],
        dataScrollBox: "Figure",
      },
      [raw(svg)]
    )
    // Like the copy button, it shows on hover and focus. On a phone, a tap on
    // the plot does the same (figure-enlarge.ts).
    const button = `<button type="button" data-figure-enlarge aria-label="Enlarge figure" class="${cn(buttonVariants({ variant: "ghost", size: "icon" }), "absolute top-0 right-0 bg-background opacity-0 group-hover:opacity-100 focus-visible:opacity-100")}">${icon("maximize")}</button>`
    return el("span", { className: ["group", "relative", "block"], dataFigure: "" }, [box, raw(button)])
  }

  return el("img", {
    src,
    alt: alt ?? "",
    className: ["rounded", "mx-auto"],
    // With height: auto from Tailwind, this caps the width at 800px
    width: IMAGE_DEFAULTS.POST_WIDTH,
    height: IMAGE_DEFAULTS.POST_HEIGHT,
    loading: "lazy",
    decoding: "async",
  })
}

async function transformPre(node: Element) {
  const code = node.children.find(
    (child): child is Element => child.type === "element" && child.tagName === "code"
  )
  if (!code) return node
  const text = toString(code)

  // Only code blocks with a language get highlighting. Indented code blocks
  // (e.g. R output) have no class and render plain.
  const language = classOf(code)
    .map((name) => name.match(/^language-(\w+)$/)?.[1])
    .find(Boolean)

  if (!language) {
    return el(
      "pre",
      { className: ["not-prose", "bg-muted", "rounded-md", "p-4", "overflow-x-auto", "my-4", "text-sm"], dataScrollBox: "Output" },
      [el("code", {}, [{ type: "text", value: text }])]
    )
  }

  const highlighted = await codeToHast(text, {
    lang: language,
    themes: SHIKI_CONFIG.themes,
    colorReplacements: SHIKI_CONFIG.colorReplacements,
  })

  return codeBlock(highlighted.children as ElementContent[], language)
}

/** Highlighted code with a language label and a copy button (code-copy.ts). */
function codeBlock(pre: ElementContent[], language: string) {
  const button = `<button type="button" data-copy-button class="peer relative inline-flex h-8 w-8 items-center justify-center rounded-md opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-accent hover:text-accent-foreground">${icon("copy", { class: "h-4 w-4 group-data-copied:hidden" })}${icon("check", { class: "hidden h-4 w-4 text-green-600 group-data-copied:block" })}<span class="sr-only" data-copy-label>Copy code</span></button>`
  const tooltip = `<span role="presentation" class="pointer-events-none absolute right-0 top-full mt-1 whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground opacity-0 transition-opacity peer-hover:opacity-100 peer-focus-visible:opacity-100"><span class="group-data-copied:hidden">Copy code</span><span class="hidden group-data-copied:inline">Copied!</span></span>`

  return el("div", { className: ["group", "relative", "my-4"], dataCodeBlock: "" }, [
    el("div", { className: ["absolute", "right-2", "top-2", "z-10", "flex", "items-center", "gap-2"] }, [
      el(
        "span",
        {
          className: [
            "text-xs",
            "font-medium",
            "text-muted-foreground",
            "bg-muted",
            "px-2",
            "py-1",
            "rounded",
            "opacity-0",
            "group-hover:opacity-100",
            "transition-all",
            "duration-200",
          ],
        },
        [{ type: "text", value: language.toUpperCase() }]
      ),
      el("span", { className: ["relative"] }, [raw(button + tooltip)]),
    ]),
    el("div", {}, pre),
  ])
}

/**
 * Quarto's code-fold <details> keeps its native behaviour, so folded code is
 * in the HTML and opening it needs no JavaScript; code-fold.ts animates it.
 * Any other <details> is dropped, as on the Next site; no post has one
 * (Dec 2026). Render it here before a post uses one, or its content
 * disappears.
 */
async function transformDetails(node: Element) {
  if (!classOf(node).includes("code-fold")) return null
  await transformChildren(node)

  const content = node.children.filter((child) => {
    if (child.type === "text") return child.value.trim() !== ""
    return !(child.type === "element" && child.tagName === "summary")
  })

  const summary = el(
    "summary",
    {
      className: [
        "focus-pad",
        "flex",
        "w-fit",
        "cursor-pointer",
        "list-none",
        "items-center",
        "gap-2",
        "text-sm",
        "font-medium",
        "transition-colors",
        "hover:text-primary",
        "[&::-webkit-details-marker]:hidden",
      ],
    },
    [
      raw(
        icon("triangle", {
          size: 10,
          class:
            "transition-transform duration-200 fill-primary stroke-primary rotate-90 group-[[open]:not([data-closing])]/fold:rotate-180",
        })
      ),
      el("span", {}, [{ type: "text", value: "Code" }]),
    ]
  )

  return el(
    "details",
    {
      className: ["group/fold", "not-prose", "my-4"],
      open: node.properties.open ? true : undefined,
      dataCodeFold: "",
    },
    // Padding, not margin, so code-fold.ts can animate the whole gap
    [summary, el("div", { className: ["pt-2"], dataFoldContent: "" }, content)]
  )
}

/**
 * A post component is mounted by post-components.ts. The server renders its
 * initial state so the page doesn't jump when the script runs.
 */
function transformComponent(node: Element) {
  const name = String(node.properties.dataComponent)
  if (!(POST_COMPONENTS as readonly string[]).includes(name)) {
    throw new Error(
      `Unknown data-component "${name}". Known components: ${POST_COMPONENTS.join(", ")}`
    )
  }
  if (name === "counter") {
    node.children = [
      el("p", { className: ["not-prose", "my-6", "text-center", "text-5xl", "font-bold", "tabular-nums"] }, [
        { type: "text", value: "0" },
      ]),
    ]
  }
  return node
}
