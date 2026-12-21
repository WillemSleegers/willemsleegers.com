import { slug } from "github-slugger"

import { PostItem } from "@/components/post/post-item"
import { TagSidebar } from "@/components/post/tag-sidebar"
import { PageHeader } from "@/components/layout/page-header"
import { LAYOUT_CLASSES } from "@/lib/constants"
import { getAllTags, getPostsByTagSlug, getVisiblePosts } from "@/lib/posts"

interface TagPageProps {
  params: Promise<{
    tag: string
  }>
}

// Unknown tags 404 instead of rendering an empty page
export const dynamicParams = false

export const generateStaticParams = () => {
  const tags = getAllTags(getVisiblePosts())
  const paths = Object.keys(tags).map((tag) => ({ tag: slug(tag) }))
  return paths
}

export default async function TagPage(props: TagPageProps) {
  const params = await props.params;
  const { tag } = params

  const posts = getVisiblePosts()
  const displayPosts = getPostsByTagSlug(posts, tag)
  const tags = getAllTags(posts)

  return (
    <div className={LAYOUT_CLASSES.CONTAINER}>
      <PageHeader title="Blog" className="capitalize" />
      <div className="grid grid-cols-12 gap-6 mt-8">
        <div className={LAYOUT_CLASSES.GRID_MAIN}>
          {displayPosts?.length > 0 ? (
            <ul className="flex flex-col space-y-(--fluid-ml)">
              {displayPosts.map((post) => {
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
          ) : (
            <p>Nothing to see here yet</p>
          )}
        </div>
        <aside className={LAYOUT_CLASSES.GRID_SIDEBAR}>
          <TagSidebar tags={tags} currentTag={tag} variant="plain" />
        </aside>
      </div>
    </div>
  )
}
