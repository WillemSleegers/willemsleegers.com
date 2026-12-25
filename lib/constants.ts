/**
 * Pagination configuration
 */
export const POSTS_PER_PAGE = 5

/**
 * Syntax highlighting configuration (Shiki)
 */
export const SHIKI_CONFIG = {
  themes: {
    dark: "github-dark",
    light: "github-light",
  },
  // Besides the backgrounds: the themes' comments, keywords and orange are too
  // light (or, in dark mode, too dark) to read on them. These are the same hues
  // with at least the 4.5:1 contrast WCAG AA asks for.
  colorReplacements: {
    "github-dark": { "#1f1f1f": "#1f2937", "#6a737d": "#8b949e" },
    "github-light": { "#fff": "#f3f4f6", "#6a737d": "#626b75", "#d73a49": "#cf222e", "#e36209": "#b54708" },
  },
} as const

/**
 * Image defaults for blog posts
 */
export const IMAGE_DEFAULTS = {
  POST_WIDTH: 800,
  POST_HEIGHT: 600,
} as const

/**
 * Common layout class patterns
 */
export const LAYOUT_CLASSES = {
  GRID_MAIN: "col-span-12 col-start-1 sm:col-span-8",
  GRID_SIDEBAR:
    "col-span-12 row-start-3 h-fit sm:col-span-4 sm:col-start-9 sm:row-start-1",
} as const
