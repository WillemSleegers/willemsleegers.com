// @ts-check
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://www.willemsleegers.com",
  // Not src/: Next treats src/pages as a Pages Router directory. Move to src/
  // at cutover, when Next is gone.
  srcDir: "./site",
  // Match the Next site's URLs: /blog/slug, no trailing slash
  trailingSlash: "never",
  build: { format: "file" },
  // Tailwind runs through postcss.config.mjs, shared with Next until cutover
})
