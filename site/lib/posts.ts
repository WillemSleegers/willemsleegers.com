import { getCollection, type CollectionEntry } from "astro:content"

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
