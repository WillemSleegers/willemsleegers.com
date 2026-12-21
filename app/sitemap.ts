import type { MetadataRoute } from "next"
import { slug } from "github-slugger"

import { projects, siteConfig } from "@/config/site"
import { getAllTags, getVisiblePosts } from "@/lib/posts"

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getVisiblePosts()
  const url = (path: string) => `${siteConfig.url}${path}`

  const pages = ["/", "/blog", "/projects", "/apps", "/about", "/cv", "/tags"]
  const tags = Object.keys(getAllTags(posts))

  return [
    ...pages.map((path) => ({ url: url(path) })),
    ...projects.map((project) => ({
      url: url(`/${project.url.replace(/^\//, "")}`),
    })),
    ...posts.map((post) => ({
      url: url(`/blog/${post.slug}`),
      lastModified: post.updated ?? post.date,
    })),
    ...tags.map((tag) => ({ url: url(`/tags/${slug(tag)}`) })),
  ]
}
