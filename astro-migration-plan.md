# Astro migration plan

Branch: `astro-migration` (an exception to committing straight to master, so the live site keeps building from Next until cutover).

## Why

- **Client JS.** A post page on Next ships 12 scripts, 750 KB raw / 237 KB gzipped (measured 2026-12-21 on `4-understanding-regression-part-4`). About 150 KB gz is React + the Next runtime, which every App Router page carries. The article is also sent twice (HTML plus inline RSC payload): 303 KB HTML, of which 120 KB is the page itself.
- **Simpler stack.** Drop Velite, react-markdown, Radix, next-themes.
- **Reliability.** Velite has one maintainer; last release June 2026, 1.0 in alpha for a year. Astro releases a minor about monthly (7.5.2 now).

Not a reason: build speed. A cold Next build takes 9.5 s.

## Constraints

- Stay on Vercel. A static Astro build needs no adapter.
- URLs must not change: every route in the Next build exists in the Astro build, or redirects.

## Decisions

- **Astro lives next to Next on this branch**: `astro.config.mjs` and `site/` at the root (Astro's `srcDir`; Next treats `src/pages` as its own, so this moves to `src/` at cutover), built with `pnpm astro:build` into `dist/`. Next keeps working until cutover, so the two builds can be compared. `site/` is excluded from Next's `tsconfig.json`.
- **Markdown is rendered once, at build time, to an HTML string** by a unified pipeline (`lib/markdown/render.ts`). It replaces react-markdown's component mapping with rehype plugins. It does not depend on Astro.
- **The Quarto glue moves over unchanged**: `lib/markdown/quarto.ts`, `heading-ids.ts`, `inline-svg.ts`.
- **Interactivity is plain JS, not React islands.** One React island costs ~60 KB gz of React. Theme toggle, mobile nav, TOC scroll tracking, copy button and counter become small `<script>` modules; code folds use native `<details>` with no JS. Search loads its code only when the dialog opens.
- **Post components** (`<div data-component="counter">`) get mounted by a script that looks up a registry, as now.
- **Theme** keeps next-themes' `localStorage.theme` key, so readers' choices carry over.
- **Build format** `file` with `trailingSlash: "never"`, matching Next's URLs (`/blog/slug`, no trailing slash).

## Phases

### 0. Spike: one post page (prove the hard part)

- [x] Astro installed alongside Next; `astro:dev` / `astro:build` scripts
- [x] Content collection with a custom loader reading `_rendered/content/posts/**/*.md` (copies figures, rewrites paths, Quarto clean-up, drafts hidden in production)
- [x] `lib/markdown/render.ts`: gfm, math, raw HTML, heading ids, KaTeX, Shiki (dual themes + colour replacements), figures, inline svglite SVGs, code folds, code blocks with copy button, table wrapper, `data-component`
- [x] `/blog/[slug]` with header, tags, TOC (sticky + collapsible, scroll tracking), theme init script, Inter, `globals.css`
- [x] Parity script (`scripts/compare-posts.py`): for every post, compares the Next and Astro article: text content, heading ids, figure ids, SVG/KaTeX/code block/table/fold counts
- [x] Measure JS and HTML size of the Astro post page

- [x] Visual check in light and dark mode (Willem, `pnpm astro:dev`) (http://localhost:4321)
- [x] Dev-mode reload when Quarto re-renders a post (loader watcher) (http://localhost:4321)

**Spike passes if** the parity script shows only expected differences, light and dark mode look right (checked by Willem in `pnpm astro:dev`), and a post page ships < 10 KB gz of JS.

### 1. Shell

- [x] Base layout: metadata/OG/Twitter tags, RSS link (the site has no favicon)
- [x] Navbar, mobile navigation, theme toggle, logo, contact icons
- [x] Not-found page
- [x] Search button in the navbar (opens nothing until phase 4)
- [x] Visual and keyboard check (Willem, `pnpm astro:dev`) (http://localhost:4321)

### 2. Pages

- [x] `/`, `/about`, `/cv` (reads `assets/data/cv.json`), `/projects` + three project pages, `/apps`
- [x] `/blog` + `/blog/page/N`; `/tags`, `/tags/[tag]`
- [x] Images via `astro:assets` (hero, about)
- [x] `scripts/compare-pages.py`: routes, page text, blog index order, internal links
- [x] Visual check (Willem, http://localhost:4321; tell: http://localhost:4321/blog/page/2 exists, Next has no such page)

### 3. Endpoints

- [x] `/feed.xml`, `/sitemap.xml`, `/search-index.json` (byte-identical to Next's)
- [x] OG images with satori + resvg (`lib/og/render.ts`, no React), same layout and `assets/fonts/`

### 4. Search

- [x] Port the search dialog to a `<dialog>` + plain TS module, loaded on open (search logic moved unchanged into `lib/search.ts`)
- [x] Check (Willem, http://localhost:4321; tell: http://localhost:4321/blog/page/2 exists only in Astro): button and ⌘K open it, typing shows results with highlights, ↑/↓ and Enter, Esc and backdrop click close it, an app result opens in a new tab

### 5. URL parity and Vercel

- [x] Script: every route from the Next build exists in `dist/` (`compare-pages.py`)
- [x] `vercel.json`: `/blog?page=N` → `/blog/page/N`; old OG image paths → new `.png` paths; `cleanUrls`
- [x] `vercel.json`: `Content-Type: application/rss+xml; charset=utf-8` for `/feed.xml` (Next sent it; a static `.xml` file won't)
- [x] `scripts/check-deploy.py <url>`: every Next route answers 200 with the right type, old URLs redirect, unknown URLs 404
- [x] Canonical host: `www.willemsleegers.com` (master `7354172`); RSS guids keep the bare domain (`siteConfig.feedGuidBase`) so feed readers don't show old posts as new
- [x] Vercel preview deploy of this branch (`vercel.json` sets framework, build command and output; no dashboard change) passes `check-deploy.py`

### 6. Cutover

- [x] TODO.md: the `pnpm lint` failure in `components/search/search-dialog.tsx` goes away with that file
- [x] `vercel.json`: `buildCommand` back to `pnpm build` once `build` runs Astro
- [x] Remove Next, Velite, react-markdown, Radix, next-themes, `app/`, `components/`, `velite.config.ts`
- [x] About page: "created using Next.js, shadcn/ui, velite, and Quarto" needs new wording
- [x] Update `CLAUDE.md` pipeline, the `site-figures` skill, `package.json` scripts, `README.md`
- [x] Preview of the cut-over branch passes `check-deploy.py`
- [x] Merge to master (Willem's go-ahead), then `check-deploy.py` against https://www.willemsleegers.com

## Estimate

Spike: one session. Phases 1–6: five to seven sessions.

## Log

- 2026-12-21: branch created, plan written, spike started.
- 2026-12-21: spike built. All 25 posts match Next on text, heading and figure ids, and counts of plots, math, code blocks, tables, folds and post components (`python3 scripts/compare-posts.py`; a negative control catches a one-word change). Post page JS: 863 B gz (Next: 237 KB gz); HTML 158 KB (Next: 303 KB). Astro build ~5 s from clean.
  Findings:
  - Radix leaves closed code folds empty in Next's HTML (the code is only in the RSC payload). Native `<details>` puts the code in the HTML.
  - Next treats `src/pages` as a Pages Router directory, so Astro's `srcDir` is `site/` until cutover.
  - Shared files Next type-checks (`lib/markdown/render.ts`) need their types installed (`@types/hast`).
  - Not checked yet: `astro check` (no `@astrojs/check` installed; TypeScript 7 support unknown).
- 2026-12-21: phase 1 built. Post head tags match Next apart from intended changes: a canonical link, OG image paths ending in `.png` (images come in phase 3), and apostrophe encoding. Post page JS with navbar and theme toggle: 1.5 KB gz.
  Fixed on purpose (Next got these wrong): `og:url` was the home page on every page but posts; `og:title` ignored the page title (About showed the site name); the 404 page had two `<title>` tags. Every page now has its own `og:url`, `og:title` and canonical link.
  Found: with `build.format: "file"`, `Astro.url.pathname` ends in `.html` at build time; BaseLayout strips it.
- 2026-12-21: the spike's visual check, the dev-reload check and the phase 1 check were done on the Next dev server (port 3000), not Astro's (port 4321). All three are open again.
- 2026-12-21: visual checks of the spike and phase 1 redone on Astro (port 4321, confirmed running). Dev reload still to check: no post re-rendered while Astro dev was running.
- 2026-12-21: dev reload confirmed on Astro (Part 5 re-rendered at 10:53:23 while the dev server, started 10:53:10, kept running). Spike and phase 1 fully checked.
- 2026-12-21: phase 2 built: 63 pages. `compare-pages.py` finds every Next route in `dist/` except the 29 phase 3 adds (feed, sitemap, search index, 26 OG images); page text identical on every page; blog index lists all 25 posts in feed order, five per page; no broken internal links.
  Found: both comparison scripts joined text fragments with a space, which hid whitespace differences next to inline elements (a missing space after a link). Fixed; negative controls now catch a one-space change in a page and in a post.
  Found: Astro's compiler drops line breaks between text and tags the way JSX does, so the TSX pages converted without whitespace changes.
  Titles added where Next had none: Projects, Apps, Blog, Blog (page N), Tags, "Posts tagged X", and each project page.
  Content problems on the live site, ported as they are: tidystats page shows two markdown links as literal text and says "GitHun repository".
- 2026-12-21: tidystats page fixed on master (`03c6b2f`: two raw markdown links, "GitHun") and merged into this branch; the Astro page has the same fix.
- 2026-12-21: phase 3 built. Feed, sitemap and search index byte-identical to Next's; `compare-pages.py` now checks that, and finds every Next route in `dist/`. Astro build ~9 s with 26 OG images.
  Found: satori 0.67 sizes boxes as content-box, `next/og`'s satori 0.29 as border-box; without `boxSizing: "border-box"` the title wrapped wider and the footer fell off the image. After the fix, OG images match Next's layout; glyphs sit slightly tighter (newer satori), up to 3% of pixel values differ, checked by eye on the worst case.
  Found: the live site redirects the bare domain to www (see phase 5).
- 2026-12-21: site URL is now `https://www.willemsleegers.com` on master and here; feed guids unchanged (checked against the live feed: all 25 identical).
- 2026-12-21: phase 4 built. Page load JS 2.4 KB gz (includes the search trigger); the search module (2.2 KB gz) and index load on first open. Search logic tested on the real index from Node.
- 2026-12-21: phase 5 done. Preview (deployment protection bypassed with `VERCEL_BYPASS` from `.env.local`) passes `check-deploy.py`: 87 routes 200 with the right content type, 7 redirects, 3 not-found URLs; served pages byte-identical to `dist/`.
  Found: Vercel keeps the query string on redirects, so `/blog?page=2` lands on `/blog/page/2?page=2` (harmless; the page ignores it). A redirect for `?page=1` would therefore loop, so there is none: `/blog?page=1` serves `/blog`.
  Found: the Vercel CLI here (44.4.3) predates Vercel's 2026 login flow; `brew upgrade vercel-cli` before using it.
- 2026-12-21: phase 6 (cutover) on the branch. Final Next-vs-Astro comparison passed (25 posts, 99 page checks) before removing Next; `compare-*.py` removed with it, and the Next route list saved to `scripts/next-routes.tsv` for `check-deploy.py`. `site/` is now `src/`; `pnpm dev`/`build` run Astro. The new build is identical to the pre-cutover one except `about.html` (new wording) and the CSS file name (Radix animation removed).
  TypeScript 7 → 6.0.3: `astro check` doesn't support 7, and nothing needs 7 now that Next is gone. `pnpm check` is clean (0 errors, warnings, hints).
  sharp override removed (only Velite pinned the old version; Astro asks for ^0.35.4).
  Restart local dev servers: the Next server on port 3000 has nothing left to serve, and Astro's must be restarted with `pnpm dev` because `site/` moved to `src/`.
- 2026-12-21: merged (master fast-forwarded to `957926e`) and live. Production passes `check-deploy.py` (87 routes, 7 redirects, 3 not-found). A live post page loads 1 script, 2.4 KB gzipped (Next: 12 scripts, 237 KB gzipped); HTML 177 KB (Next: 303 KB), now with the folded code in it.
