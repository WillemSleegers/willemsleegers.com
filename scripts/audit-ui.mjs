// Checks that the built site looks the same everywhere: focus outlines,
// panels, page widths, titles, text, dates, tags, plots and the phone
// navigation.
//
// Opens each page in dist/ in headless Chrome, focuses every visible link,
// button, input and summary, measures the page, and fails when something
// breaks the rules below. Run `pnpm build` first, then `pnpm audit:ui`.
//
// The focus rules (see the focus styles in src/styles/globals.css):
// - the outline is solid, 2px wide, 2px from the element, in the ring colour
// - corners are 8px (rounded-md) or 16px (rounded-2xl, the cards); text links
//   (focus-pad, and links in post text) have 4px, because their outlines are
//   about half a button's height
// - a focus-pad link is not display: inline, so its outline is as tall as
//   the line (use linkVariants from src/lib/variants.ts)
// - nothing animates on focus: no transition on padding or corners that
//   change when the element is focused
// - focusable elements next to each other on one line (the header, a row of
//   buttons, pagination) have outlines of the same height and the same top
//   edge, and their text sits on the same baseline; links in post text are
//   left out, since they sit in running text (navigation inside a post, such
//   as the links to the parts of a series, is included)
// - a link that wraps a heading (a card) has the same padding on all four
//   sides, so its outline is as far from the content at the sides as above and
//   below
// The panel rule: every panel (a box with rounded corners of 10px or more
// and a border, a background or a shadow, such as the landing page's cards,
// the blog's tag box and a post's table of contents) has the same background,
// border, corners, shadow and padding on every page (use panelClass from
// src/lib/variants.ts). Rounded images and pills are not panels.
// The page rules, checked at desktop, small laptop, tablet and phone width:
// - the header and main content of every page start and end at the same
//   place as the landing page's (use pageWidthClass); the page title
//   starts at that left edge, and the header's last button ends at the right
//   edge
// - every page title looks the same (use pageTitleClass); the name on the
//   landing page is the exception
// - post text and other running text has one size and colour
// - the title is also in the browser tab's title
// - on a phone, the portrait starts at the left edge
// - the blog and tag pages list at most POSTS_PER_PAGE posts; beside a full
//   list, the tag box ends where the last post ends
// - every date is written like "Jan 5, 2026" (use formatDate)
// - every tag under a post's title looks the same and has a background, so it
//   reads as a tag (use badgeClass); every link in a list of tags looks the
//   same (use TagList)
// - every contact link looks the same (use ContactLinks), and no link is only
//   an icon, except the link from a footnote back to the text
// - every link from a footnote back to the text shows an icon, not a text arrow,
//   which some phones show as an emoji
// The hover rule: all cards (projects, apps and posts) get the same background
// on hover, don't stick out past the list they are in, and their titles keep
// their colour. Links in the navigation and a post's table of contents darken
// instead of turning green, which marks the current section or tag.
// The navigation rule: on a phone, the navigation links are on one row that
// starts in line with the logo, and each is fully visible and at least 44px
// high.
// The skip link rule: on every page, the first press of Tab shows a link that
// was off the screen, and following it with Enter moves past the header, so the
// next Tab doesn't land in the navigation.
// The overflow rule: at the same narrower widths no page is wider than the screen, so
// nothing is cut off or scrolls sideways (code blocks and tables that scroll
// inside their own box are fine).
// The accessibility rule: axe finds no violations on any page, in light and
// dark mode, and on a phone, where tables and plots scroll sideways. Axe can't
// judge everything, such as the contrast of text inside a plot; what it is
// unsure about is not reported.
// The plot rule: every plot in a post is an svglite SVG inside the page, all its
// colours are theme variables, so it follows dark mode, and it has a caption or
// alt text (see .claude/skills/site-figures/SKILL.md). Plots made another way
// are shown as an image with a fixed white background or font; a colour that
// isn't in COLOR_MAP in lib/markdown/inline-svg.ts stays the same in dark mode.
// The enlarge rule: every plot in a post has a button that opens it in a dialog,
// as does a click on the plot. The dialog fits on the screen and shows the whole
// plot, larger than in the post at desktop width (unless it already fills the
// screen's height), and it has a close button. Nothing in it has a focus outline
// until Tab is pressed.
// The table of contents rule: a post with at least TOC_SECTIONS sections and
// TOC_WORDS words has a table of contents (toc: true in the .qmd, then render
// it). If one part of a series needs one, all its parts do. It lists all
// sections and subsections by the names they have in the post.
// Focus outlines, panels and hover are checked in a 1280px-wide window.
// Elements that opt out with outline-none / outline-hidden (menu items,
// search results, the search input) are skipped: they show a background
// highlight instead.
//
// Uses the installed Google Chrome; set CHROME_PATH to use another browser.

import { spawn } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { extname, join, relative } from "node:path"
import { POSTS_PER_PAGE } from "../lib/constants.ts"

const DIST = "dist"
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8")
const LANDING = "index.html"
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const CONTROL_RADII = new Set(["8px", "16px"])
const TEXT_LINK_RADIUS = "4px"
const TABS = 4
const DESKTOP_WIDTH = 1280
// The narrowest phones, and a 1280px-wide window zoomed in to 400%, which WCAG
// asks pages to support; most phones are 360-430px wide
const PHONE_WIDTH = 320
// The widths where the layout changes: the table of contents beside a post and
// the wide search button (1024px), the full navigation (768px), and a phone
const NARROWER_WIDTHS = [1024, 768, PHONE_WIDTH]
// From this length on, readers get a table of contents to find a section
const TOC_SECTIONS = 5
const TOC_WORDS = 1000
// Outline heights and paddings may differ by this much (sub-pixel rounding)
const TOLERANCE = 1

// Runs in the page: how long a post is, whether its table of contents matches
// its headings, and which posts are next to it in its series. Only
// running text counts, not code, output, tables, figures, formulas or footnotes.
const lengthProbe = () => {
  const article = document.querySelector("main article")
  if (!article) return null
  const text = article.cloneNode(true)
  for (const el of text.querySelectorAll("header, nav, pre, details, table, figure, .katex, .footnotes, .sr-only, script, style")) el.remove()
  const name = (el) => el.textContent.trim().replace(/\s+/g, " ")
  const headings = [...article.querySelectorAll("h2:not(.sr-only), h3")].map((heading) => ({ id: heading.id, name: name(heading) }))
  const wrong = [...document.querySelectorAll("nav[data-toc]")].flatMap((nav) => {
    const links = [...nav.querySelectorAll("a")].map((link) => ({ id: decodeURIComponent(link.hash.slice(1)), name: name(link) }))
    return [
      ...links.filter((link) => !headings.some(({ id }) => id === link.id)).map((link) => `table of contents links to "${link.name}", which is not on the page`),
      ...headings.filter((heading) => !links.some(({ id }) => id === heading.id)).map((heading) => `table of contents misses the section "${heading.name}"`),
      ...links.flatMap((link) => {
        const heading = headings.find(({ id }) => id === link.id)
        return heading && heading.name !== link.name ? [`table of contents calls the section "${heading.name}" "${link.name}"`] : []
      }),
    ]
  })
  return {
    wrong: [...new Set(wrong)],
    sections: text.querySelectorAll("h2").length,
    words: text.textContent.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length,
    hasToc: Boolean(document.querySelector("nav[data-toc] a")),
    series: [...article.querySelectorAll('a[rel="prev"], a[rel="next"]')].map((link) => `${new URL(link.href).pathname.slice(1)}.html`),
  }
}

// Runs in the page: finds a post's plots and what is wrong with them. Colours are
// read from the markup, since computed styles no longer show the variables.
const plotProbe = () => {
  const describe = (el, found) => ({ tag: el.localName, cls: "", text: name(el).slice(0, 60), found })
  const name = (el) =>
    (el.getAttribute("aria-label") || el.getAttribute("alt") || el.closest("figure")?.querySelector("figcaption")?.textContent || "").trim()
  const plots = [...document.querySelectorAll('svg:has(.svglite), img[src*="/figures/"]')]
  const failures = []
  for (const plot of plots) {
    if (!name(plot)) failures.push(describe(plot, ["plot has no caption or alt text (set fig-cap or fig-alt)"]))
    if (plot.localName === "img") {
      const file = decodeURI(plot.getAttribute("src")).split("/").slice(-2).join("/")
      failures.push(describe(plot, [`plot is not an svglite SVG, so it doesn't follow the site's font and dark mode: ${file}`]))
      continue
    }
    const css = [
      ...[...plot.querySelectorAll("style")].map((el) => el.textContent),
      ...[...plot.querySelectorAll("[style]")].map((el) => el.getAttribute("style")),
      ...["fill", "stroke", "stop-color"].flatMap((attribute) =>
        [...plot.querySelectorAll(`[${attribute}]`)].map((el) => `${attribute}: ${el.getAttribute(attribute)}`)
      ),
    ].join(";")
    const colors = [...css.matchAll(/(?:^|[\s;{])(?:fill|stroke|stop-color|color)\s*:\s*([^;}]+)/g)].map((match) => match[1].trim())
    const fixed = new Set(colors.filter((color) => !/var\(--|^(none|inherit|currentcolor|transparent)$|^url\(/i.test(color)))
    for (const color of fixed) failures.push(describe(plot, [`plot colour ${color} doesn't adapt to dark mode (add it to COLOR_MAP)`]))
  }
  return { count: plots.length, failures }
}

// Runs in the page: enlarges each plot in the post, with its button and with a
// click on the plot itself, and measures it in the dialog
const enlargeProbe = ({ larger }) => {
  const failures = []
  for (const plot of document.querySelectorAll("article svg:has(.svglite)")) {
    const text = (plot.getAttribute("aria-label") || plot.closest("figure")?.querySelector("figcaption")?.textContent || "").trim().slice(0, 60)
    const fail = (problem) => failures.push({ tag: "svg", cls: "", text, found: [problem] })
    const button = plot.closest("[data-figure]")?.querySelector("button[data-figure-enlarge]")
    if (!button) {
      fail("plot has no button to enlarge it")
      continue
    }
    for (const [target, how] of [[button, "its button"], [plot, "a click on it"]]) {
      target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))
      const dialog = document.querySelector("dialog[open]")
      if (!dialog) {
        fail(`plot is not enlarged by ${how}`)
        continue
      }
      if (getComputedStyle(document.activeElement).outlineStyle !== "none") fail("the dialog opens with a focus outline")
      const shown = dialog.querySelector("svg:has(.svglite)")?.getBoundingClientRect()
      const box = dialog.getBoundingClientRect()
      if (!shown?.width) fail("the dialog doesn't show the plot")
      else {
        if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) fail("the dialog doesn't fit on the screen")
        if (shown.left < box.left || shown.top < box.top || shown.right > box.right || shown.bottom > box.bottom) fail("the dialog doesn't show the whole plot")
        // A tall plot can already be as high as the screen in the post
        const fillsScreen = shown.height > 0.8 * innerHeight
        if (larger && !fillsScreen && shown.width <= plot.getBoundingClientRect().width) fail("the plot is not larger in the dialog")
      }
      dialog.querySelector('button[aria-label="Close"]')?.click()
      if (dialog.open) {
        fail("the dialog has no working close button")
        dialog.close()
      }
    }
  }
  return failures
}

// Runs in the page: focuses each element and records what its outline looks like
const probe = () => {
  const ring = (() => {
    const el = document.createElement("div")
    el.style.color = "var(--color-ring)"
    document.body.append(el)
    const color = getComputedStyle(el).color
    el.remove()
    return color
  })()
  // Baseline of an element's first visible line of text. The line's box is measured,
  // and the baseline found from where the font puts it within that box, which
  // a zero-size inline-block (it sits on the baseline) shows.
  const ratios = new Map()
  const baselineRatio = (family) => {
    if (!ratios.has(family)) {
      const probe = document.createElement("div")
      probe.style.cssText = `position:absolute;top:0;left:0;font-family:${family};font-size:100px`
      probe.innerHTML = '<span>x</span><span style="display:inline-block;width:0;height:0"></span>'
      document.body.append(probe)
      const text = probe.firstChild.getBoundingClientRect()
      const marker = probe.lastChild.getBoundingClientRect()
      probe.remove()
      ratios.set(family, (text.bottom - marker.top) / text.height)
    }
    return ratios.get(family)
  }
  const baseline = (el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      if (!node.textContent.trim()) continue
      if (node.parentElement.closest(".sr-only")) continue // read out, not shown
      const range = document.createRange()
      range.selectNodeContents(node)
      // The first line only: a wrapped title's box covers all its lines
      const rect = [...range.getClientRects()].find((r) => r.width >= 2)
      if (!rect) continue
      return rect.bottom - baselineRatio(getComputedStyle(node.parentElement).fontFamily) * rect.height
    }
    return null
  }
  const selector = 'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])'
  const results = []
  for (const el of document.querySelectorAll(selector)) {
    if (el.closest("[inert],[hidden],dialog:not([open])")) continue
    const box = el.getBoundingClientRect()
    if (!box.width || !box.height) continue
    const before = getComputedStyle(el)
    const start = { padding: before.paddingLeft, radius: before.borderRadius }
    const transition = before.transitionProperty
    const animated = before.transitionDuration.split(",").some((d) => parseFloat(d) > 0)
    el.focus({ preventScroll: true })
    if (document.activeElement !== el) continue // inside a closed <details>
    const after = getComputedStyle(el)
    const focused = el.getBoundingClientRect()
    const region = el.closest("header, main, aside, dialog")
    results.push({
      text: (el.innerText || el.getAttribute("aria-label") || el.value || "").trim().replace(/\s+/g, " ").slice(0, 40),
      tag: el.tagName.toLowerCase(),
      cls: typeof el.className === "string" ? el.className : "",
      focusPad: el.classList.contains("focus-pad"),
      // Matches the focus-pad selectors in globals.css
      textLink: el.matches("a:not([class]), a.data-footnote-backref, .focus-pad"),
      focusVisible: el.matches(":focus-visible"),
      outlineStyle: after.outlineStyle,
      outlineColor: after.outlineColor,
      outlineWidth: after.outlineWidth,
      outlineOffset: after.outlineOffset,
      radius: after.borderRadius,
      display: after.display,
      changes: [start.padding !== after.paddingLeft && "padding", start.radius !== after.borderRadius && "border-radius"].filter(Boolean),
      transition: animated ? transition : "none",
      ring,
      // For the same-line rule
      region: region ? region.tagName.toLowerCase() + [...document.querySelectorAll(region.tagName)].indexOf(region) : "body",
      inText: el.closest(".prose") !== null && !el.closest(".prose nav"),
      top: focused.top,
      bottom: focused.bottom,
      baseline: baseline(el),
      height: focused.height,
      // For the panel rule
      panel: el.querySelector("h1, h2, h3, h4, h5, h6") !== null,
      padding: [after.paddingTop, after.paddingRight, after.paddingBottom, after.paddingLeft].map(parseFloat),
    })
    el.blur()
  }
  const panels = []
  for (const el of document.body.querySelectorAll("*")) {
    if (el.closest("[inert],[hidden],dialog:not([open])") || el.tagName === "IMG") continue
    const box = el.getBoundingClientRect()
    if (box.width < 120 || box.height < 48) continue
    const style = getComputedStyle(el)
    const radius = parseFloat(style.borderTopLeftRadius)
    if (radius < 10 || radius >= box.height / 2) continue // square, or a pill or circle
    const bordered = ["Top", "Right", "Bottom", "Left"].every((side) => parseFloat(style[`border${side}Width`]) > 0)
    const filled = style.backgroundColor !== "rgba(0, 0, 0, 0)"
    const shadowed = style.boxShadow !== "none"
    if (!bordered && !filled && !shadowed) continue
    panels.push({
      text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40),
      tag: el.tagName.toLowerCase(),
      cls: typeof el.className === "string" ? el.className : "",
      signature: [
        `background ${style.backgroundColor}`,
        `border ${bordered ? `${style.borderTopWidth} ${style.borderTopColor}` : "none"}`,
        `corners ${style.borderRadius}`,
        `shadow ${style.boxShadow}`,
        `padding ${style.padding}`,
      ].join(", "),
    })
  }
  return { results, panels }
}

function problems(r) {
  const found = []
  if (/\boutline-(none|hidden)\b/.test(r.cls)) return found
  if (!r.focusVisible) return found
  if (r.outlineStyle !== "solid") found.push(`outline style is ${r.outlineStyle}`)
  if (r.outlineColor !== r.ring) found.push(`outline colour ${r.outlineColor}, not the ring colour ${r.ring}`)
  if (r.outlineWidth !== "2px") found.push(`outline width ${r.outlineWidth}`)
  if (r.outlineOffset !== "2px") found.push(`outline offset ${r.outlineOffset}`)
  if (r.textLink && r.radius !== TEXT_LINK_RADIUS) found.push(`text link corner radius ${r.radius}, not ${TEXT_LINK_RADIUS}`)
  if (!r.textLink && !CONTROL_RADII.has(r.radius)) found.push(`corner radius ${r.radius}`)
  if (r.focusPad && r.display === "inline") found.push("focus-pad link is display: inline (use linkVariants)")
  const animates = r.changes.filter((p) => r.transition === "all" || r.transition.includes(p))
  if (animates.length) found.push(`${animates.join(" and ")} animate on focus (transition: ${r.transition})`)
  if (r.panel && Math.max(...r.padding) - Math.min(...r.padding) > TOLERANCE)
    found.push(`uneven padding around a panel link (top right bottom left: ${r.padding.join(" ")})`)
  return found
}

// Elements in the same region that share a line (their boxes overlap
// vertically by more than half the smaller one) must have the same height and
// the same top edge
function lineProblems(results) {
  const found = []
  const candidates = results.filter((r) => r.focusVisible && !r.inText && !/\boutline-(none|hidden)\b/.test(r.cls))
  const sameLine = (a, b) =>
    a.region === b.region &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) / 2
  const spread = (values) => Math.max(...values) - Math.min(...values)
  const done = new Set()
  for (const r of candidates) {
    if (done.has(r)) continue
    const line = candidates.filter((o) => sameLine(r, o))
    line.forEach((o) => done.add(o))
    const name = (o) => `"${o.text || o.tag}"`
    const text = line.map((o) => o.text || o.tag).join(" | ").slice(0, 60)
    if (spread(line.map((o) => o.height)) > TOLERANCE) {
      const list = line.map((o) => `${name(o)} ${Math.round(o.height)}px`).join(", ")
      found.push({ ...r, text, found: [`outlines on one line differ in height: ${list}`] })
    }
    if (spread(line.map((o) => o.top)) > TOLERANCE) {
      const list = line.map((o) => `${name(o)} at ${o.top.toFixed(1)}px`).join(", ")
      found.push({ ...r, text, found: [`outlines on one line are not aligned: ${list}`] })
    }
    const withText = line.filter((o) => o.baseline !== null)
    if (withText.length > 1 && spread(withText.map((o) => o.baseline)) > TOLERANCE) {
      const list = withText.map((o) => `${name(o)} at ${o.baseline.toFixed(1)}px`).join(", ")
      found.push({ ...r, text, found: [`text on one line is not on the same baseline: ${list}`] })
    }
  }
  return found
}

// Runs in the page below desktop width: lists elements that stick out past the
// right edge of the screen (the outermost ones; their children stick out too)
const overflowProbe = () => {
  const width = document.documentElement.clientWidth
  // Clipped by an ancestor that scrolls or hides its overflow (a code block)
  const clipped = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      if (getComputedStyle(a).overflowX !== "visible") return a.getBoundingClientRect().right <= width + 1
    }
    return false
  }
  const wide = []
  if (document.documentElement.scrollWidth > width) {
    for (const el of document.body.querySelectorAll("*")) {
      if (el.getBoundingClientRect().right <= width + 1) continue
      if (wide.some((w) => w.contains(el)) || clipped(el)) continue
      wide.push(el)
    }
  }
  return wide.map((el) => ({
    tag: el.tagName.toLowerCase(),
    cls: typeof el.className === "string" ? el.className : "",
    text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40),
    right: Math.round(el.getBoundingClientRect().right),
    width,
  }))
}

// Runs in the page, at every width: where the header and main content start
// and end, and what the page's title, text, dates, tags and links look like
const pageProbe = () => {
  const visible = (el) => el.getClientRects().length > 0 && !el.closest("[inert],[hidden],dialog:not([open])")
  const colour = (value) => {
    const el = document.createElement("div")
    el.style.color = value
    document.body.append(el)
    const computed = getComputedStyle(el).color
    el.remove()
    return computed
  }
  const describe = (el) => ({
    tag: el.tagName.toLowerCase(),
    cls: typeof el.className === "string" ? el.className : "",
    text: (el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40),
  })
  const edges = (el) => {
    if (!el) return null
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    return [box.left + parseFloat(style.paddingLeft), box.right - parseFloat(style.paddingRight)].map(Math.round)
  }
  const h1 = document.querySelector("h1")
  const title = h1 && getComputedStyle(h1)
  const first = (selector) => document.querySelector(selector)
  return {
    edges: {
      header: edges(first("body > header > :first-child")),
      main: edges(first("main")),
    },
    // The right edge of the header's last button
    headerEnd: Math.round(Math.max(...[...document.querySelectorAll("body > header button")].filter(visible).map((el) => el.getBoundingClientRect().right))),
    portrait: ((el) => el && Math.round(el.getBoundingClientRect().left))(first('main img[alt*="Willem"]')),
    title: h1 && {
      ...describe(h1),
      left: Math.round(h1.getBoundingClientRect().left),
      inTab: document.title.includes(h1.innerText.trim()),
      signature: `${title.fontSize} ${title.fontWeight}, spacing ${title.letterSpacing}, line ${title.lineHeight}, ${title.textAlign}, ${title.color}`,
    },
    // On a blog page, where the list of posts and the tag box beside it end
    columnEnds: (() => {
      const cards = [...document.querySelectorAll("main li > a:has(time)")]
      const tags = document.querySelector('main aside nav[aria-label="Tags"]')
      if (!tags || !cards.length) return null
      const [list, box] = [cards.at(-1).getBoundingClientRect(), tags.getBoundingClientRect()]
      return { posts: cards.length, sideBySide: box.left >= list.right, list: Math.round(list.bottom), tags: Math.round(box.bottom) }
    })(),
    textColour: colour("color-mix(in oklab, var(--color-foreground) 80%, transparent)"),
    paragraphs: [...document.querySelectorAll(".prose p")]
      .filter((el) => visible(el) && !el.closest(".not-prose"))
      .map((el) => ({ ...describe(el), colour: getComputedStyle(el).color, size: getComputedStyle(el).fontSize })),
    dates: [...document.querySelectorAll("time")].filter(visible).map(describe),
    tags: [...document.querySelectorAll('a[href^="/tags/"]:not([aria-current])')].filter((el) => visible(el) && !el.closest('nav[aria-label="pagination"]')).map((el) => {
      const style = getComputedStyle(el)
      return {
        ...describe(el),
        // Under a post's title, rather than in a list of all tags
        badge: Boolean(el.closest('ul[aria-label="Tags"]')),
        background: style.backgroundColor,
        signature: `${style.fontSize} ${style.fontWeight}, ${style.color}, background ${style.backgroundColor}, padding ${style.padding}, corners ${style.borderRadius}`,
      }
    }),
    contactLinks: [...document.querySelectorAll("main a[href]")]
      .filter((el) => visible(el) && !el.closest(".prose") && el.matches('[href^="mailto:"], [href*="linkedin.com/in/"], [href*="bsky.app/profile/"], [href="https://github.com/willemsleegers"]'))
      .map((el) => {
        const style = getComputedStyle(el)
        return { ...describe(el), signature: `${style.fontSize} ${style.fontWeight}, ${style.color}, background ${style.backgroundColor}, border ${style.borderTopWidth}, padding ${style.padding}` }
      }),
    iconLinks: [...document.querySelectorAll("a[href]")]
      .filter((el) => visible(el) && !el.matches("[data-footnote-backref]") && !el.innerText.trim() && el.querySelector("svg"))
      .map(describe),
    textBackLinks: [...document.querySelectorAll("a[data-footnote-backref]")].filter((el) => !el.querySelector("svg") || /\p{S}/u.test(el.textContent)).map(describe),
  }
}

// Runs in the page at phone width: checks that every navigation link can be
// seen and tapped
const navProbe = () => {
  const textLeft = (el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    return Math.min(...[...range.getClientRects()].filter((rect) => rect.width >= 2).map((rect) => rect.left))
  }
  const links = [...document.querySelectorAll("body > header nav a")].filter((el) => el.getClientRects().length > 0 && !el.closest("[inert]"))
  if (links.length === 0) return ["no links are shown"]
  const found = []
  for (const link of links) {
    const box = link.getBoundingClientRect()
    const name = `"${link.innerText.trim()}"`
    if (box.left < 0 || box.right > innerWidth) found.push(`${name} is cut off`)
    if (box.height < 44) found.push(`${name} is ${Math.round(box.height)}px high, under the 44px of a tap target`)
  }
  if (Math.abs(textLeft(links[0]) - textLeft(document.querySelector("body > header a"))) > 1) found.push("the first link does not line up with the logo")
  if (new Set(links.map((link) => Math.round(link.getBoundingClientRect().top))).size > 1) found.push("the links are not on one row")
  return found
}

// Run in the page after each key press of the skip link check: what has focus,
// and whether it is on the screen
const focusProbe = () => {
  const el = document.activeElement
  const box = el.getBoundingClientRect()
  return {
    tag: el.tagName.toLowerCase(),
    text: el.innerText.trim().replace(/\s+/g, " ").slice(0, 40),
    toContent: el.matches('a[href^="#"]') && document.querySelector(el.getAttribute("href"))?.querySelector("main") != null,
    onScreen: box.top >= 0 && box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight,
    inHeader: el.closest("body > header") !== null,
  }
}
const skipLinkShown = () => {
  const el = document.querySelector("body a[href]")
  return el.getBoundingClientRect().bottom > 0
}

// Runs in the page once axe is loaded. The theme is switched as theme.ts does it,
// without colour transitions, so no colour is measured halfway. Only colours
// depend on the theme, and highlighted code (thousands of coloured words) has
// the same colours at every width, so neither is checked twice.
const axeProbe = async ({ dark = false, phone = false }) => {
  const still = document.createElement("style")
  still.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.append(still)
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
  const { violations } = await axe.run(
    { include: [["html"]], exclude: phone ? [[".shiki code"]] : [] },
    { resultTypes: ["violations"], ...(dark && { runOnly: ["color-contrast"] }) }
  )
  document.documentElement.classList.remove("dark")
  document.documentElement.style.colorScheme = "light"
  getComputedStyle(document.body).getPropertyValue("color")
  still.remove()
  return violations.flatMap(({ id, help, nodes }) =>
    nodes.map(({ target, any, all, none }) => {
      const el = document.querySelector(target.at(-1))
      return {
        tag: el?.tagName.toLowerCase() ?? "?",
        cls: el?.getAttribute("class") ?? "",
        text: (el?.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40),
        problem: `axe ${id}: ${help} (${[...any, ...all, ...none][0]?.message ?? ""})`,
      }
    })
  )
}

// Presses the keys a keyboard user would, on a page nothing has focus on yet
async function skipLinkProblems(tab) {
  const shown = await tab.run(skipLinkShown)
  await tab.press("Tab")
  const link = await tab.run(focusProbe)
  if (!link.toContent) return [`the first Tab lands on <${link.tag}> "${link.text}", not on a link to the content`]
  const found = []
  if (shown) found.push("shown before it has focus")
  if (!link.onScreen) found.push("not on the screen when it has focus")
  await tab.press("Enter")
  await tab.press("Tab")
  const next = await tab.run(focusProbe)
  if (next.inHeader) found.push(`the Tab after following it lands in the header, on "${next.text}"`)
  return found
}

// Run in the page before and after the mouse moves over the first card:
// where it is, and what it and its title look like
const HEADING_LINK = "main a:has(h2, h3)"
const headingLinkProbe = async (selector) => {
  const el = document.querySelector(selector)
  if (!el) return null
  el.scrollIntoView({ block: "center" })
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished))
  const box = el.getBoundingClientRect()
  const heading = el.querySelector("h2, h3")
  return {
    tag: "a",
    cls: el.className,
    text: heading.innerText.trim().slice(0, 40),
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    hovered: el.matches(":hover"),
    title: getComputedStyle(heading).color,
    sticksOut: box.width > el.parentElement.getBoundingClientRect().width + 1,
    signature: `background ${getComputedStyle(el).backgroundColor}, title ${getComputedStyle(heading).textDecorationLine}`,
  }
}

// Run in the page before and after the mouse moves over a navigation link or a
// link in a post's table of contents
const MENU_LINKS = ["body > header nav a", "[data-toc-link]:not([data-active])"]
const menuLinkProbe = async (selector) => {
  const el = [...document.querySelectorAll(selector)].find((e) => e.getClientRects().length > 0 && !e.closest("[inert]"))
  if (!el) return null
  scrollTo(0, 0) // the card check may have scrolled the header out of view
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await Promise.allSettled(el.getAnimations().map((a) => a.finished))
  const box = el.getBoundingClientRect()
  const green = document.createElement("div")
  green.style.color = "var(--color-primary)"
  document.body.append(green)
  const primary = getComputedStyle(green).color
  green.remove()
  const { color } = getComputedStyle(el)
  return { tag: "a", cls: el.className, text: el.innerText.trim().slice(0, 40), x: box.left + 5, y: box.top + box.height / 2, hovered: el.matches(":hover"), color, primary }
}

// The page rules, for one page at one width
function pageProblems(p, width, landing) {
  const found = []
  const add = (el, problem) => found.push({ tag: "page", cls: "", text: "", ...el, found: [`${problem} (at ${width}px)`] })
  for (const part of ["header", "main"]) {
    if (!p.edges[part]) add({}, `no ${part}`)
    else if (String(p.edges[part]) !== String(landing.edges.main))
      add({}, `${part} content runs from ${p.edges[part].join(" to ")}px, not ${landing.edges.main.join(" to ")}px as on the landing page`)
  }
  if (p.headerEnd !== landing.edges.main[1]) add({}, `the header's last button ends at ${p.headerEnd}px, not at the content's right edge (${landing.edges.main[1]}px)`)
  if (!p.title) add({}, "no page title")
  else if (p.title.left !== landing.edges.main[0]) add(p.title, `page title starts at ${p.title.left}px, not at the content's left edge (${landing.edges.main[0]}px)`)
  if (width === PHONE_WIDTH && p.portrait !== null && p.portrait !== landing.edges.main[0])
    add({ tag: "img" }, `portrait starts at ${p.portrait}px, not at the content's left edge (${landing.edges.main[0]}px)`)
  for (const el of p.paragraphs) {
    if (el.colour !== p.textColour) add(el, `text colour ${el.colour}, not ${p.textColour}`)
    if (el.size !== "16px") add(el, `text size ${el.size}, not 16px`)
  }
  for (const el of p.dates) if (!/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(el.text)) add(el, `date not written like "Jan 5, 2026"`)
  for (const el of p.iconLinks) add(el, "link shows only an icon")
  for (const el of p.textBackLinks) add(el, "footnote's link back to the text is not an icon")
  return found
}

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "_astro" ? [] : pages(path)
    return entry.name.endsWith(".html") ? [path] : []
  })
}

// Serves dist/ the way the site is served: /blog/x is dist/blog/x.html
const TYPES = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json", svg: "image/svg+xml", woff2: "font/woff2", webp: "image/webp", png: "image/png" }
async function serve() {
  const server = createServer((request, response) => {
    const path = join(DIST, decodeURIComponent(new URL(request.url, "http://localhost").pathname))
    const file = [path, `${path}.html`, join(path, "index.html")].find((f) => existsSync(f) && statSync(f).isFile())
    if (!file) return response.writeHead(404).end()
    response.writeHead(200, { "content-type": TYPES[extname(file).slice(1)] ?? "application/octet-stream" })
    response.end(readFileSync(file))
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.closeAllConnections() ?? server.close() }
}

// One headless Chrome for the whole audit, driven over the DevTools protocol.
// Starting a Chrome per page took minutes and kept every core busy.
async function launch(profile) {
  const chrome = spawn(CHROME, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ])
  const address = await new Promise((resolve, reject) => {
    let log = ""
    chrome.stderr.on("data", (chunk) => {
      log += chunk
      const match = log.match(/DevTools listening on (ws:\S+)/)
      if (match) resolve(match[1])
    })
    chrome.on("error", reject)
    chrome.on("exit", () => reject(new Error(`Chrome stopped before the audit could start:\n${log}`)))
  })
  const socket = new WebSocket(address)
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = reject
  })

  let id = 0
  const calls = new Map()
  const events = new Map() // `${sessionId} ${method}` -> resolve
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const { resolve, reject } = calls.get(message.id)
      calls.delete(message.id)
      return message.error ? reject(new Error(message.error.message)) : resolve(message.result)
    }
    const key = `${message.sessionId} ${message.method}`
    events.get(key)?.()
    events.delete(key)
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      calls.set(++id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params, sessionId }))
    })

  const openTab = async () => {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" })
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true })
    const call = (method, params) => send(method, params, sessionId)
    await call("Page.enable")
    // Every tab counts as the focused one, so focus styles show in all of them
    await call("Emulation.setFocusEmulationEnabled", { enabled: true })
    await call("Page.addScriptToEvaluateOnNewDocument", { source: 'localStorage.setItem("theme", "light")' })
    const run = async (fn, argument) => {
      const { result, exceptionDetails } = await call("Runtime.evaluate", {
        expression: `(${fn.toString()})(${JSON.stringify(argument) ?? ""})`,
        returnByValue: true,
        awaitPromise: true,
      })
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
      return result.value
    }
    return {
      run,
      async press(key) {
        const code = { Tab: 9, Enter: 13 }[key]
        const event = { key, code: key, windowsVirtualKeyCode: code, ...(key === "Enter" && { text: "\r" }) }
        await call("Input.dispatchKeyEvent", { type: "keyDown", ...event })
        await call("Input.dispatchKeyEvent", { type: "keyUp", ...event })
      },
      axe: async (options) => {
        await call("Runtime.evaluate", { expression: AXE })
        return run(axeProbe, options)
      },
      moveMouse: (x, y) => call("Input.dispatchMouseEvent", { type: "mouseMoved", x, y }),
      async open(url, width) {
        await call("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false })
        const loaded = new Promise((resolve) => events.set(`${sessionId} Page.loadEventFired`, resolve))
        const { errorText } = await call("Page.navigate", { url })
        if (errorText) throw new Error(errorText)
        await loaded
        // Boxes are focusable only while they scroll sideways, which is settled
        // once a frame is drawn (scroll-focus.ts); measuring sooner gave a
        // different set of elements from run to run
        await run(async () => {
          await document.fonts.ready
          for (let frame = 0; frame < 2; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
        })
      },
    }
  }
  const close = async () => {
    const exited = new Promise((resolve) => chrome.once("exit", resolve))
    await send("Browser.close").catch(() => chrome.kill())
    await exited
  }
  return { openTab, close }
}

const work = mkdtempSync(join(tmpdir(), "ui-audit-"))
const site = await serve()
let browser
try {
  browser = await launch(join(work, "profile"))
  const files = pages(DIST)
  const failures = []
  const allPanels = []
  // Per page and width; compared once all pages are in
  const measured = []
  const hovers = []
  const posts = new Map() // page -> length, table of contents and series
  let checked = 0
  let plots = 0
  const queue = [...files]
  const worker = async () => {
    const tab = await browser.openTab()
    while (queue.length) {
      const page = relative(DIST, queue.shift())
      const url = `${site.origin}/${page}`
      try {
        await tab.open(url, DESKTOP_WIDTH)
        const { results, panels } = await tab.run(probe)
        for (const p of panels) allPanels.push({ page, ...p })
        for (const r of results) {
          checked++
          const found = problems(r)
          if (found.length) failures.push({ page, ...r, found })
        }
        for (const f of lineProblems(results)) failures.push({ page, ...f })
        measured.push({ page, width: DESKTOP_WIDTH, ...(await tab.run(pageProbe)) })

        const length = await tab.run(lengthProbe)
        if (length) posts.set(page, length)
        if (length?.wrong.length) failures.push({ page, tag: "nav", cls: "", text: "", found: length.wrong })

        const found = await tab.run(plotProbe)
        plots += found.count
        for (const f of found.failures) failures.push({ page, ...f })
        for (const f of await tab.run(enlargeProbe, { larger: true })) failures.push({ page, ...f })

        const before = await tab.run(headingLinkProbe, HEADING_LINK)
        if (before) {
          await tab.moveMouse(before.x, before.y)
          const after = await tab.run(headingLinkProbe, HEADING_LINK)
          await tab.moveMouse(0, 0)
          hovers.push({ page, ...after })
          if (!after.hovered) failures.push({ page, ...after, found: ["could not be hovered"] })
          if (after.sticksOut) failures.push({ page, ...after, found: ["sticks out past the list it is in"] })
          if (after.title !== before.title) failures.push({ page, ...after, found: [`title changes colour on hover, from ${before.title} to ${after.title}`] })
        }

        for (const selector of MENU_LINKS) {
          const before = await tab.run(menuLinkProbe, selector)
          if (!before) continue
          await tab.moveMouse(before.x, before.y)
          const after = await tab.run(menuLinkProbe, selector)
          await tab.moveMouse(0, 0)
          if (!after.hovered) failures.push({ page, ...after, found: ["could not be hovered"] })
          if (after.color === after.primary) failures.push({ page, ...after, found: ["turns green on hover"] })
          else if (after.color === before.color) failures.push({ page, ...after, found: ["doesn't change on hover"] })
        }

        for (const dark of [false, true])
          for (const { problem, ...el } of await tab.axe({ dark })) failures.push({ page, ...el, found: [`${problem} (${dark ? "dark" : "light"})`] })

        for (const width of NARROWER_WIDTHS) {
          await tab.open(url, width)
          measured.push({ page, width, ...(await tab.run(pageProbe)) })
          for (const o of await tab.run(overflowProbe))
            failures.push({ page, ...o, found: [`wider than a ${o.width}px screen (right edge at ${o.right}px)`] })
        }
        // The last of the widths is the phone's
        for (const { problem, ...el } of await tab.axe({ phone: true })) failures.push({ page, ...el, found: [`${problem} (at ${PHONE_WIDTH}px)`] })
        for (const problem of await tab.run(navProbe))
          failures.push({ page, text: "", tag: "nav", cls: "", found: [`phone navigation: ${problem}`] })
        for (const problem of await skipLinkProblems(tab))
          failures.push({ page, text: "", tag: "a", cls: "", found: [`skip link: ${problem}`] })
        // Last, because it moves the focus
        for (const f of await tab.run(enlargeProbe, { larger: false })) failures.push({ page, ...f, found: f.found.map((problem) => `${problem} (at ${PHONE_WIDTH}px)`) })
      } catch (error) {
        failures.push({ page, text: "", tag: "page", cls: "", found: [`could not be audited: ${error.message}`] })
      }
    }
  }
  await Promise.all(Array.from({ length: TABS }, worker))

  for (const width of [DESKTOP_WIDTH, ...NARROWER_WIDTHS]) {
    const atWidth = measured.filter((m) => m.width === width)
    const landing = atWidth.find((m) => m.page === LANDING)
    for (const m of atWidth) for (const f of pageProblems(m, width, landing)) failures.push({ page: m.page, ...f })
    for (const { page, title } of atWidth)
      if (title && page !== LANDING && !title.inTab) failures.push({ page, ...title, found: ["page title is not in the browser tab's title"] })
    // The last page of a list has fewer posts, and can be shorter than the tag box
    for (const { page, columnEnds: c } of atWidth.filter((m) => m.columnEnds)) {
      if (c.posts > POSTS_PER_PAGE) failures.push({ page, tag: "ul", cls: "", text: "", found: [`lists ${c.posts} posts, more than ${POSTS_PER_PAGE}`] })
      if (c.posts >= POSTS_PER_PAGE && c.sideBySide && Math.abs(c.list - c.tags) > TOLERANCE)
        failures.push({ page, tag: "nav", cls: "", text: "Tags", found: [`tag box ends at ${c.tags}px, the last post at ${c.list}px (at ${width}px)`] })
    }
  }

  // The parts of a series link to each other, so its longest part can be found
  // by following the links
  const seriesOf = (page) => {
    const parts = new Set([page])
    for (const part of parts) for (const other of posts.get(part)?.series ?? []) parts.add(other)
    return [...parts]
  }
  const isLong = (page) => posts.get(page)?.sections >= TOC_SECTIONS && posts.get(page).words >= TOC_WORDS
  for (const [page, { hasToc, sections, words }] of posts) {
    const long = isLong(page) ? page : seriesOf(page).find(isLong)
    if (hasToc || !long) continue
    const reason = long === page ? `${sections} sections and ${words} words` : `${long} in the same series is long enough to need one`
    failures.push({ page, tag: "article", cls: "", text: "", found: [`post has no table of contents (set toc: true): ${reason}`] })
  }

  // Every look other than the most common one is a problem
  const oneLook = (what, elements) => {
    const looks = Map.groupBy(elements, (e) => e.signature)
    const common = [...looks.keys()].sort((a, b) => looks.get(b).length - looks.get(a).length)[0]
    for (const e of elements)
      if (e.signature !== common) failures.push({ ...e, found: [`${what} differs from the others (${common}): ${e.signature}`] })
  }
  oneLook("panel", allPanels)
  // The landing page's title is a name, not a page title, and is larger
  oneLook("page title", measured.filter((m) => m.title && m.page !== LANDING).map((m) => ({ page: m.page, ...m.title })))
  oneLook("hovered card", hovers)
  oneLook("contact link", measured.flatMap((m) => m.contactLinks.map((l) => ({ page: m.page, ...l }))))
  const [badges, listedTags] = [true, false].map((badge) =>
    measured.flatMap((m) => m.tags.filter((t) => t.badge === badge).map((t) => ({ page: m.page, ...t })))
  )
  oneLook("post tag", badges)
  oneLook("tag in a list", listedTags)
  for (const b of badges)
    if (b.background === "rgba(0, 0, 0, 0)") failures.push({ ...b, found: ["post tag has no background, so it doesn't look like a tag"] })

  if (failures.length === 0) {
    console.log(`UI consistent: ${checked} focusable elements, ${allPanels.length} panels and ${plots} plots on ${files.length} pages.`)
  } else {
    // Group identical problems on the same kind of element across pages
    const groups = new Map()
    for (const f of failures) {
      const key = `${f.tag}|${f.cls}|${f.found.join("; ")}`
      if (!groups.has(key)) groups.set(key, { ...f, count: 0, pages: new Set() })
      groups.get(key).count++
      groups.get(key).pages.add(f.page)
    }
    console.log(`${failures.length} problems (${groups.size} kinds) among ${checked} focusable elements, ${allPanels.length} panels and ${plots} plots:\n`)
    for (const g of groups.values()) {
      const pages = [...g.pages]
      console.log(`- ${g.found.join("; ")}`)
      console.log(`  <${g.tag}> "${g.text}" class="${g.cls.slice(0, 100)}"`)
      console.log(`  ${g.count} element(s) on ${pages.length} page(s), e.g. ${pages.slice(0, 3).join(", ")}\n`)
    }
    process.exitCode = 1
  }
} finally {
  await browser?.close()
  site.close()
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
