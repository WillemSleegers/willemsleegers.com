# Website TODOs

## Next up

- [ ] **Discuss a move to Astro** (parked on 2026-12-21; revisit after the clean-up)
- [ ] **Fix the oxlint error in the search dialog**
  - `components/search/search-dialog.tsx:376`: `flatIndex` is reassigned after render (react/immutability), so `pnpm lint` fails
- [ ] **Add `app/robots.ts`** that points crawlers to `/sitemap.xml`

## Blog posts

- [ ] **Post series navigation**
  - Group multi-part posts (e.g., "Understanding Regression") with previous/next links in the post header
  - Needs a `series` field in the Velite schema
- [ ] **Callout/admonition components** for Quarto's `:::callout-*` blocks
- [ ] **Image lightbox/zoom** for figures (shadcn Dialog)
- [ ] **More Quarto TOC settings**: `toc-depth`, `toc-title`, `toc-location`

## SEO and analytics

- [ ] **Structured data**: JSON-LD `BlogPosting` in `app/blog/[slug]/page.tsx`
- [ ] **Privacy-focused analytics** (Plausible or Umami) in `app/layout.tsx`

## UI

- [ ] **Mobile navigation**: replace the custom hamburger menu with a shadcn Sheet
- [ ] **Audit custom components** (hero, projects list, contact icons) for shadcn equivalents
- [ ] **View transitions** between pages

## Accessibility

- [ ] **Audit with axe DevTools**: contrast, heading hierarchy, ARIA, keyboard navigation
- [ ] **Skip-to-content link** in `app/layout.tsx`
- [ ] **Visible focus rings** on all interactive elements

## Code quality

- [ ] **Extract repeated Tailwind classes** into CVA variants
- [ ] **JSDoc comments** on components with non-obvious props
