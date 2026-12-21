import Link from "next/link"

import { Button } from "@/components/ui/button"
import { PostItem } from "@/components/post/post-item"

import { getVisiblePosts } from "@/lib/posts"

export const LatestPosts = () => {
  return (
    <>
      <ul className="flex flex-col space-y-(--fluid-ml)">
        {getVisiblePosts()
          .slice(0, 3)
          .map((post) => {
            const { slug, date, title, description, tags } = post
            return (
              <PostItem
                key={slug}
                slug={slug}
                date={date}
                title={title}
                description={description}
                tags={tags}
              />
            )
          })}
      </ul>
      <Button asChild className="w-fit mx-auto mt-(--fluid-sm)">
        <Link href="/blog">All posts</Link>
      </Button>
    </>
  )
}
