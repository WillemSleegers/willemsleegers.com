# Website TODOs

## Blog posts

- [ ] **Image lightbox/zoom** for figures (native `<dialog>`, as in search)
- [ ] **More Quarto TOC settings**: `toc-depth`, `toc-title`, `toc-location`

## SEO and analytics

- [ ] **Structured data**: JSON-LD `BlogPosting` in `src/pages/blog/[slug].astro`
- [ ] **Privacy-focused analytics** (Plausible or Umami) in `src/layouts/BaseLayout.astro`

## Accessibility

- [ ] **Alt text for the 30 figures without a caption**: `fig-alt` in the `.qmd`, and the same text in the rendered `.md`
  - Understanding Regression Part 1 (1), animals slaughtered (2), Bayesian tutorials (20), metalog distribution (4), voting behavior (3)
- [ ] **Run axe in `pnpm audit:ui`**, so contrast and ARIA are checked on every page (needs `axe-core` as a dev dependency)
