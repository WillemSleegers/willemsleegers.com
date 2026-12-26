# Website TODOs

## Blog posts

- [ ] **Image lightbox/zoom** for figures (native `<dialog>`, as in search)
- [ ] **More Quarto TOC settings**: `toc-depth`, `toc-title`, `toc-location`

## Consistency between posts

- [ ] **Move the older plots to the site's figure format and style** (`.claude/skills/site-figures`): 37 plots in 8 posts are Cairo SVGs, shown as white boxes in dark mode. The n − 1 post is done and serves as the example
  - Order: 9 and 10 (power), 35 (metalog), 17 (voting behavior), then 5, 18, 19 and 20 (Bayesian tutorials, which load saved models)
  - Compare all numbers in the text before and after re-rendering, and add the missing alt text and captions (9 captions in the power posts are only a number)
- [ ] **Plot style and colours in the newer posts**: 16 (animals slaughtered) and 47 (silicon sampling) don't use the house theme, 47 has a light green that doesn't adapt to dark mode, and `fig-distributions` in Understanding Regression Part 2 uses R's default colours
- [ ] **Gridlines in Understanding Regression** where readers read off values, such as the standard error by sample size (Parts 4 and 5)
- [ ] **"Conclusion" in the power analyses post** (9) is a level 1 heading, the same as the page title
- [ ] **Table of contents** on every post with at least five sections and 1,500 words? Only Understanding Regression and 47 have one
- [ ] **Automatic check** for whatever we settle on, such as no plots outside the svglite format

## Analytics

- [ ] **Privacy-focused analytics** (Plausible or Umami) in `src/layouts/BaseLayout.astro`

## Accessibility

- [ ] **Alt text for the 27 figures without a caption**: `fig-alt` in the `.qmd`, and the same text in the rendered `.md`
  - Bayesian tutorials (20), metalog distribution (4), voting behavior (3)
