import type { APIRoute } from "astro"
import { slug } from "github-slugger"
import { projects, siteConfig } from "../../config/site"
import { getAllTags, getVisiblePosts } from "../lib/posts"

export const GET: APIRoute = async () => {
  const posts = await getVisiblePosts()
  const url = (path: string) => `${siteConfig.url}${path}`

  const pages = ["/", "/blog", "/projects", "/apps", "/about", "/cv", "/tags"]
  const entries: { url: string; lastModified?: string }[] = [
    ...pages.map((path) => ({ url: url(path) })),
    ...projects.map((project) => ({ url: url(`/${project.url.replace(/^\//, "")}`) })),
    ...posts.map((post) => ({ url: url(`/blog/${post.id}`), lastModified: post.data.updated ?? post.data.date })),
    ...Object.keys(getAllTags(posts)).map((tag) => ({ url: url(`/tags/${slug(tag)}`) })),
  ]

  // Same layout as the sitemap Next wrote
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((entry) =>
      ["<url>", `<loc>${entry.url}</loc>`, entry.lastModified && `<lastmod>${entry.lastModified}</lastmod>`, "</url>"]
        .filter(Boolean)
        .join("\n")
    ),
    "</urlset>",
    "",
  ].join("\n")

  return new Response(xml, { headers: { "Content-Type": "application/xml" } })
}
