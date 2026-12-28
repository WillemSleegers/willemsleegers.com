---
name: site-figures
description: How R/ggplot figures are produced and displayed on willemsleegers.com (svglite, inlined theme-aware SVGs, sizing, ggplot theme). Use when creating, styling, or debugging plots in a post's .qmd, or when a figure looks wrong on the site.
---

# Site figures

Figures are made with ggplot in the post's `.qmd`, saved by svglite, and inlined
into the page so they follow the site's font, size and light/dark theme.

## Pipeline

- `_quarto.yml` sets `dev: svglite` with a transparent background,
  `fix_text_size: false`, and `system_fonts: sans: Inter 18pt`.
- `lib/markdown/inline-svg.ts` inlines svglite SVGs (detected by `class='svglite'`).
  It strips R's font (text inherits the page's Inter), maps hex colours to theme
  variables via `COLOR_MAP`, and sets the SVG's pixel size equal to its viewBox.
- `transformImg` in `lib/markdown/render.ts` puts the inlined SVG in a
  horizontally scrollable wrapper when the post is rendered at build time.
  It also adds the button that enlarges the plot (`src/scripts/figure-enlarge.ts`,
  `src/components/FigureDialog.astro`); only inlined plots have it.
  Non-svglite images (older Cairo SVGs, PNGs) fall back to `<img>`.

## Things that aren't obvious

- **Inter must be installed locally.** R measures text with it to lay out
  labels; without it, R falls back to Helvetica/Arial metrics and labels crowd
  each other once the browser draws them in the wider Inter. Visitors don't
  need it installed (the site serves Inter as a web font). Check with
  `systemfonts::match_fonts("Inter 18pt")`.
- **1 SVG unit = 1 CSS px.** The default figure is `fig-width: 8.333` in
  (= 600px). A font size in ggplot (pt) is therefore the same size in px on the
  page. Body text is 16px and captions are 14px, so use `base_size = 16` and
  14 for tick labels. Wider figures scroll horizontally on narrow screens
  rather than shrinking.
- **New colours need mapping.** Only the colours in `COLOR_MAP` adapt to dark
  mode (white, black, grey10 `#1A1A1A`, grey30 `#4D4D4D`, grey92 `#EBEBEB`, primary `#16A34A`,
  second group `#7C3AED`, `"gray"` `#BEBEBE`, `geom_smooth()`'s band `#999999`).
  Any other colour stays fixed: add it to the map with a suitable theme
  variable.
- **`pnpm audit:ui` checks the plots of published posts.** It fails on a plot
  that isn't an inlined svglite SVG, on a colour that isn't in `COLOR_MAP`, and
  on a plot without a caption or alt text.
- **ggplot2 4.0 theme gotcha.** Tick-label margins live on `axis.text.x.bottom`
  and `axis.text.y.left`; setting them on `axis.text.x` / `axis.text.y` has no
  effect.
- After re-rendering a post, run `pnpm build` (or let the user's `pnpm dev`
  server do it) to copy figures into `public/figures/[slug]/`. The content
  loader never deletes old figures: `pnpm unused:figures` lists the ones no post
  uses anymore, and `pnpm unused:figures --delete` removes them.

## Post conventions

- **Setup chunk is hidden.** Put the theme in a chunk with `#| include: false`
  that loads `library(ggplot2)` (enough for the theme code). Load
  `library(tidyverse)` in the first visible chunk, so readers see it where the
  code starts without a block of styling code under the header.
- **Same data, same plot settings.** Within a series, plots of the same variable
  use the same bin width (heights: `binwidth = 5`) and always have axis labels.
- **Bars sit on the baseline.** Histograms and density plots use
  `scale_y_continuous(expand = expansion(mult = c(0, 0.05)))`. The 6pt
  tick-label margins in the house theme keep the x labels off the bars and
  stop the y "0" label colliding with the first x label.
- **Gridlines only for reading values.** Plots where readers need to read values
  off the vertical axis get faint horizontal lines and nothing else:
  `panel.grid.major.y = element_line(color = "#EBEBEB", linewidth = 0.5)`.
  Horizontal bars are read along the other axis, so they get
  `panel.grid.major.x` instead. Plots whose shape is the point (histograms, density curves) or whose vertical
  position means nothing get none.
- **A second group is violet.** `secondary <- "#7c3aed"` beside
  `primary <- "#16a34a"`; it differs clearly from the green in light and dark
  mode, also for colour-blind readers. A third line can be `"black"`; the normal
  curve is black in Understanding Regression. Keep both definitions in a visible chunk
  if the visible plot code uses them.
- **Captions don't mention black or white.** Those colours swap in dark mode;
  describe the shape instead ("solid points", "the dashed line").
- **Simulations get a seed.** Put `set.seed()` in the visible setup chunk, so
  re-rendering a post doesn't change its numbers.
- **Line widths.** `linewidth = 1` for curves and overlays (the thing being
  shown), `0.75` for reference lines (`geom_vline`, `geom_hline`).

## House theme

Used in Part 1's setup chunk; copy it into new posts:

```r
theme_set(
  theme_minimal(base_size = 16) +
    theme(
      axis.text = element_text(size = 14),
      axis.text.x.bottom = element_text(margin = margin(t = 6)),
      axis.text.y.left = element_text(margin = margin(r = 6)),
      axis.ticks.length = unit(0, "pt"),
      axis.title.x = element_text(margin = margin(t = 12)),
      axis.title.y = element_text(margin = margin(r = 12)),
      panel.grid = element_blank()
    )
)
```
