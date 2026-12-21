import { slug } from "github-slugger"
import type { Post, TagCounts } from "@/lib/types"

import { posts } from "#site/content"

/**
 * Posts that should exist on the site, newest first. Drafts are included in
 * development only, so they never get a page, OG image, tag or feed entry in
 * production.
 */
export function getVisiblePosts(): Post[] {
  const isDev = process.env.NODE_ENV === "development"
  return sortPosts(posts.filter((post) => isDev || !post.draft))
}

export function getVisiblePost(postSlug: string): Post | undefined {
  return getVisiblePosts().find((post) => post.slug === postSlug)
}

export function sortPosts(posts: Array<Post>) {
  return [...posts].sort((a, b) => {
    if (a.date > b.date) return -1
    if (a.date < b.date) return 1
    return 0
  })
}

export function getAllTags(posts: Array<Post>): TagCounts {
  const tags: TagCounts = {}
  posts.forEach((post) => {
    post.tags?.forEach((tag) => {
      tags[tag] = (tags[tag] ?? 0) + 1
    })
  })

  return tags
}

export function sortTagsByCount(tags: TagCounts): string[] {
  return Object.keys(tags).sort((a, b) => tags[b] - tags[a])
}

export function getPostsByTagSlug(posts: Array<Post>, tag: string) {
  return posts.filter((post) => {
    if (!post.tags) return false
    const slugifiedTags = post.tags.map((tag) => slug(tag))
    return slugifiedTags.includes(tag)
  })
}
