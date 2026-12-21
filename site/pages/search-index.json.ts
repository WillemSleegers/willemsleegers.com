import type { APIRoute } from "astro"
import { apps, projects } from "../../config/site"
import { stripMarkdown, type SearchItem } from "../../lib/search"
import { getVisiblePosts } from "../lib/posts"

// Fetched by the search dialog when it opens
export const GET: APIRoute = async () => {
  const postItems: SearchItem[] = (await getVisiblePosts()).map((post) => ({
    type: "post",
    title: post.data.title,
    description: post.data.description ?? "",
    tags: post.data.tags ?? [],
    body: stripMarkdown(post.body ?? ""),
    url: `/blog/${post.id}`,
    external: false,
    date: post.data.date,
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
