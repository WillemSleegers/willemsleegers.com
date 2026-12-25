import { getCollection, type CollectionEntry } from "astro:content"
import { slug } from "github-slugger"
import { POSTS_PER_PAGE } from "../../lib/constants"

export type Post = CollectionEntry<"posts">

/**
 * Posts that should exist on the site, newest first. Drafts are included in
 * development only, so they never get a page, OG image, tag or feed entry in
 * production.
 */
export async function getVisiblePosts(): Promise<Post[]> {
  const posts = await getCollection("posts", (post) => import.meta.env.DEV || !post.data.draft)
  return posts.sort((a, b) => (a.data.date < b.data.date ? 1 : a.data.date > b.data.date ? -1 : 0))
}

/** Tag names mapped to how many posts have them */
export type TagCounts = Record<string, number>

export function getAllTags(posts: Post[]): TagCounts {
  const tags: TagCounts = {}
  for (const post of posts) {
    for (const tag of post.data.tags ?? []) tags[tag] = (tags[tag] ?? 0) + 1
  }
  return tags
}

// Most used first; tags used equally often in alphabetical order
export function sortTagsByCount(tags: TagCounts): string[] {
  return Object.keys(tags).sort((a, b) => tags[b] - tags[a] || a.localeCompare(b, "en", { sensitivity: "base" }))
}

/** How many pages a list of posts takes up on the blog and tag pages */
export const pageCount = (posts: Post[]) => Math.ceil(posts.length / POSTS_PER_PAGE)

export function getPostsByTagSlug(posts: Post[], tag: string) {
  return posts.filter((post) => post.data.tags?.some((name) => slug(name) === tag))
}

/** The parts of a post's series right before and after it, if it is in one */
export function getSeriesNeighbours(posts: Post[], { data: { series } }: Post) {
  if (!series) return {}
  const parts = posts
    .filter((post) => post.data.series?.name === series.name)
    .sort((a, b) => a.data.series!.part - b.data.series!.part)
  return {
    previous: parts.findLast((post) => post.data.series!.part < series.part),
    next: parts.find((post) => post.data.series!.part > series.part),
  }
}
