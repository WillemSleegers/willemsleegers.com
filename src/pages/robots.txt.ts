import type { APIRoute } from "astro"
import { siteConfig } from "../../config/site"

// Crawlers may read everything; this points them to the sitemap
export const GET: APIRoute = () => {
  const text = ["User-agent: *", "Allow: /", "", `Sitemap: ${siteConfig.url}/sitemap.xml`, ""].join("\n")

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
