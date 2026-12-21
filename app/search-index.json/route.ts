import { apps, projects } from "@/config/site"
import { getVisiblePosts } from "@/lib/posts"
import { stripMarkdown, type SearchItem } from "@/lib/search"

// Generated once at build time and served as a static file
export const dynamic = "force-static"

export function GET() {
  const postItems: SearchItem[] = getVisiblePosts().map((post) => ({
    type: "post",
    title: post.title,
    description: post.description ?? "",
    tags: post.tags ?? [],
    body: stripMarkdown(post.content),
    url: `/blog/${post.slug}`,
    external: false,
    date: post.date,
  }))

  const projectItems: SearchItem[] = projects.map((project) => ({
    type: "project",
    title: project.title,
    description: project.description,
    tags: [],
    body: "",
    url: `/${project.url.replace(/^\//, "")}`,
    external: false,
  }))

  const appItems: SearchItem[] = apps.map((app) => ({
    type: "app",
    title: app.title,
    description: app.description,
    tags: [],
    body: "",
    url: app.url,
    external: true,
  }))

  return Response.json([...postItems, ...projectItems, ...appItems])
}
