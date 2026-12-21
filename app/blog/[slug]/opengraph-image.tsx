import { ogImageSize, renderOgImage } from "@/lib/og-image"
import { getVisiblePost, getVisiblePosts } from "@/lib/posts"

export const size = ogImageSize
export const contentType = "image/png"
export const alt = "Blog post by Willem Sleegers"

export const dynamicParams = false

export const generateStaticParams = async () => {
  return getVisiblePosts().map((post) => ({ slug: post.slug }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getVisiblePost(slug)

  return renderOgImage({
    title: post?.title ?? "WillemSleegers.com",
    eyebrow: "Blog",
  })
}
