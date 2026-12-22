// Checks that the built site's focus outlines and panels look the same
// everywhere.
//
// Renders each page in dist/ in headless Chrome, focuses every visible link,
// button, input and summary, measures every panel, and fails when something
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
//   left out, since they sit in running text
// - a link that wraps a heading (a project card, a post row) has the same
//   padding on all four sides, so its outline is as far from the content at
//   the sides as above and below
// The panel rule: every panel (a box with rounded corners of 10px or more
// and a border, a background or a shadow, such as the landing page's cards,
// the blog's tag box and a post's table of contents) has the same background,
// border, corners, shadow and padding on every page (use panelClass from
// src/lib/variants.ts). Rounded images and pills are not panels.
// The overflow rule: at a phone's width no page is wider than the screen, so nothing is cut off or scrolls sideways (code blocks and tables
// that scroll inside their own box are fine).
// Other pages are checked at a 1280px-wide window, so rules that only hold on wider
// screens (the post rows have less padding on phones) are checked there.
// Elements that opt out with outline-none / outline-hidden (menu items,
// search results, the search input) are skipped: they show a background
// highlight instead.
//
// Uses the installed Google Chrome; set CHROME_PATH to use another browser.

import { spawn } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"

const DIST = "dist"
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const CONTROL_RADII = new Set(["8px", "16px"])
const TEXT_LINK_RADIUS = "4px"
const CONCURRENCY = 6
// Headless Chrome's narrowest window; phones are 360-430px wide
const PHONE_WIDTH = 500
// Outline heights and paddings may differ by this much (sub-pixel rounding)
const TOLERANCE = 1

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
    const region = el.closest("header, footer, main, aside, dialog")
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
      inText: el.closest(".prose") !== null,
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
  const out = document.createElement("pre")
  out.id = "focus-audit"
  out.textContent = JSON.stringify({ results, panels })
  document.body.append(out)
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

// Runs in the page at phone width: lists elements that stick out past the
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
  const out = document.createElement("pre")
  out.id = "focus-audit"
  const wide = []
  if (document.documentElement.scrollWidth > width) {
    for (const el of document.body.querySelectorAll("*")) {
      if (el.getBoundingClientRect().right <= width + 1) continue
      if (wide.some((w) => w.contains(el)) || clipped(el)) continue
      wide.push(el)
    }
  }
  out.textContent = JSON.stringify(
    wide.map((el) => ({
      tag: el.tagName.toLowerCase(),
      cls: typeof el.className === "string" ? el.className : "",
      text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40),
      right: Math.round(el.getBoundingClientRect().right),
      width,
    })),
  )
  document.body.append(out)
}

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "_astro" ? [] : pages(path)
    return entry.name.endsWith(".html") ? [path] : []
  })
}

function render(file, size = "1280,900") {
  return new Promise((resolve) => {
    const chrome = spawn(CHROME, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--window-size=${size}`,
      "--virtual-time-budget=3000",
      "--dump-dom",
      `file://${file}`,
    ])
    let dom = ""
    chrome.stdout.on("data", (chunk) => (dom += chunk))
    chrome.on("error", () => resolve(null))
    chrome.on("close", () => resolve(dom))
  })
}

const unescape = (s) => s.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&")

const work = mkdtempSync(join(tmpdir(), "focus-audit-"))
try {
  cpSync(join(DIST, "_astro"), join(work, "_astro"), { recursive: true })
  for (const name of readdirSync(join(work, "_astro")).filter((n) => n.endsWith(".css"))) {
    const css = join(work, "_astro", name)
    writeFileSync(css, readFileSync(css, "utf8").replaceAll("url(/_astro/", "url(./"))
  }

  const files = pages(DIST)
  const failures = []
  const allPanels = []
  let checked = 0
  const queue = [...files]
  const worker = async () => {
    while (queue.length) {
      const file = queue.shift()
      const page = relative(DIST, file)
      const html = readFileSync(file, "utf8")
        .replace(/(["\s,(])\/_astro\//g, `$1file://${work}/_astro/`)
        .replace("<head>", '<head><script>localStorage.setItem("theme","light")</script>')
        .replace("</body>", `<script>addEventListener("load", ${probe.toString()})</script></body>`)
      const copy = join(work, page.replaceAll("/", "__"))
      writeFileSync(copy, html)
      const dom = await render(copy)
      const match = dom?.match(/<pre id="focus-audit">([\s\S]*?)<\/pre>/)
      if (!match) {
        failures.push({ page, text: "", tag: "page", cls: "", found: ["could not be audited"] })
        continue
      }
      const { results, panels } = JSON.parse(unescape(match[1]))
      for (const p of panels) allPanels.push({ page, ...p })
      for (const r of results) {
        checked++
        const found = problems(r)
        if (found.length) failures.push({ page, ...r, found })
      }
      for (const f of lineProblems(results)) failures.push({ page, ...f })

      writeFileSync(copy, html.replace(probe.toString(), overflowProbe.toString()))
      const phone = (await render(copy, `${PHONE_WIDTH},900`))?.match(/<pre id="focus-audit">([\s\S]*?)<\/pre>/)
      if (!phone) failures.push({ page, text: "", tag: "page", cls: "", found: ["could not be audited at phone width"] })
      else
        for (const o of JSON.parse(unescape(phone[1])))
          failures.push({ page, ...o, found: [`wider than a ${o.width}px phone screen (right edge at ${o.right}px)`] })
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  // Panels: every look other than the most common one is a problem
  const looks = Map.groupBy(allPanels, (p) => p.signature)
  const common = [...looks.keys()].sort((a, b) => looks.get(b).length - looks.get(a).length)[0]
  for (const [signature, panels] of looks) {
    if (signature === common) continue
    for (const p of panels) failures.push({ ...p, found: [`panel differs from the others (${common}): ${signature}`] })
  }

  if (failures.length === 0) {
    console.log(`Focus outlines and panels consistent: ${checked} focusable elements and ${allPanels.length} panels on ${files.length} pages.`)
  } else {
    // Group identical problems on the same kind of element across pages
    const groups = new Map()
    for (const f of failures) {
      const key = `${f.tag}|${f.cls}|${f.found.join("; ")}`
      if (!groups.has(key)) groups.set(key, { ...f, count: 0, pages: new Set() })
      groups.get(key).count++
      groups.get(key).pages.add(f.page)
    }
    console.log(`${failures.length} problems (${groups.size} kinds) among ${checked} focusable elements and ${allPanels.length} panels:\n`)
    for (const g of groups.values()) {
      const pages = [...g.pages]
      console.log(`- ${g.found.join("; ")}`)
      console.log(`  <${g.tag}> "${g.text}" class="${g.cls.slice(0, 100)}"`)
      console.log(`  ${g.count} element(s) on ${pages.length} page(s), e.g. ${pages.slice(0, 3).join(", ")}\n`)
    }
    process.exitCode = 1
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
