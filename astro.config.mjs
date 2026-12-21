// @ts-check
import { defineConfig } from "astro/config"

export default defineConfig({
  site: "https://www.willemsleegers.com",
  // URLs as the site has always had them: /blog/slug, no trailing slash
  trailingSlash: "never",
  build: { format: "file" },
  // Tailwind runs through postcss.config.mjs
})
