# Website TODOs

## Next up

- [ ] **Add `src/pages/robots.txt.ts`** that points crawlers to `/sitemap.xml`

## Blog posts

- [ ] **Post series navigation**
  - Group multi-part posts (e.g., "Understanding Regression") with previous/next links in the post header
  - Needs a `series` field in the content collection schema (`src/content.config.ts`)
- [ ] **Callout/admonition components** for Quarto's `:::callout-*` blocks
- [ ] **Image lightbox/zoom** for figures (native `<dialog>`, as in search)
- [ ] **More Quarto TOC settings**: `toc-depth`, `toc-title`, `toc-location`

## SEO and analytics

- [ ] **Structured data**: JSON-LD `BlogPosting` in `src/pages/blog/[slug].astro`
- [ ] **Privacy-focused analytics** (Plausible or Umami) in `src/layouts/BaseLayout.astro`

## UI

- [ ] **Remaining inconsistencies**: page titles in four styles; content at five different left edges (landing `max-w-5xl`, other pages `max-w-4xl`); post text in the typography plugin's grey instead of zinc; three date formats; icon-only contact links on About and CV; tag pills on post pages
- [ ] **Rewrite the landing page bio** (currently a placeholder)
- [ ] **Mobile navigation**: replace the custom hamburger menu with a shadcn Sheet (shadcn components need React now: a React island)
- [ ] **Audit custom components** (hero, projects list, contact icons) for shadcn equivalents (same caveat)
- [ ] **View transitions** between pages

## Accessibility

- [ ] **Audit with axe DevTools**: contrast, heading hierarchy, ARIA, keyboard navigation
- [ ] **Skip-to-content link** in `src/layouts/BaseLayout.astro`
- [ ] **Visible focus rings** on all interactive elements

## Code quality

- [ ] **Extract repeated Tailwind classes** into CVA variants
- [ ] **Doc comments** on components with non-obvious props
