import type { APIRoute } from "astro"
import { siteConfig } from "../../config/site"
import { getVisiblePosts } from "../lib/posts"

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

// Summary-only RSS: each item links to the post, which carries the plots,
// math and code styling that feed readers can't show.
export const GET: APIRoute = async () => {
  const posts = await getVisiblePosts()

  const items = posts
    .map((post) => {
      const { title, date, description, tags } = post.data
      const url = `${siteConfig.url}/blog/${post.id}`
      // Stable across the move to www (see siteConfig.feedGuidBase)
      const guid = `${siteConfig.feedGuidBase}/blog/${post.id}`
      const categories = (tags ?? []).map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")
      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${guid}</guid>`,
        `      <pubDate>${new Date(date).toUTCString()}</pubDate>`,
        description ? `      <description>${escapeXml(description)}</description>` : "",
        categories,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n")
    })
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>WillemSleegers.com</title>
    <link>${siteConfig.url}</link>
    <description>Blog posts by ${escapeXml(siteConfig.author)}</description>
    <language>en</language>
    <atom:link href="${siteConfig.url}/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date(posts[0]?.data.date ?? Date.now()).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
